(()=>{var ze=["white","black"];var L=["a","b","c","d","e","f","g","h"],j=["1","2","3","4","5","6","7","8"];var Le=[...j].reverse(),re=Array.prototype.concat(...L.map(e=>j.map(o=>e+o))),P=e=>re[8*e[0]+e[1]],p=e=>[e.charCodeAt(0)-97,e.charCodeAt(1)-49];var ne=re.map(p);function $e(e){let o,r=()=>(o===void 0&&(o=e()),o);return r.clear=()=>{o=void 0},r}var Ie=()=>{let e;return{start(){e=performance.now()},cancel(){e=void 0},stop(){if(!e)return 0;let o=performance.now()-e;return e=void 0,o}}},te=e=>e==="white"?"black":"white",z=(e,o)=>{let r=e[0]-o[0],n=e[1]-o[1];return r*r+n*n},Z=(e,o)=>e.role===o.role&&e.color===o.color,H=e=>(o,r)=>[(r?o[0]:7-o[0])*e.width/8,(r?7-o[1]:o[1])*e.height/8],S=(e,o)=>{e.style.transform=`translate(${o[0]}px,${o[1]}px)`},ve=(e,o,r=1)=>{e.style.transform=`translate(${o[0]}px,${o[1]}px) scale(${r})`},G=(e,o)=>{e.style.visibility=o?"visible":"hidden"},N=e=>{var o;if(e.clientX||e.clientX===0)return[e.clientX,e.clientY];if(!((o=e.targetTouches)===null||o===void 0)&&o[0])return[e.targetTouches[0].clientX,e.targetTouches[0].clientY]},ie=e=>e.button===2,M=(e,o)=>{let r=document.createElement(e);return o&&(r.className=o),r};function ce(e,o,r){let n=p(e);return o||(n[0]=7-n[0],n[1]=7-n[1]),[r.left+r.width*n[0]/8+r.width/16,r.top+r.height*(7-n[1])/8+r.height/16]}var $=(e,o)=>Math.abs(e-o),Io=e=>(o,r,n,t)=>$(o,n)<2&&(e==="white"?t===r+1||r<=1&&t===r+2&&o===n:t===r-1||r>=6&&t===r-2&&o===n),be=(e,o,r,n)=>{let t=$(e,r),i=$(o,n);return t===1&&i===2||t===2&&i===1},je=(e,o,r,n)=>$(e,r)===$(o,n),Fe=(e,o,r,n)=>e===r||o===n,we=(e,o,r,n)=>je(e,o,r,n)||Fe(e,o,r,n),jo=(e,o,r)=>(n,t,i,c)=>$(n,i)<2&&$(t,c)<2||r&&t===c&&t===(e==="white"?0:7)&&(n===4&&(i===2&&o.includes(0)||i===6&&o.includes(7))||o.includes(i));function Fo(e,o){let r=o==="white"?"1":"8",n=[];for(let[t,i]of e)t[1]===r&&i.color===o&&i.role==="rook"&&n.push(p(t)[0]);return n}function ye(e,o,r){let n=e.get(o);if(!n)return[];let t=p(o),i=n.role,c=i==="pawn"?Io(n.color):i==="knight"?be:i==="bishop"?je:i==="rook"?Fe:i==="queen"?we:jo(n.color,Fo(e,n.color),r);return ne.filter(a=>(t[0]!==a[0]||t[1]!==a[1])&&c(t[0],t[1],a[0],a[1])).map(P)}function x(e,...o){e&&setTimeout(()=>e(...o),1)}function Ve(e){e.orientation=te(e.orientation),e.animation.current=e.draggable.current=e.selected=void 0}function Ze(e,o){for(let[r,n]of o)n?e.pieces.set(r,n):e.pieces.delete(r)}function Ge(e,o){if(e.check=void 0,o===!0&&(o=e.turnColor),o)for(let[r,n]of e.pieces)n.role==="king"&&n.color===o&&(e.check=r)}function Vo(e,o,r,n){q(e),e.premovable.current=[o,r],x(e.premovable.events.set,o,r,n)}function A(e){e.premovable.current&&(e.premovable.current=void 0,x(e.premovable.events.unset))}function Zo(e,o,r){A(e),e.predroppable.current={role:o,key:r},x(e.predroppable.events.set,o,r)}function q(e){let o=e.predroppable;o.current&&(o.current=void 0,x(o.events.unset))}function Go(e,o,r){if(!e.autoCastle)return!1;let n=e.pieces.get(o);if(!n||n.role!=="king")return!1;let t=p(o),i=p(r);if(t[1]!==0&&t[1]!==7||t[1]!==i[1])return!1;t[0]===4&&!e.pieces.has(r)&&(i[0]===6?r=P([7,i[1]]):i[0]===2&&(r=P([0,i[1]])));let c=e.pieces.get(r);return!c||c.color!==n.color||c.role!=="rook"?!1:(e.pieces.delete(o),e.pieces.delete(r),t[0]<i[0]?(e.pieces.set(P([6,i[1]]),n),e.pieces.set(P([5,i[1]]),c)):(e.pieces.set(P([2,i[1]]),n),e.pieces.set(P([3,i[1]]),c)),!0)}function Pe(e,o,r){let n=e.pieces.get(o),t=e.pieces.get(r);if(o===r||!n)return!1;let i=t&&t.color!==n.color?t:void 0;return r===e.selected&&k(e),x(e.events.move,o,r,i),Go(e,o,r)||(e.pieces.set(r,n),e.pieces.delete(o)),e.lastMove=[o,r],e.check=void 0,x(e.events.change),i||!0}function le(e,o,r,n){if(e.pieces.has(r))if(n)e.pieces.delete(r);else return!1;return x(e.events.dropNewPiece,o,r),e.pieces.set(r,o),e.lastMove=[r],e.check=void 0,x(e.events.change),e.movable.dests=void 0,e.turnColor=te(e.turnColor),!0}function Ue(e,o,r){let n=Pe(e,o,r);return n&&(e.movable.dests=void 0,e.turnColor=te(e.turnColor),e.animation.current=void 0),n}function ke(e,o,r){if(se(e,o,r)){let n=Ue(e,o,r);if(n){let t=e.hold.stop();k(e);let i={premove:!1,ctrlKey:e.stats.ctrlKey,holdTime:t};return n!==!0&&(i.captured=n),x(e.movable.events.after,o,r,i),!0}}else if(Xo(e,o,r))return Vo(e,o,r,{ctrlKey:e.stats.ctrlKey}),k(e),!0;return k(e),!1}function ae(e,o,r,n){let t=e.pieces.get(o);t&&(Uo(e,o,r)||n)?(e.pieces.delete(o),le(e,t,r,n),x(e.movable.events.afterNewPiece,t.role,r,{premove:!1,predrop:!1})):t&&Yo(e,o,r)?Zo(e,t.role,r):(A(e),q(e)),e.pieces.delete(o),k(e)}function X(e,o,r){if(x(e.events.select,o),e.selected){if(e.selected===o&&!e.draggable.enabled){k(e),e.hold.cancel();return}else if((e.selectable.enabled||r)&&e.selected!==o&&ke(e,e.selected,o)){e.stats.dragged=!1;return}}(e.selectable.enabled||e.draggable.enabled)&&(Xe(e,o)||Ce(e,o))&&(xe(e,o),e.hold.start())}function xe(e,o){e.selected=o,Ce(e,o)?e.premovable.customDests||(e.premovable.dests=ye(e.pieces,o,e.premovable.castle)):e.premovable.dests=void 0}function k(e){e.selected=void 0,e.premovable.dests=void 0,e.hold.cancel()}function Xe(e,o){let r=e.pieces.get(o);return!!r&&(e.movable.color==="both"||e.movable.color===r.color&&e.turnColor===r.color)}var se=(e,o,r)=>{var n,t;return o!==r&&Xe(e,o)&&(e.movable.free||!!(!((t=(n=e.movable.dests)===null||n===void 0?void 0:n.get(o))===null||t===void 0)&&t.includes(r)))};function Uo(e,o,r){let n=e.pieces.get(o);return!!n&&(o===r||!e.pieces.has(r))&&(e.movable.color==="both"||e.movable.color===n.color&&e.turnColor===n.color)}function Ce(e,o){let r=e.pieces.get(o);return!!r&&e.premovable.enabled&&e.movable.color===r.color&&e.turnColor!==r.color}function Xo(e,o,r){var n,t;let i=(t=(n=e.premovable.customDests)===null||n===void 0?void 0:n.get(o))!==null&&t!==void 0?t:ye(e.pieces,o,e.premovable.castle);return o!==r&&Ce(e,o)&&i.includes(r)}function Yo(e,o,r){let n=e.pieces.get(o),t=e.pieces.get(r);return!!n&&(!t||t.color!==e.movable.color)&&e.predroppable.enabled&&(n.role!=="pawn"||r[1]!=="1"&&r[1]!=="8")&&e.movable.color===n.color&&e.turnColor!==n.color}function Ye(e,o){let r=e.pieces.get(o);return!!r&&e.draggable.enabled&&(e.movable.color==="both"||e.movable.color===r.color&&(e.turnColor===r.color||e.premovable.enabled))}function Qe(e){let o=e.premovable.current;if(!o)return!1;let r=o[0],n=o[1],t=!1;if(se(e,r,n)){let i=Ue(e,r,n);if(i){let c={premove:!0};i!==!0&&(c.captured=i),x(e.movable.events.after,r,n,c),t=!0}}return A(e),t}function Je(e,o){let r=e.predroppable.current,n=!1;if(!r)return!1;if(o(r)){let t={role:r.role,color:e.movable.color};le(e,t,r.key)&&(x(e.movable.events.afterNewPiece,r.role,r.key,{premove:!1,predrop:!0}),n=!0)}return q(e),n}function Y(e){A(e),q(e),k(e)}function Se(e){e.movable.color=e.movable.dests=e.animation.current=void 0,Y(e)}function T(e,o,r){let n=Math.floor(8*(e[0]-r.left)/r.width);o||(n=7-n);let t=7-Math.floor(8*(e[1]-r.top)/r.height);return o||(t=7-t),n>=0&&n<8&&t>=0&&t<8?P([n,t]):void 0}function eo(e,o,r,n){let t=p(e),i=ne.filter(l=>we(t[0],t[1],l[0],l[1])||be(t[0],t[1],l[0],l[1])),a=i.map(l=>ce(P(l),r,n)).map(l=>z(o,l)),[,s]=a.reduce((l,u,d)=>l[0]<u?l:[u,d],[a[0],0]);return P(i[s])}var b=e=>e.orientation==="white";var De="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",Qo={p:"pawn",r:"rook",n:"knight",b:"bishop",q:"queen",k:"king"},Jo={pawn:"p",rook:"r",knight:"n",bishop:"b",queen:"q",king:"k"};function de(e){e==="start"&&(e=De);let o=new Map,r=7,n=0;for(let t of e)switch(t){case" ":case"[":return o;case"/":if(--r,r<0)return o;n=0;break;case"~":{let i=o.get(P([n-1,r]));i&&(i.promoted=!0);break}default:{let i=t.charCodeAt(0);if(i<57)n+=i-48;else{let c=t.toLowerCase();o.set(P([n,r]),{role:Qo[c],color:t===c?"black":"white"}),++n}}}return o}function oo(e){return Le.map(o=>L.map(r=>{let n=e.get(r+o);if(n){let t=Jo[n.role];return n.color==="white"&&(t=t.toUpperCase()),n.promoted&&(t+="~"),t}else return"1"}).join("")).join("/").replace(/1{2,}/g,o=>o.length.toString())}function Ae(e,o){o.animation&&(qe(e.animation,o.animation),(e.animation.duration||0)<70&&(e.animation.enabled=!1))}function ue(e,o){var r,n,t;if(!((r=o.movable)===null||r===void 0)&&r.dests&&(e.movable.dests=void 0),!((n=o.drawable)===null||n===void 0)&&n.autoShapes&&(e.drawable.autoShapes=[]),qe(e,o),o.fen&&(e.pieces=de(o.fen),e.drawable.shapes=((t=o.drawable)===null||t===void 0?void 0:t.shapes)||[]),"check"in o&&Ge(e,o.check||!1),"lastMove"in o&&!o.lastMove?e.lastMove=void 0:o.lastMove&&(e.lastMove=o.lastMove),e.selected&&xe(e,e.selected),Ae(e,o),!e.movable.rookCastle&&e.movable.dests){let i=e.movable.color==="white"?"1":"8",c="e"+i,a=e.movable.dests.get(c),s=e.pieces.get(c);if(!a||!s||s.role!=="king")return;e.movable.dests.set(c,a.filter(l=>!(l==="a"+i&&a.includes("c"+i))&&!(l==="h"+i&&a.includes("g"+i))))}}function qe(e,o){for(let r in o)r==="__proto__"||r==="constructor"||!Object.prototype.hasOwnProperty.call(o,r)||(Object.prototype.hasOwnProperty.call(e,r)&&ro(e[r])&&ro(o[r])?qe(e[r],o[r]):e[r]=o[r])}function ro(e){if(typeof e!="object"||e===null)return!1;let o=Object.getPrototypeOf(e);return o===Object.prototype||o===null}var W=(e,o)=>o.animation.enabled?nr(e,o):R(e,o);function R(e,o){let r=e(o);return o.dom.redraw(),r}var Te=(e,o)=>({key:e,pos:p(e),piece:o}),or=(e,o)=>o.sort((r,n)=>z(e.pos,r.pos)-z(e.pos,n.pos))[0];function rr(e,o){let r=new Map,n=[],t=new Map,i=[],c=[],a=new Map,s,l,u;for(let[d,g]of e)a.set(d,Te(d,g));for(let d of re)s=o.pieces.get(d),l=a.get(d),s?l?Z(s,l.piece)||(i.push(l),c.push(Te(d,s))):c.push(Te(d,s)):l&&i.push(l);for(let d of c)l=or(d,i.filter(g=>Z(d.piece,g.piece))),l&&(u=[l.pos[0]-d.pos[0],l.pos[1]-d.pos[1]],r.set(d.key,u.concat(u)),n.push(l.key));for(let d of i)n.includes(d.key)||t.set(d.key,d.piece);return{anims:r,fadings:t}}function no(e,o){let r=e.animation.current;if(r===void 0){e.dom.destroyed||e.dom.redrawNow();return}let n=1-(o-r.start)*r.frequency;if(n<=0)e.animation.current=void 0,e.dom.redrawNow();else{let t=tr(n);for(let i of r.plan.anims.values())i[2]=i[0]*t,i[3]=i[1]*t;e.dom.redrawNow(!0),requestAnimationFrame((i=performance.now())=>no(e,i))}}function nr(e,o){let r=new Map(o.pieces),n=e(o),t=rr(r,o);if(t.anims.size||t.fadings.size){let i=o.animation.current&&o.animation.current.start;o.animation.current={start:performance.now(),frequency:1/o.animation.duration,plan:t},i||no(o,performance.now())}else o.dom.redraw();return n}var tr=e=>e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1;var ir=["green","red","blue","yellow"];function to(e,o){if(o.touches&&o.touches.length>1)return;o.stopPropagation(),o.preventDefault(),o.ctrlKey?k(e):Y(e);let r=N(o),n=T(r,b(e),e.dom.bounds());n&&(e.drawable.current={orig:n,pos:r,brush:cr(o),snapToValidMove:e.drawable.defaultSnapToValidMove},io(e))}function io(e){requestAnimationFrame(()=>{let o=e.drawable.current;if(o){let r=T(o.pos,b(e),e.dom.bounds());r||(o.snapToValidMove=!1);let n=o.snapToValidMove?eo(o.orig,o.pos,b(e),e.dom.bounds()):r;n!==o.mouseSq&&(o.mouseSq=n,o.dest=n!==o.orig?n:void 0,e.dom.redrawNow()),io(e)}})}function co(e,o){e.drawable.current&&(e.drawable.current.pos=N(o))}function lo(e){let o=e.drawable.current;o&&(o.mouseSq&&lr(e.drawable,o),Ke(e))}function Ke(e){e.drawable.current&&(e.drawable.current=void 0,e.dom.redraw())}function ao(e){e.drawable.shapes.length&&(e.drawable.shapes=[],e.dom.redraw(),so(e.drawable))}function cr(e){var o;let r=(e.shiftKey||e.ctrlKey)&&ie(e),n=e.altKey||e.metaKey||((o=e.getModifierState)===null||o===void 0?void 0:o.call(e,"AltGraph"));return ir[(r?1:0)+(n?2:0)]}function lr(e,o){let r=t=>t.orig===o.orig&&t.dest===o.dest,n=e.shapes.find(r);n&&(e.shapes=e.shapes.filter(t=>!r(t))),(!n||n.brush!==o.brush)&&e.shapes.push({orig:o.orig,dest:o.dest,brush:o.brush}),so(e)}function so(e){e.onChange&&e.onChange(e.shapes)}function uo(e,o){if(!(e.trustAllEvents||o.isTrusted)||o.buttons!==void 0&&o.buttons>1||o.touches&&o.touches.length>1)return;let r=e.dom.bounds(),n=N(o),t=T(n,b(e),r);if(!t)return;let i=e.pieces.get(t),c=e.selected;if(!c&&e.drawable.enabled&&(e.drawable.eraseOnClick||!i||i.color!==e.turnColor)&&ao(e),o.cancelable!==!1&&(!o.touches||e.blockTouchScroll||i||c||sr(e,n)))o.preventDefault();else if(o.touches)return;let a=!!e.premovable.current,s=!!e.predroppable.current;e.stats.ctrlKey=o.ctrlKey,e.selected&&se(e,e.selected,t)?W(d=>X(d,t),e):X(e,t);let l=e.selected===t,u=go(e,t);if(i&&u&&l&&Ye(e,t)){e.draggable.current={orig:t,piece:i,origPos:n,pos:n,started:e.draggable.autoDistance&&e.stats.dragged,element:u,previouslySelected:c,originTarget:o.target,keyHasChanged:!1},u.cgDragging=!0,u.classList.add("dragging");let d=e.dom.elements.ghost;d&&(d.className=`ghost ${i.color} ${i.role}`,S(d,H(r)(p(t),b(e))),G(d,!0)),Oe(e)}else a&&A(e),s&&q(e);e.dom.redraw()}function sr(e,o){let r=b(e),n=e.dom.bounds(),t=Math.pow(n.width/8,2);for(let i of e.pieces.keys()){let c=ce(i,r,n);if(z(c,o)<=t)return!0}return!1}function fo(e,o,r,n){e.pieces.set("a0",o),e.dom.redraw();let i=N(r);e.draggable.current={orig:"a0",piece:o,origPos:i,pos:i,started:!0,element:()=>go(e,"a0"),originTarget:r.target,newPiece:!0,force:!!n,keyHasChanged:!1},Oe(e)}function Oe(e){requestAnimationFrame(()=>{var o;let r=e.draggable.current;if(!r)return;!((o=e.animation.current)===null||o===void 0)&&o.plan.anims.has(r.orig)&&(e.animation.current=void 0);let n=e.pieces.get(r.orig);if(!n||!Z(n,r.piece))I(e);else if(!r.started&&z(r.pos,r.origPos)>=Math.pow(e.draggable.distance,2)&&(r.started=!0),r.started){if(typeof r.element=="function"){let i=r.element();if(!i)return;i.cgDragging=!0,i.classList.add("dragging"),r.element=i}let t=e.dom.bounds();S(r.element,[r.pos[0]-t.left-t.width/16,r.pos[1]-t.top-t.height/16]),r.keyHasChanged||(r.keyHasChanged=r.orig!==T(r.pos,b(e),t))}Oe(e)})}function po(e,o){e.draggable.current&&(!o.touches||o.touches.length<2)&&(e.draggable.current.pos=N(o))}function mo(e,o){let r=e.draggable.current;if(!r)return;if(o.type==="touchend"&&o.cancelable!==!1&&o.preventDefault(),o.type==="touchend"&&r.originTarget!==o.target&&!r.newPiece){e.draggable.current=void 0;return}A(e),q(e);let n=N(o)||r.pos,t=T(n,b(e),e.dom.bounds());t&&r.started&&r.orig!==t?r.newPiece?ae(e,r.orig,t,r.force):(e.stats.ctrlKey=o.ctrlKey,ke(e,r.orig,t)&&(e.stats.dragged=!0)):r.newPiece?e.pieces.delete(r.orig):e.draggable.deleteOnDropOff&&!t&&(e.pieces.delete(r.orig),x(e.events.change)),(r.orig===r.previouslySelected||r.keyHasChanged)&&(r.orig===t||!t)?k(e):e.selectable.enabled||k(e),ho(e),e.draggable.current=void 0,e.dom.redraw()}function I(e){let o=e.draggable.current;o&&(o.newPiece&&e.pieces.delete(o.orig),e.draggable.current=void 0,k(e),ho(e),e.dom.redraw())}function ho(e){let o=e.dom.elements;o.ghost&&G(o.ghost,!1)}function go(e,o){let r=e.dom.elements.board.firstChild;for(;r;){if(r.cgKey===o&&r.tagName==="PIECE")return r;r=r.nextSibling}}function bo(e,o){e.exploding={stage:1,keys:o},e.dom.redraw(),setTimeout(()=>{vo(e,2),setTimeout(()=>vo(e,void 0),120)},120)}function vo(e,o){e.exploding&&(o?e.exploding.stage=o:e.exploding=void 0,e.dom.redraw())}function wo(e,o){function r(){Ve(e),o()}return{set(n){n.orientation&&n.orientation!==e.orientation&&r(),Ae(e,n),(n.fen?W:R)(t=>ue(t,n),e)},state:e,getFen:()=>oo(e.pieces),toggleOrientation:r,setPieces(n){W(t=>Ze(t,n),e)},selectSquare(n,t){n?W(i=>X(i,n,t),e):e.selected&&(k(e),e.dom.redraw())},move(n,t){W(i=>Pe(i,n,t),e)},newPiece(n,t){W(i=>le(i,n,t),e)},playPremove(){if(e.premovable.current){if(W(Qe,e))return!0;e.dom.redraw()}return!1},playPredrop(n){if(e.predroppable.current){let t=Je(e,n);return e.dom.redraw(),t}return!1},cancelPremove(){R(A,e)},cancelPredrop(){R(q,e)},cancelMove(){R(n=>{Y(n),I(n)},e)},stop(){R(n=>{Se(n),I(n)},e)},explode(n){bo(e,n)},setAutoShapes(n){R(t=>t.drawable.autoShapes=n,e)},setShapes(n){R(t=>t.drawable.shapes=n,e)},getKeyAtDomPos(n){return T(n,b(e),e.dom.bounds())},redrawAll:o,dragNewPiece(n,t,i){fo(e,n,t,i)},destroy(){Se(e),e.dom.unbind&&e.dom.unbind(),e.dom.destroyed=!0}}}function yo(){return{pieces:de(De),orientation:"white",turnColor:"white",coordinates:!0,coordinatesOnSquares:!1,ranksPosition:"right",autoCastle:!0,viewOnly:!1,disableContextMenu:!1,addPieceZIndex:!1,blockTouchScroll:!1,pieceKey:!1,trustAllEvents:!1,highlight:{lastMove:!0,check:!0},animation:{enabled:!0,duration:200},movable:{free:!0,color:"both",showDests:!0,events:{},rookCastle:!0},premovable:{enabled:!0,showDests:!0,castle:!0,events:{}},predroppable:{enabled:!1,events:{}},draggable:{enabled:!0,distance:3,autoDistance:!0,showGhost:!0,deleteOnDropOff:!1},dropmode:{active:!1},selectable:{enabled:!0},stats:{dragged:!("ontouchstart"in window)},events:{},drawable:{enabled:!0,visible:!0,defaultSnapToValidMove:!0,eraseOnClick:!0,shapes:[],autoShapes:[],brushes:{green:{key:"g",color:"#15781B",opacity:1,lineWidth:10},red:{key:"r",color:"#882020",opacity:1,lineWidth:10},blue:{key:"b",color:"#003088",opacity:1,lineWidth:10},yellow:{key:"y",color:"#e68f00",opacity:1,lineWidth:10},paleBlue:{key:"pb",color:"#003088",opacity:.4,lineWidth:15},paleGreen:{key:"pg",color:"#15781B",opacity:.4,lineWidth:15},paleRed:{key:"pr",color:"#882020",opacity:.4,lineWidth:15},paleGrey:{key:"pgr",color:"#4a4a4a",opacity:.35,lineWidth:15},purple:{key:"purple",color:"#68217a",opacity:.65,lineWidth:10},pink:{key:"pink",color:"#ee2080",opacity:.5,lineWidth:10},white:{key:"white",color:"white",opacity:1,lineWidth:10}},prevSvgHash:""},hold:Ie()}}var Po={hilitePrimary:{key:"hilitePrimary",color:"#3291ff",opacity:1,lineWidth:1},hiliteWhite:{key:"hiliteWhite",color:"#ffffff",opacity:1,lineWidth:1}};function Co(){let e=w("defs"),o=y(w("filter"),{id:"cg-filter-blur"});return o.appendChild(y(w("feGaussianBlur"),{stdDeviation:"0.019"})),e.appendChild(o),e}function So(e,o,r){var n;let t=e.drawable,i=t.current,c=i&&i.mouseSq?i:void 0,a=new Map,s=e.dom.bounds(),l=t.autoShapes.filter(m=>!m.piece);for(let m of t.shapes.concat(l).concat(c?[c]:[])){if(!m.dest)continue;let h=(n=a.get(m.dest))!==null&&n!==void 0?n:new Set,f=me(pe(p(m.orig),e.orientation),s),K=me(pe(p(m.dest),e.orientation),s);h.add(Ee(f,K)),a.set(m.dest,h)}let u=t.shapes.concat(l).map(m=>({shape:m,current:!1,hash:ko(m,_e(m.dest,a),!1,s)}));c&&u.push({shape:c,current:!0,hash:ko(c,_e(c.dest,a),!0,s)});let d=u.map(m=>m.hash).join(";");if(d===e.drawable.prevSvgHash)return;e.drawable.prevSvgHash=d;let g=o.querySelector("defs");ur(t,u,g),fr(u,o.querySelector("g"),r.querySelector("g"),m=>hr(e,m,t.brushes,a,s))}function ur(e,o,r){var n;let t=new Map,i;for(let s of o.filter(l=>l.shape.dest&&l.shape.brush))i=Mo(e.brushes[s.shape.brush],s.shape.modifiers),!((n=s.shape.modifiers)===null||n===void 0)&&n.hilite&&t.set(fe(i).key,fe(i)),t.set(i.key,i);let c=new Set,a=r.firstElementChild;for(;a;)c.add(a.getAttribute("cgKey")),a=a.nextElementSibling;for(let[s,l]of t.entries())c.has(s)||r.appendChild(br(l))}function fr(e,o,r,n){let t=new Map;for(let i of e)t.set(i.hash,!1);for(let i of[o,r]){let c=[],a=i.firstElementChild,s;for(;a;)s=a.getAttribute("cgHash"),t.has(s)?t.set(s,!0):c.push(a),a=a.nextElementSibling;for(let l of c)i.removeChild(l)}for(let i of e.filter(c=>!t.get(c.hash)))for(let c of n(i))c.isCustom?r.appendChild(c.el):o.appendChild(c.el)}function ko({orig:e,dest:o,brush:r,piece:n,modifiers:t,customSvg:i,label:c},a,s,l){var u,d;return[l.width,l.height,s,e,o,r,a&&"-",n&&pr(n),t&&mr(t),i&&`custom-${xo(i.html)},${(d=(u=i.center)===null||u===void 0?void 0:u[0])!==null&&d!==void 0?d:"o"}`,c&&`label-${xo(c.text)}`].filter(g=>g).join(",")}function pr(e){return[e.color,e.role,e.scale].filter(o=>o).join(",")}function mr(e){return[e.lineWidth,e.hilite&&"*"].filter(o=>o).join(",")}function xo(e){let o=0;for(let r=0;r<e.length;r++)o=(o<<5)-o+e.charCodeAt(r)>>>0;return o.toString()}function hr(e,{shape:o,current:r,hash:n},t,i,c){var a,s;let l=me(pe(p(o.orig),e.orientation),c),u=o.dest?me(pe(p(o.dest),e.orientation),c):l,d=o.brush&&Mo(t[o.brush],o.modifiers),g=i.get(o.dest),m=[];if(d){let h=y(w("g"),{cgHash:n});m.push({el:h}),l[0]!==u[0]||l[1]!==u[1]?h.appendChild(vr(o,d,l,u,r,_e(o.dest,i))):h.appendChild(gr(t[o.brush],l,r,c))}if(o.label){let h=o.label;(a=h.fill)!==null&&a!==void 0||(h.fill=o.brush&&t[o.brush].color);let f=o.brush?void 0:"tr";m.push({el:wr(h,n,l,u,g,f),isCustom:!0})}if(o.customSvg){let h=(s=o.customSvg.center)!==null&&s!==void 0?s:"orig",[f,K]=h==="label"?Ao(l,u,g).map(C=>C-.5):h==="dest"?u:l,D=y(w("g"),{transform:`translate(${f},${K})`,cgHash:n});D.innerHTML=`<svg width="1" height="1" viewBox="0 0 100 100">${o.customSvg.html}</svg>`,m.push({el:D,isCustom:!0})}return m}function gr(e,o,r,n){let t=yr(),i=(n.width+n.height)/(4*Math.max(n.width,n.height));return y(w("circle"),{stroke:e.color,"stroke-width":t[r?0:1],fill:"none",opacity:Do(e,r),cx:o[0],cy:o[1],r:i-t[1]/2})}function fe(e){return["#ffffff","#fff","white"].includes(e.color)?Po.hilitePrimary:Po.hiliteWhite}function vr(e,o,r,n,t,i){var c;function a(u){var d;let g=kr(i&&!t),m=n[0]-r[0],h=n[1]-r[1],f=Math.atan2(h,m),K=Math.cos(f)*g,D=Math.sin(f)*g;return y(w("line"),{stroke:u?fe(o).color:o.color,"stroke-width":Pr(o,t)+(u?.04:0),"stroke-linecap":"round","marker-end":`url(#arrowhead-${u?fe(o).key:o.key})`,opacity:!((d=e.modifiers)===null||d===void 0)&&d.hilite?1:Do(o,t),x1:r[0],y1:r[1],x2:n[0]-K,y2:n[1]-D})}if(!(!((c=e.modifiers)===null||c===void 0)&&c.hilite))return a(!1);let s=w("g"),l=y(w("g"),{filter:"url(#cg-filter-blur)"});return l.appendChild(xr(r,n)),l.appendChild(a(!0)),s.appendChild(l),s.appendChild(a(!1)),s}function br(e){let o=y(w("marker"),{id:"arrowhead-"+e.key,orient:"auto",overflow:"visible",markerWidth:4,markerHeight:4,refX:e.key.startsWith("hilite")?1.86:2.05,refY:2});return o.appendChild(y(w("path"),{d:"M0,0 V4 L3,2 Z",fill:e.color})),o.setAttribute("cgKey",e.key),o}function wr(e,o,r,n,t,i){var c;let s=.4*.75**e.text.length,l=Ao(r,n,t),u=i==="tr"?.4:0,d=y(w("g"),{transform:`translate(${l[0]+u},${l[1]-u})`,cgHash:o});d.appendChild(y(w("circle"),{r:.4/2,"fill-opacity":i?1:.8,"stroke-opacity":i?1:.7,"stroke-width":.03,fill:(c=e.fill)!==null&&c!==void 0?c:"#666",stroke:"white"}));let g=y(w("text"),{"font-size":s,"font-family":"Noto Sans","text-anchor":"middle",fill:"white",y:.13*.75**e.text.length});return g.innerHTML=e.text,d.appendChild(g),d}function pe(e,o){return o==="white"?e:[7-e[0],7-e[1]]}function _e(e,o){return(e&&o.has(e)&&o.get(e).size>1)===!0}function w(e){return document.createElementNS("http://www.w3.org/2000/svg",e)}function y(e,o){for(let r in o)Object.prototype.hasOwnProperty.call(o,r)&&e.setAttribute(r,o[r]);return e}function Mo(e,o){return o?{color:e.color,opacity:Math.round(e.opacity*10)/10,lineWidth:Math.round(o.lineWidth||e.lineWidth),key:[e.key,o.lineWidth].filter(r=>r).join("")}:e}function yr(){return[3/64,4/64]}function Pr(e,o){return(e.lineWidth||10)*(o?.85:1)/64}function Do(e,o){return(e.opacity||1)*(o?.9:1)}function kr(e){return(e?20:10)/64}function me(e,o){let r=Math.min(1,o.width/o.height),n=Math.min(1,o.height/o.width);return[(e[0]-3.5)*r,(3.5-e[1])*n]}function xr(e,o){let r={from:[Math.floor(Math.min(e[0],o[0])),Math.floor(Math.min(e[1],o[1]))],to:[Math.ceil(Math.max(e[0],o[0])),Math.ceil(Math.max(e[1],o[1]))]};return y(w("rect"),{x:r.from[0],y:r.from[1],width:r.to[0]-r.from[0],height:r.to[1]-r.from[1],fill:"none",stroke:"none"})}function Ee(e,o,r=!0){let n=Math.atan2(o[1]-e[1],o[0]-e[0])+Math.PI;return r?(Math.round(n*8/Math.PI)+16)%16:n}function Cr(e,o){return Math.sqrt([e[0]-o[0],e[1]-o[1]].reduce((r,n)=>r+n*n,0))}function Ao(e,o,r){let n=Cr(e,o),t=Ee(e,o,!1);if(r&&(n-=33/64,r.size>1)){n-=10/64;let i=Ee(e,o);(r.has((i+1)%16)||r.has((i+15)%16))&&i&1&&(n-=.4)}return[e[0]-Math.cos(t)*n,e[1]-Math.sin(t)*n].map(i=>i+.5)}function qo(e,o){e.innerHTML="",e.classList.add("cg-wrap");for(let s of ze)e.classList.toggle("orientation-"+s,o.orientation===s);e.classList.toggle("manipulable",!o.viewOnly);let r=M("cg-container");e.appendChild(r);let n=M("cg-board");r.appendChild(n);let t,i,c;if(o.drawable.visible&&(t=y(w("svg"),{class:"cg-shapes",viewBox:"-4 -4 8 8",preserveAspectRatio:"xMidYMid slice"}),t.appendChild(Co()),t.appendChild(w("g")),i=y(w("svg"),{class:"cg-custom-svgs",viewBox:"-3.5 -3.5 8 8",preserveAspectRatio:"xMidYMid slice"}),i.appendChild(w("g")),c=M("cg-auto-pieces"),r.appendChild(t),r.appendChild(i),r.appendChild(c)),o.coordinates){let s=o.orientation==="black"?" black":"",l=o.ranksPosition==="left"?" left":"";if(o.coordinatesOnSquares){let u=o.orientation==="white"?d=>d+1:d=>8-d;L.forEach((d,g)=>r.appendChild(Ne(j.map(m=>d+m),"squares rank"+u(g)+s+l)))}else r.appendChild(Ne(j,"ranks"+s+l)),r.appendChild(Ne(L,"files"+s))}let a;return o.draggable.enabled&&o.draggable.showGhost&&(a=M("piece","ghost"),G(a,!1),r.appendChild(a)),{board:n,container:r,wrap:e,ghost:a,svg:t,customSvg:i,autoPieces:c}}function Ne(e,o){let r=M("coords",o),n;for(let t of e)n=M("coord"),n.textContent=t,r.appendChild(n);return r}function To(e,o){if(!e.dropmode.active)return;A(e),q(e);let r=e.dropmode.piece;if(r){e.pieces.set("a0",r);let n=N(o),t=n&&T(n,b(e),e.dom.bounds());t&&ae(e,"a0",t)}e.dom.redraw()}function Oo(e,o){let r=e.dom.elements.board;if("ResizeObserver"in window&&new ResizeObserver(o).observe(e.dom.elements.wrap),(e.disableContextMenu||e.drawable.enabled)&&r.addEventListener("contextmenu",t=>t.preventDefault()),e.viewOnly)return;let n=Mr(e);r.addEventListener("touchstart",n,{passive:!1}),r.addEventListener("mousedown",n,{passive:!1})}function _o(e,o){let r=[];if("ResizeObserver"in window||r.push(Q(document.body,"chessground.resize",o)),!e.viewOnly){let n=Ko(e,po,co),t=Ko(e,mo,lo);for(let c of["touchmove","mousemove"])r.push(Q(document,c,n));for(let c of["touchend","mouseup"])r.push(Q(document,c,t));let i=()=>e.dom.bounds.clear();r.push(Q(document,"scroll",i,{capture:!0,passive:!0})),r.push(Q(window,"resize",i,{passive:!0}))}return()=>r.forEach(n=>n())}function Q(e,o,r,n){return e.addEventListener(o,r,n),()=>e.removeEventListener(o,r,n)}var Mr=e=>o=>{e.draggable.current?I(e):e.drawable.current?Ke(e):o.shiftKey||ie(o)?e.drawable.enabled&&to(e,o):e.viewOnly||(e.dropmode.active?To(e,o):uo(e,o))},Ko=(e,o,r)=>n=>{e.drawable.current?e.drawable.enabled&&r(e,n):e.viewOnly||o(e,n)};function No(e){let o=b(e),r=H(e.dom.bounds()),n=e.dom.elements.board,t=e.pieces,i=e.animation.current,c=i?i.plan.anims:new Map,a=i?i.plan.fadings:new Map,s=e.draggable.current,l=Ar(e),u=new Set,d=new Set,g=new Map,m=new Map,h,f,K,D,C,F,he,O,ge,ee;for(f=n.firstChild;f;){if(h=f.cgKey,Ro(f))if(K=t.get(h),C=c.get(h),F=a.get(h),D=f.cgPiece,f.cgDragging&&(!s||s.orig!==h)&&(f.classList.remove("dragging"),S(f,r(p(h),o)),f.cgDragging=!1),!F&&f.cgFading&&(f.cgFading=!1,f.classList.remove("fading")),K){if(C&&f.cgAnimating&&D===J(K)){let v=p(h);v[0]+=C[2],v[1]+=C[3],f.classList.add("anim"),S(f,r(v,o))}else f.cgAnimating&&(f.cgAnimating=!1,f.classList.remove("anim"),S(f,r(p(h),o)),e.addPieceZIndex&&(f.style.zIndex=We(p(h),o)));D===J(K)&&(!F||!f.cgFading)?u.add(h):F&&D===J(F)?(f.classList.add("fading"),f.cgFading=!0):Re(g,D,f)}else Re(g,D,f);else if(Bo(f)){let v=f.className;l.get(h)===v?d.add(h):Re(m,v,f)}f=f.nextSibling}for(let[v,V]of l)if(!d.has(v)){ge=m.get(V),ee=ge&&ge.pop();let _=r(p(v),o);if(ee)ee.cgKey=v,S(ee,_);else{let E=M("square",V);E.cgKey=v,S(E,_),n.insertBefore(E,n.firstChild)}}for(let[v,V]of t)if(C=c.get(v),!u.has(v))if(he=g.get(J(V)),O=he&&he.pop(),O){O.cgKey=v,O.cgFading&&(O.classList.remove("fading"),O.cgFading=!1);let _=p(v);e.addPieceZIndex&&(O.style.zIndex=We(_,o)),C&&(O.cgAnimating=!0,O.classList.add("anim"),_[0]+=C[2],_[1]+=C[3]),S(O,r(_,o))}else{let _=J(V),E=M("piece",_),oe=p(v);E.cgPiece=_,E.cgKey=v,C&&(E.cgAnimating=!0,oe[0]+=C[2],oe[1]+=C[3]),S(E,r(oe,o)),e.addPieceZIndex&&(E.style.zIndex=We(oe,o)),n.appendChild(E)}for(let v of g.values())Eo(e,v);for(let v of m.values())Eo(e,v)}function Wo(e){let o=b(e),r=H(e.dom.bounds()),n=e.dom.elements.board.firstChild;for(;n;)(Ro(n)&&!n.cgAnimating||Bo(n))&&S(n,r(p(n.cgKey),o)),n=n.nextSibling}function Be(e){var o,r;let n=e.dom.elements.wrap.getBoundingClientRect(),t=e.dom.elements.container,i=n.height/n.width,c=Math.floor(n.width*window.devicePixelRatio/8)*8/window.devicePixelRatio,a=c*i;t.style.width=c+"px",t.style.height=a+"px",e.dom.bounds.clear(),(o=e.addDimensionsCssVarsTo)===null||o===void 0||o.style.setProperty("---cg-width",c+"px"),(r=e.addDimensionsCssVarsTo)===null||r===void 0||r.style.setProperty("---cg-height",a+"px")}var Ro=e=>e.tagName==="PIECE",Bo=e=>e.tagName==="SQUARE";function Eo(e,o){for(let r of o)e.dom.elements.board.removeChild(r)}function We(e,o){let n=e[1];return`${o?10-n:3+n}`}var J=e=>`${e.color} ${e.role}`;function Ar(e){var o,r,n;let t=new Map;if(e.lastMove&&e.highlight.lastMove)for(let a of e.lastMove)B(t,a,"last-move");if(e.check&&e.highlight.check&&B(t,e.check,"check"),e.selected&&(B(t,e.selected,"selected"),e.movable.showDests)){let a=(o=e.movable.dests)===null||o===void 0?void 0:o.get(e.selected);if(a)for(let l of a)B(t,l,"move-dest"+(e.pieces.has(l)?" oc":""));let s=(n=(r=e.premovable.customDests)===null||r===void 0?void 0:r.get(e.selected))!==null&&n!==void 0?n:e.premovable.dests;if(s)for(let l of s)B(t,l,"premove-dest"+(e.pieces.has(l)?" oc":""))}let i=e.premovable.current;if(i)for(let a of i)B(t,a,"current-premove");else e.predroppable.current&&B(t,e.predroppable.current.key,"current-premove");let c=e.exploding;if(c)for(let a of c.keys)B(t,a,"exploding"+c.stage);return e.highlight.custom&&e.highlight.custom.forEach((a,s)=>{B(t,s,a)}),t}function B(e,o,r){let n=e.get(o);n?e.set(o,`${n} ${r}`):e.set(o,r)}function Re(e,o,r){let n=e.get(o);n?n.push(r):e.set(o,[r])}function zo(e,o,r){let n=new Map,t=[];for(let a of e)n.set(a.hash,!1);let i=o.firstElementChild,c;for(;i;)c=i.getAttribute("cgHash"),n.has(c)?n.set(c,!0):t.push(i),i=i.nextElementSibling;for(let a of t)o.removeChild(a);for(let a of e)n.get(a.hash)||o.appendChild(r(a))}function Ho(e,o){let n=e.drawable.autoShapes.filter(t=>t.piece).map(t=>({shape:t,hash:Tr(t),current:!1}));zo(n,o,t=>qr(e,t,e.dom.bounds()))}function Lo(e){var o;let r=b(e),n=H(e.dom.bounds()),t=(o=e.dom.elements.autoPieces)===null||o===void 0?void 0:o.firstChild;for(;t;)ve(t,n(p(t.cgKey),r),t.cgScale),t=t.nextSibling}function qr(e,{shape:o,hash:r},n){var t,i,c;let a=o.orig,s=(t=o.piece)===null||t===void 0?void 0:t.role,l=(i=o.piece)===null||i===void 0?void 0:i.color,u=(c=o.piece)===null||c===void 0?void 0:c.scale,d=M("piece",`${s} ${l}`);return d.setAttribute("cgHash",r),d.cgKey=a,d.cgScale=u,ve(d,H(n)(p(a),b(e)),u),d}var Tr=e=>{var o,r,n;return[e.orig,(o=e.piece)===null||o===void 0?void 0:o.role,(r=e.piece)===null||r===void 0?void 0:r.color,(n=e.piece)===null||n===void 0?void 0:n.scale].join(",")};function $o(e,o){let r=yo();ue(r,o||{});function n(){let t="dom"in r?r.dom.unbind:void 0,i=qo(e,r),c=$e(()=>i.board.getBoundingClientRect()),a=u=>{No(l),i.autoPieces&&Ho(l,i.autoPieces),!u&&i.svg&&So(l,i.svg,i.customSvg)},s=()=>{Be(l),Wo(l),i.autoPieces&&Lo(l)},l=r;return l.dom={elements:i,bounds:c,redraw:Or(a),redrawNow:a,unbind:t},l.drawable.prevSvgHash="",Be(l),a(!1),Oo(l,s),t||(l.dom.unbind=_o(l,s)),l.events.insert&&l.events.insert(i),l}return wo(n(),n)}function Or(e){let o=!1;return()=>{o||(o=!0,requestAnimationFrame(()=>{e(),o=!1}))}}window.Chessground=$o;})();

;

"use strict";
/* SPDX-License-Identifier: AGPL-3.0-or-later */
/* Shared learning rules. No DOM, storage or engine calls. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ST_LEARNING=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const DAY=86400000,INTERVALS=[0,1,3,7,14,30];
 const profiles={gustav:{guided:true,puzzles:2},erna:{guided:true,puzzles:3},theo:{guided:false,puzzles:5},fridolin:{guided:false,puzzles:6},irina:{guided:false,puzzles:8}};
 const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 function ownCount(line,side){return Math.ceil((line.san.length-(side==='b'?1:0))/2)}
 function sections(line,side){const n=ownCount(line,side),a=[];for(let i=Math.min(3,n);i<n;i+=2)a.push(i);if(n&&!a.includes(n))a.push(n);return a}
 function limit(line,side,count){return Math.min(line.san.length,count*2-(side==='b'?0:1))}
 const key=(side,count)=>side+':'+count;
 function segment(e,side,count){return(e&&e.learning&&e.learning[key(side,count)])||null}
 function state(e,line,side,count){
  const s=segment(e,side,count);if(s)return s;
  // Old full-line drills remain credited as guided practice, never as proven recall without hints.
  return e&&!e.learning&&e.n>0?{seen:true,guided:true,days:[],box:0,due:0,attempts:[]}:{};
 }
 function record(old,line,side,count,stage,result,now,id){
  const e=JSON.parse(JSON.stringify(old||{}));
  if(e.n>0&&!e.learning){e.learning={};sections(line,side).forEach(n=>{e.learning[key(side,n)]={seen:true,guided:true,days:[],box:0,due:0,attempts:[]}})}
  const s=JSON.parse(JSON.stringify(state(e,line,side,count)));
  const clean=!result.errors&&!result.hints,passed=stage!=='recall'||clean;
  const attempt={id:id||String(now)+'-'+Math.random().toString(36).slice(2),t:now,day:day(now),stage,errors:result.errors||0,hints:result.hints||0,passed};
  if(result.mistakes)attempt.mistakes=Object.assign({},result.mistakes);
  s.seen=true;s.guided=!!s.guided||stage!=='see';s.days=s.days||[];
  if(stage==='recall'&&passed){const fresh=!s.days.includes(attempt.day);if(fresh)s.days.push(attempt.day);s.days=s.days.sort().slice(-12);if(fresh||!s.box){s.box=Math.min(5,(s.box||0)+1);const due=new Date(now);due.setDate(due.getDate()+INTERVALS[s.box]);due.setHours(0,0,0,0);s.due=due.getTime()}}
  else if(stage==='recall'){s.box=0;s.due=now}
  s.last=now;s.attempts=[...(s.attempts||[]),attempt].slice(-20);
  e.learning=e.learning||{};e.learning[key(side,count)]=s;e.updated=now;e.n=(e.n||0)+1;
  // Keep old fields only as history of FULL drills. A short section must never mark the whole line clean.
  if(count===ownCount(line,side)&&stage!=='see'){if(clean)e.clean=true;e.box=s.box||0;e.due=s.due||0}
  return{entry:e,passed,attempt};
 }
 function reviews(repertoire,lm,now){const out=[];repertoire.forEach((r,rep)=>{
  const e=lm[r.line.name];if(!e)return;
  if(e.learning){sections(r.line,r.side).forEach(count=>{const s=segment(e,r.side,count);if(s&&s.days&&s.days.length&&s.due&&s.due<=now)out.push({rep,count,stage:'recall',review:true,due:s.due})})}
  // Legacy results have no hint history. Check a short section before scheduling reviews.
 });return out.sort((a,b)=>a.due-b.due)}
 function next(repertoire,lm,coach,now,only){
  const due=reviews(repertoire,lm,now).filter(x=>only==null||x.rep===only);if(due.length)return due[0];
  const profile=profiles[coach]||profiles.erna;
  for(let rep=0;rep<repertoire.length;rep++){
   if(only!=null&&rep!==only)continue;
   const r=repertoire[rep],e=lm[r.line.name];
   for(const count of sections(r.line,r.side)){
    const s=state(e,r.line,r.side,count);
    if(!s.seen)return{rep,count,stage:'see',review:false};
    if(!s.guided&&profile.guided)return{rep,count,stage:'guide',review:false};
    if(!(s.days||[]).length)return{rep,count,stage:'recall',review:false};
    // One success is practice, two separate days are stable recall. Offer other activity until due.
    if(s.days.length<2)return null;
   }
  }return null;
 }
 function merge(a,b){
  if(!a)return b;if(!b)return a;
  const newer=(a.updated||0)>(b.updated||0)?a:(a.updated||0)<(b.updated||0)?b:(a.n||0)>(b.n||0)?a:(a.n||0)<(b.n||0)?b:(a.due||0)>(b.due||0)?a:b;
  const out=Object.assign({},a,b,newer),learning=Object.assign({},a.learning||{},b.learning||{});
  for(const k of Object.keys(learning)){
   const x=a.learning&&a.learning[k],y=b.learning&&b.learning[k];if(!x||!y){learning[k]=x||y;continue}
   const n=(x.last||0)>(y.last||0)?x:y;
   const attempts=new Map();[...(x.attempts||[]),...(y.attempts||[])].forEach(t=>attempts.set(t.id,t));
   learning[k]=Object.assign({},n,{seen:!!(x.seen||y.seen),guided:!!(x.guided||y.guided),days:[...new Set([...(x.days||[]),...(y.days||[])])].sort().slice(-12),attempts:[...attempts.values()].sort((p,q)=>p.t-q.t).slice(-20)});
  }
  out.n=Math.max(a.n||0,b.n||0);out.clean=!!(a.clean||b.clean);if(Object.keys(learning).length)out.learning=learning;return out;
 }
 function completed(task,events,base,entry,started){
  if(events.some(e=>e.seq>base&&e.kind==='opening'&&e.name===task.name&&e.side===task.side&&e.count===task.count&&e.stage===task.stage&&e.passed))return true;
  const s=segment(entry,task.side,task.count);
  return!!(started&&s&&(s.attempts||[]).some(a=>a.t>=started&&a.stage===task.stage&&a.passed));
 }

 // Nur ein eindeutiges oder bewusst gewähltes Motiv pro Aufgabe.
 const motifs=new Set('fork pin skewer discoveredAttack mateIn1 mateIn2 mateIn3 backRankMate sacrifice hangingPiece trappedPiece deflection attraction doubleCheck promotion defensiveMove'.split(' '));
 function tacticGroups(events,now){
  const groups=new Map(),seen=new Set();
  for(const e of events){
   if(!e||e.own||!e.puzzle||!Number.isFinite(e.t)||e.t>now||now-e.t>28*DAY)continue;
   if(e.kind==='tac'?!['clean','help'].includes(e.result):e.kind!=='tacShown'||e.result!=='shown')continue;
   const tags=Array.isArray(e.themes)?e.themes.filter(k=>motifs.has(k)):[];
   const theme=tags.includes(e.focus)?e.focus:tags.length===1?tags[0]:null;
   const id=String(e.puzzle);
   if(!theme||seen.has(id))continue;
   seen.add(id);
   if(!groups.has(theme))groups.set(theme,[]);
   groups.get(theme).push(e);
  }
  return groups;
 }
 // Gemeinsame Stichprobe der ausgewerteten Partien (Plan und Profil): letzte 28 Tage, nie vor dem Reset,
 // nie in der Zukunft, gültige Analyse, neueste zuerst, nach ID dedupliziert, höchstens fünf.
 function gameSample(games,now,reset=0){
  const seen=new Set(),recent=[];
  const rows=(Array.isArray(games)?games:[]).filter(g=>{
   const s=g?.summary,at=g?.played_at*1000;
   return g?.id&&!g.bad&&['w','b'].includes(g.my_color)&&at>0&&at>=reset&&at<=now&&now-at<=28*DAY&&
    s?.mot&&!s.err&&['server','app'].includes(s.src)&&['o','m','e'].some(k=>s.ph?.[k]?.[3]>0);
  }).sort((a,b)=>b.played_at-a.played_at||b.id-a.id);
  for(const g of rows){
   if(seen.has(g.id))continue;
   seen.add(g.id);recent.push(g);
   if(recent.length===5)break;
  }
  return recent;
 }
 function tacticFocus(events,now,games=[],rating=1000,reset=0){
  const groups=tacticGroups(events.filter(e=>e?.t>=reset),now);
  let best=null;
  for(const [theme,items] of groups){
   const recent=items.slice(-5),total=recent.length,clean=recent.filter(e=>e.result==='clean').length;
   if(total<3||clean*2>total||recent.slice(-2).every(e=>e.result==='clean'))continue;
   const last=recent[total-1].t;
   if(!best||clean*best.total<best.clean*total||(clean*best.total===best.clean*total&&last>best.last))
    best={theme,total,clean,last};
  }
  // Mehrere Patzer in einer Partie sind nur ein Beleg. Kein Rückschluss aus „other“.
  const recent=gameSample(games,now,reset);
  if(recent.length<3)return best;
  const ids=recent.map(g=>g.id),from=recent[recent.length-1].played_at*1000,to=recent[0].played_at*1000;
  const themes={hang:'hangingPiece',mated:'defensiveMove',mate:rating>=1200?'mateIn2':'mateIn1'};
  let pick=null;
  for(const [motif,theme] of Object.entries(themes)){
   const hits=recent.filter(g=>Number.isInteger(g.summary.mot[motif])&&g.summary.mot[motif]>0);
   if(hits.length<2)continue;
   const last=hits[0].played_at*1000;
   const attempts=(groups.get(theme)||[]).filter(e=>e.t>last);
   if(attempts.length>=2&&attempts.slice(-2).every(e=>e.result==='clean'))continue;
   const candidate={theme,motif,total:recent.length,hits:hits.length,last,ids,from,to};
   if(theme===best?.theme)return candidate;
   if(!pick||candidate.hits>pick.hits||(candidate.hits===pick.hits&&last>pick.last))pick=candidate;
  }
  return best||pick;
 }
 // One piece of evidence per puzzle. Repeated single-theme missions still need distinct IDs.
 function missionHits(task,previous,event){
  if(!event?.id||previous.some(h=>h.id===event.id)||previous.length>=task.n)return previous;
  let theme=null;
  if(task.eg){if(task.eg!==event.id)return previous}
  else if(task.th?.length){
   const tags=event.themes||[];
   theme=tags.includes(event.focus)?event.focus:tags.length===1?tags[0]:null;
   if(!task.th.includes(theme))return previous;
   const quota=Array.from({length:task.n},(_,i)=>task.th[i%task.th.length]).filter(t=>t===theme).length;
   if(previous.filter(h=>h.theme===theme).length>=quota)return previous;
  }
  return previous.concat({id:event.id,theme});
 }
 // Start the other colour before lengthening the first line. Due reviews keep priority.
 function dailyOpening(rep,lm,mentor,now){
  const standard=next(rep,lm,mentor,now);
  if(standard?.review)return standard;
  const first=rep[0];
  if(first&&segment(lm[first.line.name],first.side,3)?.days?.length){
   const i=rep.findIndex(r=>r.side!==first.side);
   if(i>=0&&!segment(lm[rep[i].line.name],rep[i].side,3)?.days?.length)
    return next(rep,lm,mentor,now,i);
  }
  return standard;
 }
 return{missionHits,dailyOpening,tacticFocus,gameSample,DAY,profiles,day,sections,ownCount,limit,key,segment,state,record,reviews,next,merge,completed};
});

// Farben für gezeichnete Figuren, Wappen, Bewertungen und Effekte.
const ART=Object.freeze({
 teal17:'#085041',
 sky9:'#0d1220',
 pine25:'#0f6e56',
 grey10:'#1a1a1a',
 blue12:'#1b1824',
 sky20:'#1c3a4a',
 sky29bb:'#1f3f74',
 sky24:'#1f4c5c',
 pine24:'#1f5c33',
 teal24:'#1f5c53',
 sky25:'#23405e',
 blue20:'#2a2a3a',
 sky35:'#2a5a8a',
 grey17:'#2c2c2a',
 blue24:'#2c3550',
 sky29:'#2c3e66',
 lime24:'#2f5a1e',
 lime24bb:'#2f5a1f',
 leaf30:'#2f6b3a',
 success:'#2f7d4f',
 sky29b:'#34495e',
 amber16:'#3a2e1a',
 grey23:'#3a3a3a',
 sky32:'#3a4a6b',
 info:'#3a7dd6',
 lime25:'#3b6d11',
 grey26:'#3c4448',
 blue33:'#3d2f7a',
 lime24b:'#3d5a1e',
 leaf29:'#3d5c39',
 sky40:'#3d6a91',
 indigo22:'#3e1f52',
 blue30:'#3e3366',
 grey26b:'#444441',
 grey29:'#4a4a4a',
 amber22:'#4f3d22',
 grey34:'#4f555e',
 sky39:'#4f6077',
 sky45:'#4f7396',
 indigo36:'#5a2f8a',
 amber26:'#5a3e2b',
 amber25:'#5a4524',
 amber26b:'#5a4a2a',
 sky60b:'#5a8dd6',
 amber24:'#5b4220',
 blue38:'#5b5470',
 pine58:'#5dcaa5',
 grey36:'#5f5e5a',
 gold32:'#5f6b3a',
 red28:'#6b2424',
 gold24:'#6b5a10',
 muted:'#6b6b6b',
 leaf49:'#6b8f71',
 teal57:'#6fa3b3',
 leaf57:'#6fb37f',
 teal57b:'#6fb3a8',
 pink29:'#72243e',
 sky62:'#7896c4',
 red27:'#7a2410',
 amber27bb:'#7a3410',
 amber24b:'#7a4d00',
 amber33:'#7a5230',
 amber27:'#7a5410',
 sky60:'#7d8fb3',
 sky64:'#7fa7c9',
 lime55:'#7fb069',
 sky64b:'#7fb0c8',
 amber32:'#804021',
 amber28:'#854f0b',
 grey52:'#888780',
 red36:'#8a2f3c',
 amber30:'#8a3a10',
 amber32b:'#8a4a1a',
 purple45:'#8a4a9a',
 amber27b:'#8a5a00',
 grey54:'#8a8a8a',
 grey57:'#8a8a9a',
 sky62b:'#8aa0b3',
 indigo61:'#8e6cc9',
 grey56:'#8e8e8e',
 leaf61:'#8fb386',
 grey59:'#93979c',
 amber34:'#946018',
 amber39:'#9a5a2e',
 blue69:'#9a86d8',
 grey60:'#9a9a9a',
 grey63:'#9aa3a8',
 grey64b:'#9aa3ad',
 indigo56:'#9b6bb3',
 amber43:'#9c6b3f',
 blue66:'#9c8fc4',
 sky78:'#9ecbf0',
 amber49:'#a08a5a',
 red41:'#a32d2d',
 amber43b:'#a35a3a',
 grey64:'#a3a3a3',
 lime62:'#a3c47a',
 leaf74:'#a8d8a0',
 grey68:'#b4b2a9',
 amber56:'#b59a6a',
 sky83:'#b5d4f4',
 amber38:'#b8860b',
 amber60bb:'#b8a27a',
 amber60:'#b9a27a',
 amber41:'#ba7517',
 sky80:'#becbd9',
 error:'#c0392b',
 red59:'#c46a6a',
 amber63b:'#c8b27a',
 amber69b:'#c8b89a',
 amber45:'#c9971a',
 amber57b:'#c9a25a',
 indigo77:'#c9a2e8',
 gold57:'#c9b25a',
 grey79:'#c9c9c9',
 sky88:'#cfe3f2',
 pink58:'#d4537e',
 gold:'#d4a017',
 red52:'#d85a30',
 sky90:'#d8e8f3',
 red60:'#d9705a',
 amber57:'#d9a84a',
 amber60b:'#d9a85b',
 amber70:'#d9c08a',
 amber63:'#dc9763',
 amber55:'#e07b39',
 amber58:'#e0874a',
 amber55b:'#e0b43a',
 red59b:'#e24b4a',
 amber72:'#e7b28a',
 red77:'#e8a3a3',
 amber57bb:'#e98a3a',
 amber74:'#e9c98f',
 sky95:'#eef1f4',
 amber55bb:'#efa027',
 amber71:'#f0b87a',
 amber88:'#f2e6d0',
 amber94:'#f4f1ea',
 pink86:'#f5c2e7',
 amber69:'#f5ce69',
 gold72:'#f6dc7a',
 gold74:'#ffe27a',
 white:'#fff',
})
"use strict";
/* Fehler nicht mehr still verschlucken: gesammelt (gleiche Meldung nur einmal, mit Zähler),
   in der Konsole und im Protokoll (⋯ → Protokoll) sichtbar */
const STERR=[];function stErr(e,w){try{const m=String((e&&(e.message||e.reason))||e||'?').slice(0,200),o=STERR.find(x=>x.m==m);if(o){o.n++;return}
 STERR.push({m,w:w||'',at:String((e&&e.stack)||'').split('\n').slice(1,2).join('').trim().slice(0,160),n:1});if(STERR.length>60)STERR.shift();
 console.debug('[Schachtrainer]',w||'',e);if(typeof log=='function'&&typeof $=='function'&&$('zlogsheet'))log('Fehler',(w?w+': ':'')+m)}catch(x){}}
window.addEventListener('error',e=>stErr(e.error||e.message,'Unerwartet'));window.addEventListener('unhandledrejection',e=>stErr(e.reason,'Promise'));
/* Hell/Dunkel wie die Nextcloud (Rahmenseite liest das Design der Hauptseite); „Standard“ = wie das Gerät */
(function(){try{if(window.parent===window)return;const b=window.parent.document.body;if(!b)return;const t=(b.getAttribute('data-themes')||'')+' '+[...b.attributes].map(a=>a.name).join(' ');
 const m=/\bdark\b|theme-dark/.test(t)?'dark':/\blight\b|theme-light/.test(t)?'light':'';if(m)document.documentElement.classList.add('th-'+m)}catch(e){}})();
const DATA=[{"key": "e4", "label": "1.e4", "name": "Königsbauernspiel", "pct": 45, "desc": "Weiß besetzt das Zentrum und öffnet Wege für Dame und Läufer.", "lines": [{"name": "Sizilianisch (Najdorf)", "first": "c5", "pct": 38, "desc": "Schwarz kämpft asymmetrisch um d4 – scharf und beliebt.", "san": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5", "Nb3", "Be6", "f3", "Be7", "Qd2", "O-O", "O-O-O", "Nbd7"], "uci": ["e2e4", "c7c5", "g1f3", "d7d6", "d2d4", "c5d4", "f3d4", "g8f6", "b1c3", "a7a6", "c1e3", "e7e5", "d4b3", "c8e6", "f2f3", "f8e7", "d1d2", "e8g8", "e1c1", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/8/3pP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/3p1n2/8/3NP3/8/PPP2PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/3p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R", "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R", "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N1B3/PPP2PPP/R2QKB1R", "rnbqkb1r/1p3ppp/p2p1n2/4p3/3NP3/2N1B3/PPP2PPP/R2QKB1R", "rnbqkb1r/1p3ppp/p2p1n2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R", "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R", "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1BP2/PPP3PP/R2QKB1R", "rn1qk2r/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPP3PP/R2QKB1R", "rn1qk2r/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R", "rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R", "rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R", "r2q1rk1/1p1nbppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R"], "strat": "Schwarz tauscht seinen c-Bauern gegen den weißen d-Bauern: Er bekommt die halboffene c-Linie und eine Bauernmehrheit im Zentrum, Weiß Entwicklungsvorsprung und Raum. Oft rochieren beide auf verschiedenen Seiten – dann gewinnt, wer schneller angreift.", "w": "Schnell entwickeln, nach langer Rochade mit f3, g4–g5 und h4 stürmen. Das Feld d5 ist der Schlüssel – dort gehört ein Springer hin.", "b": "…a6 verhindert Sb5/Lb5 und bereitet …b5 vor. Gegenspiel über die c-Linie und …b5–b4. Das Loch auf d5 nie einem weißen Springer überlassen.", "ch": {"intro": "Sizilianisch ist ein Kampf der Ungleichgewichte: Schwarz tauscht seinen c-Bauern gegen den weißen d-Bauern und bekommt dafür ein starkes Zentrum und die halboffene c-Linie. Weiß bekommt Entwicklungsvorsprung und Angriffschancen. In dieser Linie (Englischer Angriff) rochieren beide auf verschiedenen Seiten – dann gewinnt, wer zuerst angreift.", "m": ["Weiß besetzt das Zentrum.", "Schwarz kontrolliert d4 von der Seite – aber NICHT spiegelbildlich. Damit entsteht von Anfang an eine unausgeglichene Stellung, die beiden Seiten Gewinnchancen gibt.", "Entwicklung und Vorbereitung von d4: Wenn Weiß d4 spielt, kann der Springer auf d4 zurückschlagen.", "Schwarz kontrolliert e5 (Weiß kann nicht e5 vorstoßen) und öffnet den Läufer c8. Außerdem kann der Springer später nach f6, ohne von e5 vertrieben zu werden.", "Weiß öffnet das Zentrum: Offene Linien helfen der Seite mit besserer Entwicklung – und das ist Weiß.", "Der Kern von Sizilianisch: Schwarz tauscht einen Flügelbauern (c) gegen einen Zentrumsbauern (d). Ergebnis: Schwarz hat zwei Zentrumsbauern (d6, e7), Weiß nur noch einen (e4).", "Weiß schlägt zurück. Der Springer steht stark in der Mitte.", "Entwicklung mit Angriff auf e4 – Weiß muss den Bauern decken.", "Weiß deckt e4 und entwickelt gleichzeitig. Jetzt steht Weiß schon mit vier Zentrumsfiguren da.", "Der berühmte Najdorf-Zug. Er nimmt Springer und Läufer das Feld b5 weg, bereitet …b5 (Gegenangriff am Damenflügel) vor und hält offen, ob später …e5 oder …e6 kommt.", "Englischer Angriff: Der Läufer deckt d4. Der Plan heißt f3, Dd2, lange Rochade und dann mit g4–g5 die Bauern auf den schwarzen König stürmen.", "Schwarz vertreibt den Springer mit Tempo und gewinnt Raum. Der Preis: Das Feld d5 wird zum Loch und der Bauer d6 rückständig. Das ist der Grundkonflikt dieser Variante.", "Der Springer zieht zurück. Auf b3 ist er sicher und kontrolliert c5 und d4. (Auf f5 würde er einfach geschlagen.)", "Schwarz entwickelt den Läufer genau dorthin, wo er das Loch d5 bewacht. Merke: Wer d5 kontrolliert, kontrolliert diese Variante.", "Ein vielseitiger Zug: stützt e4, verhindert …Sg4 (Angriff auf den Läufer e3) und bereitet den Bauernsturm g4 vor.", "Entwicklung und Vorbereitung der Rochade.", "Die Dame verbindet die Figuren, bereitet die lange Rochade vor und kann später mit Lh6 Druck machen.", "Der schwarze König geht in Sicherheit – auf den Königsflügel.", "Lange Rochade: Der Turm kommt sofort auf die d-Linie gegen den schwachen Bauern d6. Gleichzeitig sind die Bauern am Königsflügel frei für den Sturm g4–g5–h4.", "Der Springer deckt e5, kann nach b6 und c4 weiter und macht Platz für …b5 und …Tc8. Jetzt beginnt das Rennen: Weiß stürmt am Königsflügel, Schwarz am Damenflügel."], "merk": ["Schwarz tauscht Flügel- gegen Zentrumsbauer – das ist die Idee.", "Das Feld d5 ist der Schlüssel für beide Seiten.", "Verschiedene Rochaden = Rennen: Weiß g4–g5, Schwarz …b5–b4.", "…a6 ist der Najdorf-Zug: nimmt b5 weg und bereitet …b5 vor."]}, "vs": ["Offenes Sizilianisch (Englischer Angriff)", "Sizilianisch (Najdorf)"], "nm": ["<b>Sizilianisch:</b> Italienische Spieler um 1600 (Giulio Polerio, Gioachino Greco) beschrieben 1…c5 als Erste. Der Name verweist auf Italien bzw. Sizilien und setzte sich später allgemein durch.", "<b>Offenes Sizilianisch:</b> „Offen“, weil Weiß mit d4 das Zentrum öffnet. Spielt Weiß ohne d4, heißt es „geschlossenes Sizilianisch“.", "<b>Najdorf:</b> Benannt nach Miguel Najdorf (1910–1997), einem polnisch-argentinischen Großmeister, der 5…a6 bekannt machte.", "<b>Englischer Angriff:</b> Der Aufbau Le3, f3, Dd2, lange Rochade wurde in den 1980ern vor allem von englischen Großmeistern populär gemacht."], "ann": [[["k", "d5"], ["k", "f5"]], [["a", "c5d4"]], [["a", "f3d4"]], [["a", "d6e5"], ["k", "e5"]], [["a", "d4c5"]], [["k", "d6"], ["k", "e7"], ["k", "e4"]], [["k", "d4"]], [["a", "f6e4"]], [["p", "c3e4"]], [["a", "a6b5"], ["l", "b7b5"]], [["p", "e3d4"], ["l", "f2f3"], ["l", "d1d2"]], [["a", "e5d4"], ["k", "d5"], ["k", "d6"]], [["a", "b3c5"], ["a", "b3d4"]], [["a", "e6d5"], ["k", "d5"]], [["p", "f3e4"], ["a", "f3g4"], ["l", "g2g4"]], [["l", "e8g8"]], [["l", "e1c1"], ["l", "e3h6"]], [["k", "g8"]], [["l", "d1d6"], ["l", "g2g4"], ["l", "h2h4"]], [["p", "d7e5"], ["l", "d7b6"], ["l", "b7b5"]]]}, {"name": "Spanisch (Ruy Lopez)", "first": "e5", "pct": 26, "desc": "Läufer b5 setzt den Springer c6 unter Druck – Klassiker Nr. 1.", "san": ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O", "h3", "Na5", "Bc2", "c5"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5a4", "g8f6", "e1g1", "f8e7", "f1e1", "b7b5", "a4b3", "d7d6", "c2c3", "e8g8", "h2h3", "c6a5", "b3c2", "c7c5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1", "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1", "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2ppbppp/p1n2n2/1p2p3/B3P3/5N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2ppbppp/p1n2n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1", "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1", "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1", "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1", "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1", "r1bq1rk1/4bppp/p2p1n2/npp1p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1"], "strat": "Weiß greift mit Lb5 den Verteidiger von e5 an und baut langsam Druck auf (c3, h3, d4). Langer Manövrierkampf – die Schule des Positionsspiels.", "w": "Läufer nach …a6/…b5 nach b3 und später c2 retten. Plan: c3 + d4, Springer b1–d2–f1–g3. Falle: Läufer b3 kann nach …c5–c4 gefangen werden (»Arche Noah«).", "b": "Erst …a6 und …b5, dann rochieren. e5 unbedingt halten. Gegenspiel am Damenflügel mit …Sa5 und …c5.", "ch": {"intro": "Spanisch ist die älteste große Eröffnung (über 500 Jahre) und die Schule des Positionsspiels. Weiß greift nicht e5 direkt an, sondern dessen Verteidiger, den Springer c6. Schwarz verteidigt sich, indem er den Läufer mit Bauernzügen zurückdrängt und dadurch Raum am Damenflügel gewinnt.", "m": ["Weiß besetzt das Zentrum.", "Schwarz hält dagegen und kontrolliert d4 und f4.", "Entwicklung mit Angriff auf e5.", "Schwarz deckt e5 mit einem Entwicklungszug statt mit einem Bauernzug – zwei Fliegen mit einer Klappe. Zusätzlich kontrolliert der Springer d4.", "Der Spanisch-Zug: Der Läufer greift den Verteidiger von e5 an. Sofortiges Lxc6 und Sxe5 gewinnt aber noch keinen Bauern (…Dd4 holt ihn zurück) – die Drohung wird erst echt, wenn e4 gedeckt ist.", "Morphy-Verteidigung: Schwarz stellt dem Läufer sofort die Frage. Tauschen oder zurückziehen?", "Weiß zieht zurück und hält den Druck auf c6 aufrecht. Der Läufer bleibt auf der Diagonale.", "Entwicklung mit Angriff auf e4.", "Weiß rochiert einfach. Nimmt Schwarz auf e4, holt Weiß den Bauern mit Te1 zurück – der Bauer ist also indirekt gedeckt.", "Geschlossene Variante: Schwarz entwickelt ruhig und bereitet die Rochade vor.", "Der Turm deckt e4. JETZT droht wirklich Lxc6 nebst Sxe5 – Schwarz muss reagieren.", "Schwarz beseitigt die Drohung, indem er den Läufer vertreibt. Bonus: Raumgewinn am Damenflügel.", "Der Läufer geht auf die Diagonale a2–g8 und zielt auf f7.", "Schwarz deckt e5 dauerhaft und öffnet den Läufer c8. Jetzt ist die Drohung auf e5 endgültig weg.", "Weiß bereitet d4 vor und schafft für den Läufer das Rückzugsfeld c2.", "König in Sicherheit.", "Ein kleiner, aber wichtiger Zug: Weiß verhindert …Lg4, das den Springer f3 fesseln und damit den Druck auf d4 schwächen würde.", "Schwarz greift den Läufer an und will den wertvollen Spanisch-Läufer abtauschen. Gleichzeitig wird der Weg für den c-Bauern frei.", "Weiß rettet den Läufer nach c2. Von dort zielt er auf den schwarzen Königsflügel (h7).", "Tschigorin-Variante: Schwarz gewinnt Raum am Damenflügel und erhöht den Druck auf d4. Weiß spielt im Zentrum und am Königsflügel, Schwarz am Damenflügel."], "merk": ["Spanisch greift den Verteidiger von e5 an, nicht e5 selbst.", "Die Drohung Lxc6 + Sxe5 ist erst echt, wenn e4 gedeckt ist (nach Te1).", "Schwarz verteidigt sich mit …a6, …b5, …d6 und gewinnt dabei Raum.", "h3 verhindert …Lg4 – typisches Vorbeugen."]}, "vs": ["Spanisch (Ruy Lopez)", "Morphy-Verteidigung (3…a6)"], "nm": ["<b>Spanisch:</b> Benannt nach dem spanischen Priester Ruy López de Segura, der die Eröffnung 1561 in seinem Schachbuch beschrieb. International heißt sie deshalb „Ruy Lopez“.", "<b>Morphy-Verteidigung:</b> Der Zug 3…a6 ist nach Paul Morphy (1837–1884) benannt, dem amerikanischen Schachgenie des 19. Jahrhunderts.", "<b>Tschigorin-Variante:</b> Der Aufbau mit …Sa5 und …c5 am Ende dieser Linie trägt den Namen des russischen Meisters Michail Tschigorin."], "ann": [[["k", "d5"], ["k", "f5"]], [["a", "e5d4"], ["a", "e5f4"]], [["a", "f3e5"]], [["p", "c6e5"]], [["a", "b5c6"], ["k", "e5"]], [["a", "a6b5"]], [["a", "a4c6"]], [["a", "f6e4"]], [["l", "f1e1"]], [["l", "e8g8"]], [["p", "e1e4"], ["l", "a4c6"], ["l", "f3e5"]], [["a", "b5a4"]], [["a", "b3f7"]], [["p", "d6e5"], ["l", "c8g4"]], [["l", "d2d4"], ["l", "b3c2"]], [["k", "g8"]], [["a", "h3g4"], ["k", "g4"]], [["a", "a5b3"], ["l", "c7c5"]], [["l", "c2h7"]], [["a", "c5d4"], ["l", "b5b4"]]]}, {"name": "Italienisch (Giuoco Piano)", "first": "e5", "pct": 0, "desc": "Läufer c4 zielt auf f7 – ruhiger, logischer Aufbau.", "san": ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6", "O-O", "O-O", "Re1", "a6", "Bb3", "Ba7", "Nbd2"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d3", "d7d6", "e1g1", "e8g8", "f1e1", "a7a6", "c4b3", "c5a7", "b1d2"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R", "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R", "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R", "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R", "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP1N1PPP/R1BQR1K1"], "strat": "Beide Läufer zielen auf die schwachen Punkte f7/f2. Weiß bereitet mit c3 und d3 in Ruhe d4 vor – ruhiges, logisches Aufbauspiel.", "w": "c3 + d3, später d4. Läufer über b3 nach c2 in Sicherheit. Springer b1–d2–f1–g3 zum Königsflügel.", "b": "Läufer c5 vor dem Vorstoß d4 rechtzeitig nach a7 zurückziehen. …a6 schafft ein Rückzugsfeld, …h6 verhindert Lg5.", "ch": {"intro": "Italienisch ist die natürlichste Eröffnung überhaupt: Jeder Zug folgt den Grundprinzipien. Weiß baut erst ein sicheres Fundament (c3, d3, Rochade, Te1) und bereitet dann in Ruhe den Vorstoß d4 vor. Ideal, um zu verstehen, WARUM man Figuren wohin stellt.", "m": ["Weiß besetzt das Zentrum und öffnet gleichzeitig zwei Diagonalen: für die Dame (d1–h5) und den Läufer f1 (f1–a6).", "Schwarz hält spiegelbildlich dagegen. Der Bauer e5 kontrolliert die wichtigen Felder d4 und f4.", "Entwicklung mit Tempo: Der Springer greift sofort e5 an. Schwarz muss reagieren, statt eigene Pläne zu verfolgen.", "Schwarz deckt e5 mit einem Entwicklungszug statt mit einem Bauernzug – zwei Fliegen mit einer Klappe. Zusätzlich kontrolliert der Springer d4.", "Der Läufer kommt auf seine aktivste Diagonale und zielt auf f7 – den schwächsten Punkt bei Schwarz, weil ihn nur der König deckt. Nebeneffekt: Die kurze Rochade ist jetzt möglich.", "Schwarz antwortet spiegelbildlich: Der Läufer zielt auf f2 und verstärkt die Kontrolle über d4.", "Der Schlüsselzug von Italienisch: c3 bereitet d4 vor. Wenn Weiß später d4 spielt, kann er nach einem Abtausch mit dem c-Bauern zurückschlagen und hat zwei Bauern im Zentrum.", "Entwicklung mit Angriff: Der Springer greift e4 an. Weiß muss jetzt e4 decken.", "Weiß deckt e4 ruhig mit d3 (»Giuoco Pianissimo« – das ganz ruhige Spiel). Statt sofort mit d4 zu kämpfen, baut er erst fertig auf. Der d-Bauer öffnet außerdem den Läufer c1.", "Schwarz stützt e5 dauerhaft und öffnet den Läufer c8. Jetzt steht das schwarze Zentrum bombenfest.", "König in Sicherheit, Turm Richtung Mitte. Faustregel: Vor dem Kampf im Zentrum immer erst rochieren.", "Schwarz macht dasselbe – beide Könige sind sicher.", "Der Turm geht auf die e-Linie: Er stützt e4 und den späteren Vorstoß d4. Außerdem wird f1 frei – dort läuft später der Springer b1 durch (d2–f1–g3).", "Ein wichtiger Vorbeugezug: Schwarz schafft das Rückzugsfeld a7 für den Läufer c5. Ohne a6 könnte Weiß den Läufer mit b4 oder d4 vertreiben und Tempo gewinnen.", "Auch Weiß zieht seinen Läufer vorsorglich zurück. Auf b3 ist er sicher vor …d5 und …Sa5, zielt aber weiter auf f7.", "Der Läufer geht aus der Schusslinie von d4 und b4, bleibt aber auf seiner Diagonale Richtung f2. Sehr typisch: Läufer auf b3 gegen Läufer auf a7.", "Der Damenspringer kann nicht nach c3 (da steht der Bauer). Also geht er über d2 nach f1 und g3 – Richtung schwarzer König. Jetzt ist der Aufbau komplett, und Weiß kann d4 vorbereiten."], "merk": ["Erst Fundament (c3, d3, Rochade, Te1), dann d4.", "Läufer rechtzeitig zurückziehen (Lb3 / …La7), bevor sie mit Tempo vertrieben werden.", "Springer b1 geht über d2–f1–g3, weil c3 besetzt ist.", "f7 und f2 sind die wunden Punkte – immer im Blick behalten."]}, "vs": ["Italienisch (Giuoco Piano)", "Klassische Antwort (3…Lc5)"], "nm": ["<b>Italienisch:</b> Italienische Meister des 16. und 17. Jahrhunderts – vor allem Gioachino Greco – haben diese Eröffnung als Erste ausführlich untersucht und aufgeschrieben.", "<b>Giuoco Piano</b> ist Italienisch für „ruhiges Spiel“. Die besonders ruhige Form mit d3 (wie hier) heißt <b>Giuoco Pianissimo</b> – „ganz ruhiges Spiel“.", "<b>Schwarz:</b> Die Antwort 3…Lc5 hat keinen eigenen Namen. Sie ist einfach die klassische Antwort innerhalb der Italienischen Partie. Der Sammelbegriff für alle Partien nach 1.e4 e5 lautet „Offene Spiele“."], "ann": [[["l", "d1h5"], ["l", "f1a6"], ["k", "d5"], ["k", "f5"]], [["a", "e5d4"], ["a", "e5f4"]], [["a", "f3e5"]], [["p", "c6e5"], ["a", "c6d4"]], [["a", "c4f7"], ["k", "f7"]], [["a", "c5f2"], ["a", "c5d4"], ["k", "f2"]], [["l", "d2d4"], ["a", "c3d4"]], [["a", "f6e4"]], [["p", "d3e4"], ["l", "c1g5"]], [["p", "d6e5"], ["l", "c8g4"]], [["l", "f1e1"]], [["l", "f8e8"]], [["p", "e1e4"], ["l", "b1d2"], ["l", "d2f1"], ["l", "f1g3"]], [["l", "c5a7"], ["k", "a7"]], [["a", "b3f7"]], [["a", "a7f2"]], [["l", "d2f1"], ["l", "f1g3"], ["l", "d3d4"]]]}, {"name": "Vierspringerspiel", "first": "e5", "pct": 0, "desc": "Beide entwickeln erst alle Springer – ideal zum Lernen.", "san": ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6", "Bb5", "Bb4", "O-O", "O-O", "d3", "d6", "Bg5", "Bxc3", "bxc3", "Qe7"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "b1c3", "g8f6", "f1b5", "f8b4", "e1g1", "e8g8", "d2d3", "d7d6", "c1g5", "b4c3", "b2c3", "d8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R", "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQK2R", "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1", "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1", "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/1b2P3/2NP1N2/PPP2PPP/R2Q1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/4P3/2bP1N2/PPP2PPP/R2Q1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/4P3/2PP1N2/P1P2PPP/R2Q1RK1", "r1b2rk1/ppp1qppp/2np1n2/1B2p1B1/4P3/2PP1N2/P1P2PPP/R2Q1RK1"], "strat": "Beide entwickeln zuerst alle vier Springer, dann die Läufer – die Grundprinzipien in Reinform. Solide und symmetrisch.", "w": "Nach Lb5 Druck auf c6 und damit auf e5. Mit Lg5 fesseln und Sd5 vorbereiten. Doppelbauer nach …Lxc3 bxc3 ist okay – dafür Läuferpaar.", "b": "Die Symmetrie nicht blind fortsetzen: Nach Lg5 drohen Sd5 und Druck auf f6. Rechtzeitig …Lxc3 und …De7 spielen."}, {"name": "Schottisch", "first": "e5", "pct": 0, "desc": "Weiß öffnet sofort mit d4 das Zentrum.", "san": ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "d2d4", "e5d4", "f3d4", "g8f6", "d4c6", "b7c6", "e4e5", "d8e7", "d1e2", "f6d5", "c2c4", "c8a6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/pppp1ppp/2N2n2/8/4P3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/p1pp1ppp/2p2n2/8/4P3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/p1pp1ppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R", "r1b1kb1r/p1ppqppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R", "r1b1kb1r/p1ppqppp/2p2n2/4P3/8/8/PPP1QPPP/RNB1KB1R", "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R", "r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R", "r3kb1r/p1ppqppp/b1p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R"], "strat": "Weiß öffnet mit d4 sofort das Zentrum und bekommt freies Figurenspiel statt langer Manöver.", "w": "Nach Sxc6 bxc6 mit e5 den Springer vertreiben, mit c4 den Bauern d5 angreifen.", "b": "Der Doppelbauer c6 bringt die halboffene b-Linie und das Läuferpaar. …De7 fesselt den Bauern e5."}, {"name": "Russisch (Petrow)", "first": "e5", "pct": 0, "desc": "Schwarz greift e4 sofort spiegelbildlich an – sehr solide.", "san": ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5", "Bd3", "Nc6", "O-O", "Be7", "c4", "Nb4"], "uci": ["e2e4", "e7e5", "g1f3", "g8f6", "f3e5", "d7d6", "e5f3", "f6e4", "d2d4", "d6d5", "f1d3", "b8c6", "e1g1", "f8e7", "c2c4", "c6b4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/pppp1ppp/5n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p4/8/4n3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p4/8/3Pn3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n5/3p4/2PPn3/3B1N2/PP3PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/8/3p4/1nPPn3/3B1N2/PP3PPP/RNBQ1RK1"], "strat": "Schwarz greift e4 spiegelbildlich an. Sehr solide und remisträchtig – Lieblingswaffe von Spielern, die nicht verlieren wollen.", "w": "Raum mit c4 gewinnen, Druck auf der e-Linie. Den Springer e4 vertreiben.", "b": "Wichtig: Nach Sxe5 NICHT sofort …Sxe4 (dann gewinnt De2), sondern erst …d6 und Sf3 abwarten."}, {"name": "Philidor", "first": "e5", "pct": 0, "desc": "Schwarz stützt e5 mit d6 – fest, aber passiv.", "san": ["e4", "e5", "Nf3", "d6", "d4", "Nf6", "Nc3", "Nbd7", "Bc4", "Be7", "O-O", "O-O"], "uci": ["e2e4", "e7e5", "g1f3", "d7d6", "d2d4", "g8f6", "b1c3", "b8d7", "f1c4", "f8e7", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQK2R", "r1bqk2r/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQK2R", "r1bqk2r/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQ1RK1"], "strat": "Schwarz stützt e5 mit d6 – fest, aber eng. Weiß hat mehr Raum und freiere Figuren.", "w": "Läufer c4 zielt auf f7, Druck auf e5 aufbauen. Raumvorteil erhalten, nicht unnötig tauschen.", "b": "Feste Kette halten, Spiel mit …c6, …b5 und …Te8. Vorsicht vor Lxf7+ Taktiken."}, {"name": "Königsgambit", "first": "e5", "pct": 0, "desc": "Weiß opfert den f-Bauern für schnellen Angriff.", "san": ["e4", "e5", "f4", "exf4", "Nf3", "g5", "h4", "g4", "Ne5", "Nf6"], "uci": ["e2e4", "e7e5", "f2f4", "e5f4", "g1f3", "g7g5", "h2h4", "g5g4", "f3e5", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/8/4Pp2/8/PPPP2PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/8/4Pp2/5N2/PPPP2PP/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/6p1/4Pp2/5N2/PPPP2PP/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/6p1/4Pp1P/5N2/PPPP2P1/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/8/4PppP/5N2/PPPP2P1/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/4N3/4PppP/8/PPPP2P1/RNBQKB1R", "rnbqkb1r/pppp1p1p/5n2/4N3/4PppP/8/PPPP2P1/RNBQKB1R"], "strat": "Weiß opfert den f-Bauern, um die f-Linie zu öffnen und das Zentrum zu beherrschen. Romantisches Angriffsschach.", "w": "Schnell entwickeln, mit h4 die schwarze Bauernkette sprengen, Angriff auf f7.", "b": "Mehrbauer mit …g5 halten oder für Entwicklung zurückgeben. Der eigene König steht luftig – rechtzeitig sichern."}, {"name": "Wiener Partie", "first": "e5", "pct": 0, "desc": "Erst Sc3, dann f4 – ein vorbereitetes Königsgambit.", "san": ["e4", "e5", "Nc3", "Nf6", "f4", "d5", "fxe5", "Nxe4", "Nf3", "Be7"], "uci": ["e2e4", "e7e5", "b1c3", "g8f6", "f2f4", "d7d5", "f4e5", "f6e4", "g1f3", "f8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pp3/4PP2/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pP3/4P3/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3pP3/4n3/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R", "rnbqk2r/ppp1bppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R"], "strat": "Sc3 deckt e4, dann folgt f4 – ein vorbereitetes Königsgambit.", "w": "Nach …d5 fxe5 Raum gewinnen, die f-Linie nutzen.", "b": "Sofortiger Zentrumsschlag …d5 ist die beste Antwort. Springer e4 aktiv halten."}, {"name": "Französisch (Winawer)", "first": "e6", "pct": 13, "desc": "Schwarz baut eine feste Bauernkette e6–d5.", "san": ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7", "Qg4", "O-O"], "uci": ["e2e4", "e7e6", "d2d4", "d7d5", "b1c3", "f8b4", "e4e5", "c7c5", "a2a3", "b4c3", "b2c3", "g8e7", "d1g4", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp2ppp/4p3/3pP3/1b1P4/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/1b1P4/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/1b1P4/P1N5/1PP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/3P4/P1b5/1PP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/3P4/P1P5/2P2PPP/R1BQKBNR", "rnbqk2r/pp2nppp/4p3/2ppP3/3P4/P1P5/2P2PPP/R1BQKBNR", "rnbqk2r/pp2nppp/4p3/2ppP3/3P2Q1/P1P5/2P2PPP/R1B1KBNR", "rnbq1rk1/pp2nppp/4p3/2ppP3/3P2Q1/P1P5/2P2PPP/R1B1KBNR"], "strat": "Geschlossenes Zentrum: Weiß greift am Königsflügel an, Schwarz kontert am Damenflügel mit …c5. Doppelbauer c3 gegen schwarze Felderschwächen.", "w": "Dg4 greift g7 an. Läuferpaar und Raum nutzen, Königsangriff.", "b": "Bauernkette mit …c5 und …f6 von hinten angreifen. Der Läufer c8 ist die Dauersorge. Nicht blind gegen Dg4 rochieren."}, {"name": "Caro-Kann", "first": "c6", "pct": 8, "desc": "Wie Französisch, aber der weißfeldrige Läufer kommt raus.", "san": ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6", "h4", "h6", "Nf3", "Nd7", "h5", "Bh7", "Bd3", "Bxd3", "Qxd3"], "uci": ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "c8f5", "e4g3", "f5g6", "h2h4", "h7h6", "g1f3", "b8d7", "h4h5", "g6h7", "f1d3", "h7d3", "d1d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkbnr/pp2pppp/2p5/8/3Pp3/2N5/PPP2PPP/R1BQKBNR", "rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p5/5b2/3P4/6N1/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p3b1/8/3P4/6N1/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p3b1/8/3P3P/6N1/PPP2PP1/R1BQKBNR", "rn1qkbnr/pp2ppp1/2p3bp/8/3P3P/6N1/PPP2PP1/R1BQKBNR", "rn1qkbnr/pp2ppp1/2p3bp/8/3P3P/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1nppp1/2p3bp/8/3P3P/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1nppp1/2p3bp/7P/3P4/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1npppb/2p4p/7P/3P4/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1npppb/2p4p/7P/3P4/3B1NN1/PPP2PP1/R1BQK2R", "r2qkbnr/pp1nppp1/2p4p/7P/3P4/3b1NN1/PPP2PP1/R1BQK2R", "r2qkbnr/pp1nppp1/2p4p/7P/3P4/3Q1NN1/PPP2PP1/R1B1K2R"], "strat": "Solide Struktur, der Läufer kommt vor …e6 nach f5. Schwarz hat kaum Schwächen, Weiß mehr Raum.", "w": "Mit Sg3 den Läufer jagen, h4–h5 gewinnt Raum. Lange Rochade ist möglich.", "b": "…h6 gegen h5, dann …Sd7, …Sgf6, …e6. Ausgleich über Abtausch suchen."}, {"name": "Pirc", "first": "d6", "pct": 4, "desc": "Schwarz lässt Weiß das Zentrum und fianchettiert.", "san": ["e4", "d6", "d4", "Nf6", "Nc3", "g6", "Be3", "Bg7", "Qd2", "c6", "f3", "b5"], "uci": ["e2e4", "d7d6", "d2d4", "g8f6", "b1c3", "g7g6", "c1e3", "f8g7", "d1d2", "c7c6", "f2f3", "b7b5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1BP2/PPPQ2PP/R3KBNR", "rnbqk2r/p3ppbp/2pp1np1/1p6/3PP3/2N1BP2/PPPQ2PP/R3KBNR"], "strat": "Hypermodern: Schwarz lässt Weiß das Zentrum bauen und greift es später an.", "w": "»150-Angriff«: Le3, Dd2, Lh6 tauscht den Läufer g7, dann h4–h5 gegen den König.", "b": "Gegenspiel am Damenflügel mit …b5. Nicht passiv werden, Zentrumshebel …c5 oder …e5 vorbereiten."}, {"name": "Modern", "first": "g6", "pct": 3, "desc": "Sofortiges Fianchetto, sehr flexibel.", "san": ["e4", "g6", "d4", "Bg7", "Nc3", "d6", "Be3", "a6", "Qd2", "Nd7"], "uci": ["e2e4", "g7g6", "d2d4", "f8g7", "b1c3", "d7d6", "c1e3", "a7a6", "d1d2", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk1nr/1pp1ppbp/p2p2p1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk1nr/1pp1ppbp/p2p2p1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "r1bqk1nr/1ppnppbp/p2p2p1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR"], "strat": "Wie Pirc, aber der Springer bleibt länger flexibel. Sehr anpassungsfähig.", "w": "Gleicher Plan: Le3, Dd2, Lh6. Raumvorteil ausbauen.", "b": "…a6/…b5 Gegenspiel, später …c5 oder …e5."}, {"name": "Skandinavisch", "first": "d5", "pct": 2, "desc": "Schwarz schlägt sofort auf e4 zurück.", "san": ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "Bf5"], "uci": ["e2e4", "d7d5", "e4d5", "d8d5", "b1c3", "d5a5", "d2d4", "g8f6", "g1f3", "c8f5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR", "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR", "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR", "rnb1kbnr/ppp1pppp/8/q7/8/2N5/PPPP1PPP/R1BQKBNR", "rnb1kbnr/ppp1pppp/8/q7/3P4/2N5/PPP2PPP/R1BQKBNR", "rnb1kb1r/ppp1pppp/5n2/q7/3P4/2N5/PPP2PPP/R1BQKBNR", "rnb1kb1r/ppp1pppp/5n2/q7/3P4/2N2N2/PPP2PPP/R1BQKB1R", "rn2kb1r/ppp1pppp/5n2/q4b2/3P4/2N2N2/PPP2PPP/R1BQKB1R"], "strat": "Schwarz fordert das Zentrum sofort heraus und zieht die Dame früh auf ein sicheres Feld (meist …Da5). Schnelles Spiel ohne lange Theorie.", "w": "Mit Tempo entwickeln (Sc3, Lc4, Sf3, Rochade) und die exponierte Dame mit Figuren oder Bauernzügen angreifen.", "b": "Läufer c8 zügig nach f5 oder g4 entwickeln, …c6 und …e6 aufbauen und solide bleiben."}, {"name": "Aljechin", "first": "Nf6", "pct": 1, "desc": "Der Springer lockt die weißen Bauern nach vorn.", "san": ["e4", "Nf6", "e5", "Nd5", "d4", "d6", "Nf3", "Bg4", "Be2", "e6", "O-O", "Be7", "c4", "Nb6"], "uci": ["e2e4", "g8f6", "e4e5", "f6d5", "d2d4", "d7d6", "g1f3", "c8g4", "f1e2", "e7e6", "e1g1", "f8e7", "c2c4", "d5b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/8/3nP3/8/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/8/3nP3/3P4/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/5N2/PPP2PPP/RNBQKB1R", "rn1qkb1r/ppp1pppp/3p4/3nP3/3P2b1/5N2/PPP2PPP/RNBQKB1R", "rn1qkb1r/ppp1pppp/3p4/3nP3/3P2b1/5N2/PPP1BPPP/RNBQK2R", "rn1qkb1r/ppp2ppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQK2R", "rn1qkb1r/ppp2ppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/3pp3/3nP3/2PP2b1/5N2/PP2BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/1n1pp3/4P3/2PP2b1/5N2/PP2BPPP/RNBQ1RK1"], "strat": "Schwarz lockt die weißen Bauern nach vorn und greift das überdehnte Zentrum an.", "w": "Zentrum nicht überdehnen, Raum in Ruhe nutzen.", "b": "Druck auf e5 mit …d6. …Lg4 bindet den Springer f3. Springer b6 aktiv nutzen."}, {"name": "Nimzowitsch-Verteidigung", "first": "Nc6", "pct": 0.5, "desc": "Springer vor dem Bauern – selten, aber spielbar.", "san": ["e4", "Nc6", "Nf3", "d6", "d4", "Nf6", "Nc3", "Bg4"], "uci": ["e2e4", "b8c6", "g1f3", "d7d6", "d2d4", "g8f6", "b1c3", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR", "r1bqkbnr/pppppppp/2n5/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/ppp1pppp/2np4/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/ppp1pppp/2np4/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkb1r/ppp1pppp/2np1n2/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkb1r/ppp1pppp/2np1n2/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r2qkb1r/ppp1pppp/2np1n2/8/3PP1b1/2N2N2/PPP2PPP/R1BQKB1R"], "strat": "Springer vor dem Bauern, Druck auf d4. Selten, aber spielbar.", "w": "Zentrum mit d4 und Sc3 besetzen.", "b": "…Lg4 fesselt den Springer, Druck auf d4."}, {"name": "Owen-Verteidigung", "first": "b6", "pct": 0.3, "desc": "Damenfianchetto gegen e4.", "san": ["e4", "b6", "d4", "Bb7", "Bd3", "e6", "Nf3", "c5", "c3", "Nf6"], "uci": ["e2e4", "b7b6", "d2d4", "c8b7", "f1d3", "e7e6", "g1f3", "c7c5", "c2c3", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/p1pppppp/1p6/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/p1pppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR", "rn1qkbnr/pbpppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR", "rn1qkbnr/pbpppppp/1p6/8/3PP3/3B4/PPP2PPP/RNBQK1NR", "rn1qkbnr/pbpp1ppp/1p2p3/8/3PP3/3B4/PPP2PPP/RNBQK1NR", "rn1qkbnr/pbpp1ppp/1p2p3/8/3PP3/3B1N2/PPP2PPP/RNBQK2R", "rn1qkbnr/pb1p1ppp/1p2p3/2p5/3PP3/3B1N2/PPP2PPP/RNBQK2R", "rn1qkbnr/pb1p1ppp/1p2p3/2p5/3PP3/2PB1N2/PP3PPP/RNBQK2R", "rn1qkb1r/pb1p1ppp/1p2pn2/2p5/3PP3/2PB1N2/PP3PPP/RNBQK2R"], "strat": "Damenfianchetto: Der Läufer b7 zielt auf e4.", "w": "Ld3 deckt e4, Zentrum halten.", "b": "…e6 und …c5 bauen Druck auf."}]}, {"key": "d4", "label": "1.d4", "name": "Damenbauernspiel", "pct": 39, "desc": "Weiß besetzt das Zentrum mit gedecktem Bauern – meist ruhiger und strategisch.", "lines": [{"name": "Nimzo-Indisch", "first": "Nf6", "pct": 57, "desc": "Läufer b4 fesselt den Springer c3 – Top-Verteidigung.", "san": ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Qc2", "O-O", "a3", "Bxc3+", "Qxc3", "d5", "Nf3", "dxc4", "Qxc4", "b6"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "b1c3", "f8b4", "d1c2", "e8g8", "a2a3", "b4c3", "c2c3", "d7d5", "g1f3", "d5c4", "c3c4", "b7b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/P1N5/1PQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1b5/1PQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1Q5/1P2PPPP/R1B1KBNR", "rnbq1rk1/ppp2ppp/4pn2/3p4/2PP4/P1Q5/1P2PPPP/R1B1KBNR", "rnbq1rk1/ppp2ppp/4pn2/3p4/2PP4/P1Q2N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/ppp2ppp/4pn2/8/2pP4/P1Q2N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/ppp2ppp/4pn2/8/2QP4/P4N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/p1p2ppp/1p2pn2/8/2QP4/P4N2/1P2PPPP/R1B1KB1R"], "strat": "Lb4 fesselt den Springer und kontrolliert e4. Schwarz gibt oft das Läuferpaar für einen weißen Doppelbauern.", "w": "Dc2 oder a3 verhindert den Doppelbauern. Läuferpaar ausspielen.", "b": "e4 kontrollieren, schnell rochieren, dann …d5 oder …c5 als Zentrumsschlag."}, {"name": "Damenindisch", "first": "Nf6", "pct": 0, "desc": "Schwarz kontrolliert e4 mit dem Läufer b7/a6.", "san": ["d4", "Nf6", "c4", "e6", "Nf3", "b6", "g3", "Ba6", "b3", "Bb4+", "Bd2", "Be7", "Bg2", "c6", "Bc3", "d5"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "g1f3", "b7b6", "g2g3", "c8a6", "b2b3", "f8b4", "c1d2", "b4e7", "f1g2", "c7c6", "d2c3", "d7d5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R", "rn1qkb1r/p1pp1ppp/bp2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R", "rn1qkb1r/p1pp1ppp/bp2pn2/8/2PP4/1P3NP1/P3PP1P/RNBQKB1R", "rn1qk2r/p1pp1ppp/bp2pn2/8/1bPP4/1P3NP1/P3PP1P/RNBQKB1R", "rn1qk2r/p1pp1ppp/bp2pn2/8/1bPP4/1P3NP1/P2BPP1P/RN1QKB1R", "rn1qk2r/p1ppbppp/bp2pn2/8/2PP4/1P3NP1/P2BPP1P/RN1QKB1R", "rn1qk2r/p1ppbppp/bp2pn2/8/2PP4/1P3NP1/P2BPPBP/RN1QK2R", "rn1qk2r/p2pbppp/bpp1pn2/8/2PP4/1P3NP1/P2BPPBP/RN1QK2R", "rn1qk2r/p2pbppp/bpp1pn2/8/2PP4/1PB2NP1/P3PPBP/RN1QK2R", "rn1qk2r/p3bppp/bpp1pn2/3p4/2PP4/1PB2NP1/P3PPBP/RN1QK2R"], "strat": "Schwarz kontrolliert e4 mit dem Läufer von b7 bzw. a6 aus.", "w": "Fianchetto g3, Druck auf der langen Diagonale.", "b": "…La6 greift c4 an und stört. …d5 kommt später."}, {"name": "Katalanisch", "first": "Nf6", "pct": 0, "desc": "Weiß fianchettiert und drückt auf die lange Diagonale.", "san": ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O", "O-O", "dxc4", "Qc2", "a6", "Qxc4", "b5", "Qc2", "Bb7"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "g2g3", "d7d5", "f1g2", "f8e7", "g1f3", "e8g8", "e1g1", "d5c4", "d1c2", "a7a6", "c2c4", "b7b5", "c4c2", "c8b7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR", "rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR", "rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQK2R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQK2R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PPQ1PPBP/RNB2RK1", "rnbq1rk1/1pp1bppp/p3pn2/8/2pP4/5NP1/PPQ1PPBP/RNB2RK1", "rnbq1rk1/1pp1bppp/p3pn2/8/2QP4/5NP1/PP2PPBP/RNB2RK1", "rnbq1rk1/2p1bppp/p3pn2/1p6/2QP4/5NP1/PP2PPBP/RNB2RK1", "rnbq1rk1/2p1bppp/p3pn2/1p6/3P4/5NP1/PPQ1PPBP/RNB2RK1", "rn1q1rk1/1bp1bppp/p3pn2/1p6/3P4/5NP1/PPQ1PPBP/RNB2RK1"], "strat": "Weiß gibt c4 zeitweise her. Der Läufer g2 drückt auf den Damenflügel.", "w": "Bauer c4 mit Dc2 oder Da4 zurückgewinnen, Druck auf die lange Diagonale.", "b": "Mit …a6/…b5 halten oder mit …c5 ausgleichen."}, {"name": "Königsindisch", "first": "Nf6", "pct": 0, "desc": "Schwarz lässt das Zentrum und kontert mit e5.", "san": ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O", "Be2", "e5", "O-O", "Nc6", "d5", "Ne7"], "uci": ["d2d4", "g8f6", "c2c4", "g7g6", "b1c3", "f8g7", "e2e4", "d7d6", "g1f3", "e8g8", "f1e2", "e7e5", "e1g1", "b8c6", "d4d5", "c6e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp2pbp/2np1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp2pbp/2np1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Schwarz lässt Weiß das Zentrum, sperrt es mit …e5 und greift dann am Königsflügel mit …f5 an. Weiß greift am Damenflügel an.", "w": "Nach d5 Damenflügelangriff mit b4 und c5.", "b": "…Se8 oder …Sd7, dann …f5–f4–g5 Richtung König."}, {"name": "Grünfeld", "first": "Nf6", "pct": 0, "desc": "Schwarz greift das weiße Zentrum mit d5 und Lg7 an.", "san": ["d4", "Nf6", "c4", "g6", "Nc3", "d5", "cxd5", "Nxd5", "e4", "Nxc3", "bxc3", "Bg7", "Bc4", "c5", "Ne2", "Nc6", "Be3", "O-O", "O-O"], "uci": ["d2d4", "g8f6", "c2c4", "g7g6", "b1c3", "d7d5", "c4d5", "f6d5", "e2e4", "d5c3", "b2c3", "f8g7", "f1c4", "c7c5", "g1e2", "b8c6", "c1e3", "e8g8", "e1g1"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/5np1/3P4/3P4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/3n4/3P4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/3n4/3PP3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/8/3PP3/2n5/PP3PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/6p1/8/2BPP3/2P5/P4PPP/R1BQK1NR", "rnbqk2r/pp2ppbp/6p1/2p5/2BPP3/2P5/P4PPP/R1BQK1NR", "rnbqk2r/pp2ppbp/6p1/2p5/2BPP3/2P5/P3NPPP/R1BQK2R", "r1bqk2r/pp2ppbp/2n3p1/2p5/2BPP3/2P5/P3NPPP/R1BQK2R", "r1bqk2r/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2QK2R", "r1bq1rk1/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2QK2R", "r1bq1rk1/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2Q1RK1"], "strat": "Schwarz lässt Weiß ein großes Zentrum und greift es mit Lg7, …c5 und …Sc6 an.", "w": "Zentrum stützen (Le3, Se2), d5-Vorstoß vorbereiten.", "b": "Druck auf d4 halten, …Lg4 und …Dc7 helfen."}, {"name": "Benoni", "first": "Nf6", "pct": 0, "desc": "Unausgeglichene Bauernstruktur – scharfes Spiel.", "san": ["d4", "Nf6", "c4", "c5", "d5", "e6", "Nc3", "exd5", "cxd5", "d6", "e4", "g6", "Nf3", "Bg7", "Be2", "O-O", "O-O", "Re8"], "uci": ["d2d4", "g8f6", "c2c4", "c7c5", "d4d5", "e7e6", "b1c3", "e6d5", "c4d5", "d7d6", "e2e4", "g7g6", "g1f3", "f8g7", "f1e2", "e8g8", "e1g1", "f8e8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2p5/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp1p1ppp/5n2/2pp4/2P5/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp1p1ppp/5n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp3ppp/3p1n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp3ppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/pp3p1p/3p1np1/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/pp3p1p/3p1np1/2pP4/4P3/2N2N2/PP3PPP/R1BQKB1R", "rnbqk2r/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP3PPP/R1BQKB1R", "rnbqk2r/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1", "rnbqr1k1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Asymmetrie: Weiß hat die Zentrumsmehrheit (e4–e5), Schwarz die Damenflügelmehrheit (…b5).", "w": "Mit e4–e5 durchbrechen, das Feld c4 für den Springer.", "b": "…a6 und …b5 als Gegenspiel, Läufer g7 aktiv halten."}, {"name": "Benko-Gambit (Wolga)", "first": "Nf6", "pct": 0, "desc": "Bauernopfer für Druck auf der a- und b-Linie.", "san": ["d4", "Nf6", "c4", "c5", "d5", "b5", "cxb5", "a6", "bxa6", "Bxa6", "Nc3", "d6", "e4", "Bxf1", "Kxf1", "g6"], "uci": ["d2d4", "g8f6", "c2c4", "c7c5", "d4d5", "b7b5", "c4b5", "a7a6", "b5a6", "c8a6", "b1c3", "d7d6", "e2e4", "a6f1", "e1f1", "g7g6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2p5/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/p2ppppp/5n2/1ppP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/p2ppppp/5n2/1PpP4/8/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/3ppppp/p4n2/1PpP4/8/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/3ppppp/P4n2/2pP4/8/8/PP2PPPP/RNBQKBNR", "rn1qkb1r/3ppppp/b4n2/2pP4/8/8/PP2PPPP/RNBQKBNR", "rn1qkb1r/3ppppp/b4n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rn1qkb1r/4pppp/b2p1n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rn1qkb1r/4pppp/b2p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rn1qkb1r/4pppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKbNR", "rn1qkb1r/4pppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQ1KNR", "rn1qkb1r/4pp1p/3p1np1/2pP4/4P3/2N5/PP3PPP/R1BQ1KNR"], "strat": "Schwarz opfert einen Bauern für langfristigen Druck auf der a- und b-Linie.", "w": "Mehrbauer halten, Damenflügel befestigen.", "b": "Türme auf a8/b8, Dame nach a5 oder b6. Endspiele sind oft angenehm für Schwarz."}, {"name": "London-System", "first": "Nf6", "pct": 0, "desc": "Weiß-System: Lf4, e3, c3 – fast immer gleich.", "san": ["d4", "Nf6", "Bf4", "d5", "e3", "e6", "Nf3", "c5", "c3", "Nc6", "Nbd2", "Bd6", "Bg3", "O-O", "Bd3"], "uci": ["d2d4", "g8f6", "c1f4", "d7d5", "e2e3", "e7e6", "g1f3", "c7c5", "c2c3", "b8c6", "b1d2", "f8d6", "f4g3", "e8g8", "f1d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R", "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R", "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R", "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R", "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R", "r1bqk2r/pp3ppp/2nbpn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R", "r1bqk2r/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R", "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R", "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R"], "strat": "Systemeröffnung: Lf4, e3, c3, Sbd2, Ld3 – fast unabhängig davon, was Schwarz macht.", "w": "Pyramide d4/c3/e3 halten. Später Se5 und Königsangriff.", "b": "…c5 und …Db6 greifen b2 an, …Ld6 tauscht den starken Läufer f4."}, {"name": "Trompowsky", "first": "Nf6", "pct": 0, "desc": "Lg5 sofort – Weiß weicht der Theorie aus.", "san": ["d4", "Nf6", "Bg5", "Ne4", "Bf4", "c5", "f3", "Qa5+", "c3", "Nf6"], "uci": ["d2d4", "g8f6", "c1g5", "f6e4", "g5f4", "c7c5", "f2f3", "d8a5", "c2c3", "e4f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/6B1/3P4/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pppppppp/8/6B1/3Pn3/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pppppppp/8/8/3PnB2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pp1ppppp/8/2p5/3PnB2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pp1ppppp/8/2p5/3PnB2/5P2/PPP1P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/8/q1p5/3PnB2/5P2/PPP1P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/8/q1p5/3PnB2/2P2P2/PP2P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/5n2/q1p5/3P1B2/2P2P2/PP2P1PP/RN1QKBNR"], "strat": "Lg5 sofort – Weiß weicht der Theorie aus und droht einen Doppelbauern auf f6.", "w": "Nach …Se4 jagt f3 den Springer.", "b": "…c5 und …Db6 oder …Da5+ als Gegenspiel gegen b2."}, {"name": "Damengambit abgelehnt", "first": "d5", "pct": 27, "desc": "Schwarz hält d5 mit e6 – solide Hauptlinie.", "san": ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O", "Nf3", "h6", "Bh4", "b6"], "uci": ["d2d4", "d7d5", "c2c4", "e7e6", "b1c3", "g8f6", "c1g5", "f8e7", "e2e3", "e8g8", "g1f3", "h7h6", "g5h4", "b7b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR", "rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR", "rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/ppp1bpp1/4pn1p/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/p1p1bpp1/1p2pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R"], "strat": "Klassischer Zentrumskampf: Schwarz hält d5, Weiß drückt mit Lg5 und auf der c-Linie.", "w": "Minoritätsangriff b4–b5 in der Abtauschstruktur.", "b": "Befreiung mit …c5 oder …e5. Läufer c8 ist die Problemfigur – oft …b6/…Lb7.", "ch": {"intro": "Das Damengambit ist ein klassischer Zentrumskampf. Weiß bietet den c-Bauern an, um den schwarzen d-Bauern aus dem Zentrum zu locken. Schwarz lehnt ab und hält d5 mit …e6 eisern fest. Der Preis: Der Läufer c8 ist eingesperrt – fast die ganze Variante dreht sich darum, ihn zu befreien.", "m": ["Weiß besetzt das Zentrum. Anders als bei e4 ist der Bauer schon durch die Dame gedeckt – deshalb geht es hier ruhiger und strategischer zu.", "Schwarz hält spiegelbildlich dagegen und verhindert e4.", "Das »Gambit«: Weiß bietet den Flügelbauern gegen den Zentrumsbauern d5. Kein echtes Opfer – Weiß kann den Bauern fast immer zurückgewinnen.", "Schwarz lehnt ab und stützt d5 fest. Nachteil: Der Läufer c8 ist hinter e6 eingesperrt. Merke dir diesen Läufer – er ist das Thema der ganzen Partie.", "Weiß erhöht den Druck auf d5.", "Schwarz deckt d5 ein zweites Mal und entwickelt gleichzeitig.", "Der Läufer fesselt den Springer f6 an die Dame. Damit verteidigt der Springer d5 nur noch eingeschränkt – indirekter Druck auf d5.", "Schwarz hebt die Fesselung auf und bereitet die Rochade vor.", "Weiß deckt d4 und öffnet den Läufer f1. Das weiße Zentrum steht fest.", "König in Sicherheit.", "Entwicklung, Kontrolle über e5.", "Schwarz stellt dem Läufer die Frage: tauschen oder zurückziehen? Gleichzeitig bekommt der König ein Luftloch gegen spätere Grundreihenmatts.", "Weiß hält die Fesselung aufrecht.", "Tartakower-Variante: Schwarz löst sein Hauptproblem. Der Läufer c8 kommt über b7 ins Spiel und zielt auf das Zentrum. Später befreit Schwarz sich oft mit …c5."], "merk": ["Schwarz hält d5 – Weiß versucht, es zu untergraben.", "Das große Thema ist der eingesperrte Läufer c8: …b6 + …Lb7 befreit ihn.", "Befreiungsschläge für Schwarz: …c5 oder …e5.", "Weiß plant oft den Minoritätsangriff b4–b5 am Damenflügel."]}, "vs": ["Damengambit", "Damengambit abgelehnt (Tartakower)"], "nm": ["<b>Gambit</b> kommt vom italienischen „gambetto“ – jemandem ein Bein stellen. Gemeint ist: Man bietet Material an, um etwas anderes zu bekommen (Zeit, Zentrum, Angriff).", "<b>Damengambit:</b> Der angebotene Bauer steht am Damenflügel (c4). Zum Vergleich: Beim Königsgambit steht er am Königsflügel (f4).", "<b>Abgelehnt:</b> Schwarz nimmt den Bauern nicht (2…e6). Nimmt er ihn mit 2…dxc4, heißt es „Damengambit angenommen“.", "<b>Tartakower:</b> Der Aufbau mit …h6 und …b6 ist nach Savielly Tartakower benannt, einem Großmeister der 1920er-Jahre."], "ann": [[["a", "d4e5"], ["a", "d4c5"]], [["a", "d5e4"], ["a", "d5c4"]], [["a", "c4d5"]], [["p", "e6d5"], ["k", "c8"]], [["a", "c3d5"]], [["p", "f6d5"]], [["a", "g5f6"], ["l", "g5d8"]], [["k", "e7"]], [["p", "e3d4"], ["l", "f1d3"]], [["k", "g8"]], [["a", "f3e5"]], [["a", "h6g5"]], [["a", "h4f6"]], [["l", "c8b7"], ["l", "c7c5"]]]}, {"name": "Slawisch", "first": "d5", "pct": 0, "desc": "Schwarz stützt d5 mit c6, der Läufer bleibt frei.", "san": ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "a4", "Bf5", "e3", "e6", "Bxc4", "Bb4", "O-O", "O-O"], "uci": ["d2d4", "d7d5", "c2c4", "c7c6", "g1f3", "g8f6", "b1c3", "d5c4", "a2a4", "c8f5", "e2e3", "e7e6", "f1c4", "f8b4", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "rnbqkb1r/pp2pppp/2p2n2/8/P1pP4/2N2N2/1P2PPPP/R1BQKB1R", "rn1qkb1r/pp2pppp/2p2n2/5b2/P1pP4/2N2N2/1P2PPPP/R1BQKB1R", "rn1qkb1r/pp2pppp/2p2n2/5b2/P1pP4/2N1PN2/1P3PPP/R1BQKB1R", "rn1qkb1r/pp3ppp/2p1pn2/5b2/P1pP4/2N1PN2/1P3PPP/R1BQKB1R", "rn1qkb1r/pp3ppp/2p1pn2/5b2/P1BP4/2N1PN2/1P3PPP/R1BQK2R", "rn1qk2r/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQK2R", "rn1qk2r/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQ1RK1", "rn1q1rk1/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQ1RK1"], "strat": "c6 stützt d5, ohne den Läufer c8 einzusperren.", "w": "a4 verhindert …b5, dann c4 zurückgewinnen.", "b": "…Lf5 vor …e6 spielen. Den Bauern c4 für Entwicklung zurückgeben."}, {"name": "Damengambit angenommen", "first": "d5", "pct": 0, "desc": "Schwarz nimmt c4 und gibt ihn später zurück.", "san": ["d4", "d5", "c4", "dxc4", "Nf3", "Nf6", "e3", "e6", "Bxc4", "c5", "O-O", "a6"], "uci": ["d2d4", "d7d5", "c2c4", "d5c4", "g1f3", "g8f6", "e2e3", "e7e6", "f1c4", "c7c5", "e1g1", "a7a6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/8/2pP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/8/2pP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/8/2pP4/4PN2/PP3PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/4PN2/PP3PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/8/2BP4/4PN2/PP3PPP/RNBQK2R", "rnbqkb1r/pp3ppp/4pn2/2p5/2BP4/4PN2/PP3PPP/RNBQK2R", "rnbqkb1r/pp3ppp/4pn2/2p5/2BP4/4PN2/PP3PPP/RNBQ1RK1", "rnbqkb1r/1p3ppp/p3pn2/2p5/2BP4/4PN2/PP3PPP/RNBQ1RK1"], "strat": "Schwarz gibt das Zentrum her, gewinnt Zeit und schlägt mit …c5 zurück.", "w": "Bauer zurückgewinnen. Ein isolierter d-Bauer ist möglich – dann aktiv spielen.", "b": "…a6/…b5 für Raum, …c5 als Zentrumsschlag."}, {"name": "Albin-Gegengambit", "first": "d5", "pct": 0, "desc": "Schwarzes Gegenopfer mit e5.", "san": ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6", "g3", "Be6"], "uci": ["d2d4", "d7d5", "c2c4", "e7e5", "d4e5", "d5d4", "g1f3", "b8c6", "g2g3", "c8e6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/3pp3/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/3pP3/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/4P3/2Pp4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/4P3/2Pp4/5N2/PP2PPPP/RNBQKB1R", "r1bqkbnr/ppp2ppp/2n5/4P3/2Pp4/5N2/PP2PPPP/RNBQKB1R", "r1bqkbnr/ppp2ppp/2n5/4P3/2Pp4/5NP1/PP2PP1P/RNBQKB1R", "r2qkbnr/ppp2ppp/2n1b3/4P3/2Pp4/5NP1/PP2PP1P/RNBQKB1R"], "strat": "Schwarzes Gegenopfer: Der Bauer d4 klemmt Weiß ein.", "w": "Bauer halten, g3 und Lg2. Falle: Nach …Lb4+ und …dxe3 droht eine Unterverwandlung zum Springer.", "b": "Aktiv spielen, oft lange Rochade, Druck auf e5."}, {"name": "Tschigorin", "first": "d5", "pct": 0, "desc": "Springer c6 statt Bauernstütze.", "san": ["d4", "d5", "c4", "Nc6", "Nc3", "dxc4", "Nf3", "Nf6", "e4", "Bg4"], "uci": ["d2d4", "d7d5", "c2c4", "b8c6", "b1c3", "d5c4", "g1f3", "g8f6", "e2e4", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "r1bqkbnr/ppp1pppp/2n5/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "r1bqkbnr/ppp1pppp/2n5/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "r1bqkbnr/ppp1pppp/2n5/8/2pP4/2N5/PP2PPPP/R1BQKBNR", "r1bqkbnr/ppp1pppp/2n5/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/ppp1pppp/2n2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/ppp1pppp/2n2n2/8/2pPP3/2N2N2/PP3PPP/R1BQKB1R", "r2qkb1r/ppp1pppp/2n2n2/8/2pPP1b1/2N2N2/PP3PPP/R1BQKB1R"], "strat": "Figurenspiel statt Bauernstruktur, Druck auf d4.", "w": "Zentrum mit e4 und d5 ausbauen.", "b": "…Lg4 und …e5 erhöhen den Druck auf d4."}, {"name": "Holländisch (Leningrader)", "first": "f5", "pct": 2, "desc": "Schwarz kontrolliert e4 vom Flügel.", "san": ["d4", "f5", "g3", "Nf6", "Bg2", "g6", "Nf3", "Bg7", "O-O", "O-O", "c4", "d6", "Nc3", "Qe8"], "uci": ["d2d4", "f7f5", "g2g3", "g8f6", "f1g2", "g7g6", "g1f3", "f8g7", "e1g1", "e8g8", "c2c4", "d7d6", "b1c3", "d8e8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/3P4/6P1/PPP1PP1P/RNBQKBNR", "rnbqkb1r/ppppp1pp/5n2/5p2/3P4/6P1/PPP1PP1P/RNBQKBNR", "rnbqkb1r/ppppp1pp/5n2/5p2/3P4/6P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppppp2p/5np1/5p2/3P4/6P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppppp2p/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1", "rnb1qrk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Schwarz kontrolliert e4 mit f5 und plant einen Königsangriff, schwächt aber den eigenen Königsflügel.", "w": "Den Hebel e4 vorbereiten, Schwächen auf e6 und g6 nutzen.", "b": "…De8 nach h5, dann …e5 vorbereiten."}, {"name": "Altindisch", "first": "d6", "pct": 3, "desc": "Langsamer Aufbau mit Sbd7 und e5.", "san": ["d4", "d6", "Nf3", "Nf6", "c4", "Nbd7", "Nc3", "e5", "e4", "Be7", "Be2", "O-O", "O-O", "c6"], "uci": ["d2d4", "d7d6", "g1f3", "g8f6", "c2c4", "b8d7", "b1c3", "e7e5", "e2e4", "f8e7", "f1e2", "e8g8", "e1g1", "c7c6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3P4/5N2/PPP1PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/3p1n2/8/3P4/5N2/PPP1PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/3p1n2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "r1bqkb1r/pppnpppp/3p1n2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "r1bqkb1r/pppnpppp/3p1n2/8/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "r1bqk2r/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "r1bqk2r/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "r1bq1rk1/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "r1bq1rk1/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/pp1nbppp/2pp1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Solider Aufbau mit …e5 ohne Fianchetto. Wenig Raum, aber fest.", "w": "Raumvorteil nutzen, Spiel am Damenflügel.", "b": "…c6, …Dc7, Läufer nach e7."}, {"name": "Modern gegen d4", "first": "g6", "pct": 2, "desc": "Fianchetto zuerst, Springer später.", "san": ["d4", "g6", "c4", "Bg7", "Nc3", "d6", "e4", "Nc6", "Be3", "e5", "d5", "Nce7"], "uci": ["d2d4", "g7g6", "c2c4", "f8g7", "b1c3", "d7d6", "e2e4", "b8c6", "c1e3", "e7e5", "d4d5", "c6e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "r1bqk1nr/ppp1ppbp/2np2p1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "r1bqk1nr/ppp1ppbp/2np2p1/8/2PPP3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp2pbp/2np2p1/4p3/2PPP3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp2pbp/2np2p1/3Pp3/2P1P3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp1npbp/3p2p1/3Pp3/2P1P3/2N1B3/PP3PPP/R2QKBNR"], "strat": "Wie Königsindisch, nur flexibler.", "w": "Großes Zentrum aufbauen.", "b": "Mit …e5 oder …c5 hebeln."}, {"name": "Französisch-Übergang", "first": "e6", "pct": 5, "desc": "1…e6 hält Französisch und Nimzo offen.", "san": ["d4", "e6", "e4", "d5", "Nc3", "Nf6", "Bg5", "Be7", "e5", "Nfd7"], "uci": ["d2d4", "e7e6", "e2e4", "d7d5", "b1c3", "g8f6", "c1g5", "f8e7", "e4e5", "f6d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p2B1/3PP3/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/3PP3/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3pP1B1/3P4/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/pppnbppp/4p3/3pP1B1/3P4/2N5/PPP2PPP/R2QKBNR"], "strat": "Über 1.d4 e6 2.e4 d5 entsteht Französisch.", "w": "Mit e5 Raum gewinnen, Angriff am Königsflügel.", "b": "…c5 und …f6 als Hebel gegen die Kette."}, {"name": "Altbenoni", "first": "c5", "pct": 1, "desc": "Sofortiges c5 gegen d4.", "san": ["d4", "c5", "d5", "e5", "e4", "d6", "Nc3", "Be7", "Nf3", "Bg4"], "uci": ["d2d4", "c7c5", "d4d5", "e7e5", "e2e4", "d7d6", "b1c3", "f8e7", "g1f3", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2pP4/8/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1p1ppp/8/2pPp3/8/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1p1ppp/8/2pPp3/4P3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp3ppp/3p4/2pPp3/4P3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp3ppp/3p4/2pPp3/4P3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp2bppp/3p4/2pPp3/4P3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp2bppp/3p4/2pPp3/4P3/2N2N2/PPP2PPP/R1BQKB1R", "rn1qk1nr/pp2bppp/3p4/2pPp3/4P1b1/2N2N2/PPP2PPP/R1BQKB1R"], "strat": "…c5 und …e5 sperren das Zentrum – geschlossenes Spiel.", "w": "Raumvorteil nutzen, f4 vorbereiten.", "b": "Hebel …f5, Springer nach d4/f4."}, {"name": "Englund-Gambit", "first": "e5", "pct": 0.3, "desc": "Riskantes Bauernopfer.", "san": ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Qd5", "f6", "exf6", "Nxf6"], "uci": ["d2d4", "e7e5", "d4e5", "b8c6", "g1f3", "d8e7", "d1d5", "f7f6", "e5f6", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4P3/8/8/PPP1PPPP/RNBQKBNR", "r1bqkbnr/pppp1ppp/2n5/4P3/8/8/PPP1PPPP/RNBQKBNR", "r1bqkbnr/pppp1ppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R", "r1b1kbnr/ppppqppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R", "r1b1kbnr/ppppqppp/2n5/3QP3/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kbnr/ppppq1pp/2n2p2/3QP3/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kbnr/ppppq1pp/2n2P2/3Q4/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kb1r/ppppq1pp/2n2n2/3Q4/8/5N2/PPP1PPPP/RNB1KB1R"], "strat": "Riskantes Gambit mit vielen Fallen.", "w": "Falle: Nicht 4.Lf4?, denn …Db4+ gewinnt b2. Ruhig mit Dd5 entwickeln.", "b": "Schnelles Figurenspiel, auf Fallen hoffen."}]}, {"key": "Nf3", "label": "1.Sf3", "name": "Réti-Eröffnung", "pct": 9, "desc": "Flexibel: Weiß legt sich noch nicht fest, oft Zugumstellung.", "lines": [{"name": "Königsindischer Angriff (Sym.)", "first": "Nf6", "pct": 45, "desc": "Beide fianchettieren – ein ruhiges Spiegelsystem.", "san": ["Nf3", "Nf6", "g3", "g6", "Bg2", "Bg7", "O-O", "O-O", "d3", "d6", "e4", "e5"], "uci": ["g1f3", "g8f6", "g2g3", "g7g6", "f1g2", "f8g7", "e1g1", "e8g8", "d2d3", "d7d6", "e2e4", "e7e5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkb1r/pppppppp/5n2/8/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/pppppp1p/5np1/8/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/pppppp1p/5np1/8/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqk2r/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqk2r/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbq1rk1/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbq1rk1/ppppppbp/5np1/8/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/3p1np1/8/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/3p1np1/8/4P3/3P1NP1/PPP2PBP/RNBQ1RK1", "rnbq1rk1/ppp2pbp/3p1np1/4p3/4P3/3P1NP1/PPP2PBP/RNBQ1RK1"], "strat": "Beide fianchettieren – ruhiges Manövrierspiel.", "w": "e4, Sbd2, später der Hebel f4.", "b": "Symmetrisch bleiben, …Sc6 und …Te8."}, {"name": "Réti-Hauptlinie", "first": "d5", "pct": 30, "desc": "c4 greift d5 von der Seite an.", "san": ["Nf3", "d5", "c4", "e6", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3"], "uci": ["g1f3", "d7d5", "c2c4", "e7e6", "g2g3", "g8f6", "f1g2", "f8e7", "e1g1", "e8g8", "b2b3", "c7c5", "c1b2", "b8c6", "e2e3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P2PNP1/PB1P1PBP/RN1Q1RK1"], "strat": "c4 greift d5 seitlich an, dazu das Damenfianchetto b3/Lb2.", "w": "Das Zentrum aus der Distanz unter Druck setzen.", "b": "Feste Kette d5/e6, dann …c5."}, {"name": "Königsindischer Angriff gg. d5", "first": "d5", "pct": 0, "desc": "Weiß baut Sbd2 und e4 auf.", "san": ["Nf3", "d5", "g3", "Nf6", "Bg2", "c6", "O-O", "Bg4", "d3", "Nbd7", "Nbd2", "e5", "e4"], "uci": ["g1f3", "d7d5", "g2g3", "g8f6", "f1g2", "c7c6", "e1g1", "c8g4", "d2d3", "b8d7", "b1d2", "e7e5", "e2e4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPPNPPBP/R1BQ1RK1", "r2qkb1r/pp1n1ppp/2p2n2/3pp3/6b1/3P1NP1/PPPNPPBP/R1BQ1RK1", "r2qkb1r/pp1n1ppp/2p2n2/3pp3/4P1b1/3P1NP1/PPPN1PBP/R1BQ1RK1"], "strat": "Weiß spielt Königsindisch mit vertauschten Farben und einem Tempo mehr.", "w": "e4, später e5 und Königsangriff.", "b": "Zentrum mit …e5, …Lg4 fesselt."}, {"name": "Symmetrisches Englisch", "first": "c5", "pct": 9, "desc": "Spiegelbildlicher Aufbau.", "san": ["Nf3", "c5", "c4", "Nc6", "Nc3", "g6", "g3", "Bg7", "Bg2", "Nf6", "O-O", "O-O", "d4", "cxd4", "Nxd4"], "uci": ["g1f3", "c7c5", "c2c4", "b8c6", "b1c3", "g7g6", "g2g3", "f8g7", "f1g2", "g8f6", "e1g1", "e8g8", "d2d4", "c5d4", "f3d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pp1ppppp/8/2p5/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pp1ppppp/8/2p5/2P5/5N2/PP1PPPPP/RNBQKB1R", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/5N2/PP1PPPPP/RNBQKB1R", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N2N2/PP1PPPPP/R1BQKB1R", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N2N2/PP1PPPPP/R1BQKB1R", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N2NP1/PP1PPP1P/R1BQKB1R", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPP1P/R1BQKB1R", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/8/2Pp4/2N2NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/8/2PN4/2N3P1/PP2PPBP/R1BQ1RK1"], "strat": "Spiegelbildlicher Aufbau, d4 öffnet das Spiel.", "w": "Mit d4 durchbrechen.", "b": "Symmetrie lange halten, später …d5."}, {"name": "Königsfianchetto", "first": "g6", "pct": 5, "desc": "Schwarz stellt den Läufer nach g7.", "san": ["Nf3", "g6", "e4", "Bg7", "d4", "d6", "Nc3", "Nf6", "Be2", "O-O", "O-O"], "uci": ["g1f3", "g7g6", "e2e4", "f8g7", "d2d4", "d7d6", "b1c3", "g8f6", "f1e2", "e8g8", "e1g1"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pppppp1p/6p1/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pppppp1p/6p1/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqk1nr/ppppppbp/6p1/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqk1nr/ppppppbp/6p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQK2R", "rnbq1rk1/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQK2R", "rnbq1rk1/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQ1RK1"], "strat": "Beide Läufer auf den langen Diagonalen – geht oft in Pirc, Modern oder Englisch über.", "w": "Zentrum besetzen, Raum nutzen.", "b": "Gegenhebel …c5 oder …e5 vorbereiten."}, {"name": "Holländisch-Aufbau", "first": "f5", "pct": 2, "desc": "Leningrader Aufbau gegen Sf3.", "san": ["Nf3", "f5", "g3", "Nf6", "Bg2", "g6", "O-O", "Bg7", "c4", "O-O", "Nc3", "d6", "d4"], "uci": ["g1f3", "f7f5", "g2g3", "g8f6", "f1g2", "g7g6", "e1g1", "f8g7", "c2c4", "e8g8", "b1c3", "d7d6", "d2d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppppp1pp/8/5p2/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppppp1pp/8/5p2/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/ppppp2p/5np1/5p2/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/ppppp2p/5np1/5p2/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbqk2r/ppppp1bp/5np1/5p2/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Leningrader Holländisch gegen einen flexiblen weißen Aufbau.", "w": "d4–d5 und c4 für Raum.", "b": "…De8 und …e5 vorbereiten."}]}, {"key": "c4", "label": "1.c4", "name": "Englische Eröffnung", "pct": 5, "desc": "Weiß kontrolliert d5 vom Flügel – positionell.", "lines": [{"name": "Englisch-Königsindisch", "first": "Nf6", "pct": 40, "desc": "Botwinnik-Aufbau: e4, Sge2, kleine Rochade.", "san": ["c4", "Nf6", "Nc3", "g6", "g3", "Bg7", "Bg2", "O-O", "e4", "d6", "Nge2", "e5", "O-O", "c6", "d3"], "uci": ["c2c4", "g8f6", "b1c3", "g7g6", "g2g3", "f8g7", "f1g2", "e8g8", "e2e4", "d7d6", "g1e2", "e7e5", "e1g1", "c7c6", "d2d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "rnbq1rk1/ppppppbp/5np1/8/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "rnbq1rk1/ppppppbp/5np1/8/2P1P3/2N3P1/PP1P1PBP/R1BQK1NR", "rnbq1rk1/ppp1ppbp/3p1np1/8/2P1P3/2N3P1/PP1P1PBP/R1BQK1NR", "rnbq1rk1/ppp1ppbp/3p1np1/8/2P1P3/2N3P1/PP1PNPBP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQ1RK1", "rnbq1rk1/pp3pbp/2pp1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQ1RK1", "rnbq1rk1/pp3pbp/2pp1np1/4p3/2P1P3/2NP2P1/PP2NPBP/R1BQ1RK1"], "strat": "Botwinnik-Aufbau: Weiß kontrolliert d5 und spielt am Damenflügel.", "w": "b4–b5 als Damenflügelangriff.", "b": "…f5 und Königsangriff wie im Königsindisch."}, {"name": "Umgekehrtes Sizilianisch", "first": "e5", "pct": 20, "desc": "Sizilianisch mit vertauschten Farben.", "san": ["c4", "e5", "Nc3", "Nf6", "g3", "d5", "cxd5", "Nxd5", "Bg2", "Nb6", "Nf3", "Nc6", "O-O", "Be7", "d3", "O-O"], "uci": ["c2c4", "e7e5", "b1c3", "g8f6", "g2g3", "d7d5", "c4d5", "f6d5", "f1g2", "d5b6", "g1f3", "b8c6", "e1g1", "f8e7", "d2d3", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pp3/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3Pp3/8/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3np3/8/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3np3/8/2N3P1/PP1PPPBP/R1BQK1NR", "rnbqkb1r/ppp2ppp/1n6/4p3/8/2N3P1/PP1PPPBP/R1BQK1NR", "rnbqkb1r/ppp2ppp/1n6/4p3/8/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqkb1r/ppp2ppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqkb1r/ppp2ppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bqk2r/ppp1bppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bqk2r/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1"], "strat": "Weiß spielt Sizilianisch (Drache) mit einem Tempo mehr.", "w": "Druck auf d5 und b7, Damenflügelvorstoß b4–b5.", "b": "Großes Zentrum mit e5, Angriff mit …f5."}, {"name": "Symmetrie-Variante", "first": "c5", "pct": 13, "desc": "Alles spiegelbildlich.", "san": ["c4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "Nf3", "Nf6", "O-O", "O-O", "d3", "d6", "a3", "a6", "Rb1", "Rb8"], "uci": ["c2c4", "c7c5", "b1c3", "b8c6", "g2g3", "g7g6", "f1g2", "f8g7", "g1f3", "g8f6", "e1g1", "e8g8", "d2d3", "d7d6", "a2a3", "a7a6", "a1b1", "a8b8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/2P5/2N5/PP1PPPPP/R1BQKBNR", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N5/PP1PPPPP/R1BQKBNR", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp2ppbp/2np1np1/2p5/2P5/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp2ppbp/2np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/R1BQ1RK1", "r1bq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/R1BQ1RK1", "r1bq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/1RBQ1RK1", "1rbq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/1RBQ1RK1"], "strat": "Spiegelbild – beide spielen am Damenflügel mit b4 bzw. …b5.", "w": "Tb1, a3, b4.", "b": "Das Gleiche mit …Tb8, …a6, …b5."}, {"name": "Agincourt", "first": "e6", "pct": 10, "desc": "Schwarz baut d5 mit e6 auf.", "san": ["c4", "e6", "Nf3", "d5", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3"], "uci": ["c2c4", "e7e6", "g1f3", "d7d5", "g2g3", "g8f6", "f1g2", "f8e7", "e1g1", "e8g8", "b2b3", "c7c5", "c1b2", "b8c6", "e2e3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P2PNP1/PB1P1PBP/RN1Q1RK1"], "strat": "Geht oft ins Damengambit oder Réti über.", "w": "Druck auf d5.", "b": "Solide Kette d5/e6."}, {"name": "Königsfianchetto", "first": "g6", "pct": 6, "desc": "Beide Läufer auf den langen Diagonalen.", "san": ["c4", "g6", "Nc3", "Bg7", "g3", "c5", "Bg2", "Nc6", "e3", "e6", "Nge2", "Nge7", "O-O", "O-O"], "uci": ["c2c4", "g7g6", "b1c3", "f8g7", "g2g3", "c7c5", "f1g2", "b8c6", "e2e3", "e7e6", "g1e2", "g8e7", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk1nr/pp1pppbp/6p1/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk1nr/pp1pppbp/6p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N1P1P1/PP1P1PBP/R1BQK1NR", "r1bqk1nr/pp1p1pbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1P1PBP/R1BQK1NR", "r1bqk1nr/pp1p1pbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQK2R", "r1bqk2r/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQK2R", "r1bqk2r/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQ1RK1", "r1bq1rk1/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQ1RK1"], "strat": "Beide Läufer auf den langen Diagonalen – geht oft in Pirc, Modern oder Englisch über.", "w": "Zentrum besetzen, Raum nutzen.", "b": "Gegenhebel …c5 oder …e5 vorbereiten."}, {"name": "Caro/Slawisch-Aufbau", "first": "c6", "pct": 5, "desc": "Solider Aufbau mit c6 und d5.", "san": ["c4", "c6", "Nf3", "d5", "e3", "Nf6", "Nc3", "e6", "b3", "Nbd7", "Bb2", "Bd6"], "uci": ["c2c4", "c7c6", "g1f3", "d7d5", "e2e3", "g8f6", "b1c3", "e7e6", "b2b3", "b8d7", "c1b2", "f8d6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/pp2pppp/2p5/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/pp2pppp/2p5/3p4/2P5/4PN2/PP1P1PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2P5/4PN2/PP1P1PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2P5/2N1PN2/PP1P1PPP/R1BQKB1R", "rnbqkb1r/pp3ppp/2p1pn2/3p4/2P5/2N1PN2/PP1P1PPP/R1BQKB1R", "rnbqkb1r/pp3ppp/2p1pn2/3p4/2P5/1PN1PN2/P2P1PPP/R1BQKB1R", "r1bqkb1r/pp1n1ppp/2p1pn2/3p4/2P5/1PN1PN2/P2P1PPP/R1BQKB1R", "r1bqkb1r/pp1n1ppp/2p1pn2/3p4/2P5/1PN1PN2/PB1P1PPP/R2QKB1R", "r1bqk2r/pp1n1ppp/2pbpn2/3p4/2P5/1PN1PN2/PB1P1PPP/R2QKB1R"], "strat": "Solider Aufbau mit c6 und d5.", "w": "Damenfianchetto b3/Lb2.", "b": "…dxc4 und …e5 zur Befreiung."}, {"name": "Holländisch-Aufbau", "first": "f5", "pct": 2, "desc": "f5 gegen Englisch.", "san": ["c4", "f5", "Nf3", "Nf6", "g3", "g6", "Bg2", "Bg7", "O-O", "O-O", "Nc3", "d6", "d4"], "uci": ["c2c4", "f7f5", "g1f3", "g8f6", "g2g3", "g7g6", "f1g2", "f8g7", "e1g1", "e8g8", "b1c3", "d7d6", "d2d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppppp2p/5np1/5p2/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppppp2p/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Leningrader Holländisch gegen einen flexiblen weißen Aufbau.", "w": "d4–d5 und c4 für Raum.", "b": "…De8 und …e5 vorbereiten."}]}, {"key": "g3", "label": "1.g3", "name": "Benkö / Königsfianchetto", "pct": 1, "desc": "Weiß fianchettiert sofort.", "lines": [{"name": "Hauptlinie mit d5", "first": "d5", "pct": 45, "desc": "Schwarz besetzt das Zentrum.", "san": ["g3", "d5", "Bg2", "Nf6", "Nf3", "c6", "O-O", "Bg4", "d3", "Nbd7"], "uci": ["g2g3", "d7d5", "f1g2", "g8f6", "g1f3", "c7c6", "e1g1", "c8g4", "d2d3", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1"], "strat": "Flexibler Aufbau, oft Königsindischer Angriff.", "w": "d3 und e4, Spiel aus der Distanz.", "b": "Zentrum besetzen und halten."}, {"name": "Mit e5", "first": "e5", "pct": 20, "desc": "Schwarz nimmt das Zentrum mit e5.", "san": ["g3", "e5", "Bg2", "d5", "d3", "Nf6", "Nf3", "Nc6", "O-O", "Be7"], "uci": ["g2g3", "e7e5", "f1g2", "d7d5", "d2d3", "g8f6", "g1f3", "b8c6", "e1g1", "f8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkbnr/ppp2ppp/8/3pp3/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkbnr/ppp2ppp/8/3pp3/8/3P2P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppp2ppp/5n2/3pp3/8/3P2P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppp2ppp/5n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQ1RK1"], "strat": "Schwarz besetzt das große Zentrum, Weiß greift es aus der Distanz an.", "w": "Druck auf e5 aufbauen.", "b": "Zentrum halten, aktiv entwickeln."}]}, {"key": "b3", "label": "1.b3", "name": "Nimzowitsch-Larsen", "pct": 0.5, "desc": "Damenfianchetto, Lb2 drückt auf e5.", "lines": [{"name": "Hauptlinie mit e5", "first": "e5", "pct": 45, "desc": "Schwarz besetzt e5 direkt.", "san": ["b3", "e5", "Bb2", "Nc6", "e3", "d5", "Bb5", "Bd6", "f4", "Qh4+", "g3", "Qe7"], "uci": ["b2b3", "e7e5", "c1b2", "b8c6", "e2e3", "d7d5", "f1b5", "f8d6", "f2f4", "d8h4", "g2g3", "h4e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/PBPPPPPP/RN1QKBNR", "r1bqkbnr/pppp1ppp/2n5/4p3/8/1P6/PBPPPPPP/RN1QKBNR", "r1bqkbnr/pppp1ppp/2n5/4p3/8/1P2P3/PBPP1PPP/RN1QKBNR", "r1bqkbnr/ppp2ppp/2n5/3pp3/8/1P2P3/PBPP1PPP/RN1QKBNR", "r1bqkbnr/ppp2ppp/2n5/1B1pp3/8/1P2P3/PBPP1PPP/RN1QK1NR", "r1bqk1nr/ppp2ppp/2nb4/1B1pp3/8/1P2P3/PBPP1PPP/RN1QK1NR", "r1bqk1nr/ppp2ppp/2nb4/1B1pp3/5P2/1P2P3/PBPP2PP/RN1QK1NR", "r1b1k1nr/ppp2ppp/2nb4/1B1pp3/5P1q/1P2P3/PBPP2PP/RN1QK1NR", "r1b1k1nr/ppp2ppp/2nb4/1B1pp3/5P1q/1P2P1P1/PBPP3P/RN1QK1NR", "r1b1k1nr/ppp1qppp/2nb4/1B1pp3/5P2/1P2P1P1/PBPP3P/RN1QK1NR"], "strat": "Der Läufer b2 greift e5 an.", "w": "Lb5 erhöht den Druck auf c6/e5, f4 ist ein Plan.", "b": "Taktik …Dh4+ beachten, Zentrum stützen."}, {"name": "Mit d5", "first": "d5", "pct": 25, "desc": "Klassischer Zentrumsaufbau.", "san": ["b3", "d5", "Bb2", "Nf6", "e3", "e6", "Nf3", "Be7", "c4", "O-O"], "uci": ["b2b3", "d7d5", "c1b2", "g8f6", "e2e3", "e7e6", "g1f3", "f8e7", "c2c4", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/1P6/PBPPPPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/1P6/PBPPPPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/1P2P3/PBPP1PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/8/1P2P3/PBPP1PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/8/1P2PN2/PBPP1PPP/RN1QKB1R", "rnbqk2r/ppp1bppp/4pn2/3p4/8/1P2PN2/PBPP1PPP/RN1QKB1R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/1P2PN2/PB1P1PPP/RN1QKB1R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P2PN2/PB1P1PPP/RN1QKB1R"], "strat": "Schwarz nimmt das Zentrum ein.", "w": "Mit e4 bzw. Druck auf das Zentrum antworten.", "b": "Raum mit …d4 oder …e5."}]}, {"key": "f4", "label": "1.f4", "name": "Bird-Eröffnung", "pct": 0.3, "desc": "Weiß kontrolliert e5 – Holländisch mit Weiß.", "lines": [{"name": "Hauptlinie mit d5", "first": "d5", "pct": 50, "desc": "Schwarz besetzt d5.", "san": ["f4", "d5", "Nf3", "Nf6", "e3", "g6", "Be2", "Bg7", "O-O", "O-O", "d3", "c5"], "uci": ["f2f4", "d7d5", "g1f3", "g8f6", "e2e3", "g7g6", "f1e2", "f8g7", "e1g1", "e8g8", "d2d3", "c7c5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/5P2/4PN2/PPPP2PP/RNBQKB1R", "rnbqkb1r/ppp1pp1p/5np1/3p4/5P2/4PN2/PPPP2PP/RNBQKB1R", "rnbqkb1r/ppp1pp1p/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQK2R", "rnbqk2r/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQK2R", "rnbqk2r/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/5np1/3p4/5P2/3PPN2/PPP1B1PP/RNBQ1RK1", "rnbq1rk1/pp2ppbp/5np1/2pp4/5P2/3PPN2/PPP1B1PP/RNBQ1RK1"], "strat": "Holländisch mit vertauschten Farben, Kontrolle über e5.", "w": "Se5 und Königsangriff.", "b": "…g6/Lg7 auf der langen Diagonale."}, {"name": "From-Gambit", "first": "e5", "pct": 15, "desc": "Schwarz opfert e5 für Angriff.", "san": ["f4", "e5", "fxe5", "d6", "exd6", "Bxd6", "Nf3", "g5"], "uci": ["f2f4", "e7e5", "f4e5", "d7d6", "e5d6", "f8d6", "g1f3", "g7g5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4P3/8/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp2ppp/3p4/4P3/8/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp2ppp/3P4/8/8/8/PPPPP1PP/RNBQKBNR", "rnbqk1nr/ppp2ppp/3b4/8/8/8/PPPPP1PP/RNBQKBNR", "rnbqk1nr/ppp2ppp/3b4/8/8/5N2/PPPPP1PP/RNBQKB1R", "rnbqk1nr/ppp2p1p/3b4/6p1/8/5N2/PPPPP1PP/RNBQKB1R"], "strat": "Schwarz opfert einen Bauern für Angriff auf h2/g3.", "w": "Falle: 4.Sc3?? Dh4+ 5.g3 Dxg3+ 6.hxg3 Lxg3 matt. Deshalb 4.Sf3!", "b": "Angriff mit …g5–g4."}]}, {"key": "Nc3", "label": "1.Sc3", "name": "Dunst / Van Geet", "pct": 0.1, "desc": "Springer zuerst, Zentrum später.", "lines": [{"name": "Mit d5", "first": "d5", "pct": 40, "desc": "Schwarz nimmt das Zentrum.", "san": ["Nc3", "d5", "e4", "d4", "Nce2", "e5", "Ng3", "Be6"], "uci": ["b1c3", "d7d5", "e2e4", "d5d4", "c3e2", "e7e5", "e2g3", "c8e6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/2N5/PPPPPPPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/2N5/PPPPPPPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/8/3pP3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPPNPPP/R1BQKBNR", "rnbqkbnr/ppp2ppp/8/4p3/3pP3/8/PPPPNPPP/R1BQKBNR", "rnbqkbnr/ppp2ppp/8/4p3/3pP3/6N1/PPPP1PPP/R1BQKBNR", "rn1qkbnr/ppp2ppp/4b3/4p3/3pP3/6N1/PPPP1PPP/R1BQKBNR"], "strat": "Der Springer kommt zuerst, e4 folgt.", "w": "e4 spielen, nach …d4 Springer umgruppieren.", "b": "Mit …d4 und …e5 Raum gewinnen."}]}, {"key": "b4", "label": "1.b4", "name": "Sokolski (Orang-Utan)", "pct": 0.1, "desc": "Flügelbauer und Damenfianchetto.", "lines": [{"name": "Mit e5", "first": "e5", "pct": 50, "desc": "Schwarz greift b4 über e5/Lb4 an.", "san": ["b4", "e5", "Bb2", "Bxb4", "Bxe5", "Nf6", "c4", "O-O", "Nf3"], "uci": ["b2b4", "e7e5", "c1b2", "f8b4", "b2e5", "g8f6", "c2c4", "e8g8", "g1f3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/1P6/8/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/1P6/8/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/1P6/8/PBPPPPPP/RN1QKBNR", "rnbqk1nr/pppp1ppp/8/4p3/1b6/8/PBPPPPPP/RN1QKBNR", "rnbqk1nr/pppp1ppp/8/4B3/1b6/8/P1PPPPPP/RN1QKBNR", "rnbqk2r/pppp1ppp/5n2/4B3/1b6/8/P1PPPPPP/RN1QKBNR", "rnbqk2r/pppp1ppp/5n2/4B3/1bP5/8/P2PPPPP/RN1QKBNR", "rnbq1rk1/pppp1ppp/5n2/4B3/1bP5/8/P2PPPPP/RN1QKBNR", "rnbq1rk1/pppp1ppp/5n2/4B3/1bP5/5N2/P2PPPPP/RN1QKB1R"], "strat": "Weiß bietet den b-Bauern als Köder an, der Läufer b2 drückt auf e5.", "w": "Nach …Lxb4 mit Lxe5 Bauer zurückholen, c4 und Sf3.", "b": "…Lxb4 nimmt den Bauern, schnell rochieren."}]}, {"key": "g4", "label": "1.g4", "name": "Grob-Angriff", "pct": 0.05, "desc": "Provokant und riskant.", "lines": [{"name": "Mit d5", "first": "d5", "pct": 50, "desc": "Schwarz greift mit Lxg4 an.", "san": ["g4", "d5", "Bg2", "c6", "h3", "e5", "d3", "Bd6", "Nc3", "Ne7"], "uci": ["g2g4", "d7d5", "f1g2", "c7c6", "h2h3", "e7e5", "d2d3", "f8d6", "b1c3", "g8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/6P1/8/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/6P1/8/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/6P1/8/PPPPPPBP/RNBQK1NR", "rnbqkbnr/pp2pppp/2p5/3p4/6P1/8/PPPPPPBP/RNBQK1NR", "rnbqkbnr/pp2pppp/2p5/3p4/6P1/7P/PPPPPPB1/RNBQK1NR", "rnbqkbnr/pp3ppp/2p5/3pp3/6P1/7P/PPPPPPB1/RNBQK1NR", "rnbqkbnr/pp3ppp/2p5/3pp3/6P1/3P3P/PPP1PPB1/RNBQK1NR", "rnbqk1nr/pp3ppp/2pb4/3pp3/6P1/3P3P/PPP1PPB1/RNBQK1NR", "rnbqk1nr/pp3ppp/2pb4/3pp3/6P1/2NP3P/PPP1PPB1/R1BQK1NR", "rnbqk2r/pp2nppp/2pb4/3pp3/6P1/2NP3P/PPP1PPB1/R1BQK1NR"], "strat": "g4 schwächt den weißen Königsflügel, Lg2 drückt auf d5 und b7.", "w": "Nicht zu viele Bauernzüge, der eigene König bleibt luftig.", "b": "Zentrum ausbauen (…c6, …e5), die Schwächen am weißen Königsflügel nutzen."}]}];
const $=id=>document.getElementById(id);
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},VS='︎';
const fmt=p=>(p<1?String(p).replace('.',','):Math.round(p))+' %';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){stErr(e)}}};
/* Persönliche Einstellungen der Nextcloud (früher das Zahnrad): beim Start übernehmen, Änderungen in der App zurückmelden */
const UIK={'ot-fx':'fx','ot-lang':'lang','ot-zen':'zen','ot-zsolve':'solve','ot-hjlock':'hjlock','ot-coach':'coach','ot-coach-on':'coachOn','ot-stgall':'stgall'};
try{const u=window.__NC&&window.__NC.ui;if(u&&typeof u=='object')for(const[lk,uk] of Object.entries(UIK))if(u[uk]!=null)localStorage.setItem(lk,String(u[uk]))}catch(e){stErr(e)}
if(window.__NC){const s0=ls.set;let tq={},tt=0;ls.set=(k,v)=>{s0(k,v);if(UIK[k]){tq[UIK[k]]=String(v);clearTimeout(tt);tt=setTimeout(()=>{const b=tq;tq={};fetch('api/ui',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).catch(()=>{})},800)}}}
/* ---------- Sprachen: alle Texte kommen aus der Tabelle l10n/texts.csv ---------- */
const L10N={"langs":["de","en","es","fr","pt","zh","ru","nl","it","pl","ja"],"names":{"de":"Deutsch","en":"English","es":"Español","fr":"Français","pt":"Português","zh":"中文","ru":"Русский","nl":"Nederlands","it":"Italiano","pl":"Polski","ja":"日本語"},"de":{"lang.name":"Deutsch","piece.letters":"K D T L S","tab.trainer":"Trainer","tab.today":"Heute","tab.train":"Trainieren","tab.profile":"Profil","tab.hero":"Reise","tab.learn":"Lernen","tab.practice":"Üben","tab.play":"Spielen","sub.openings":"Eröffnungen","sub.tactics":"Taktik","sub.endgames":"Endspiele","sub.mygames":"Deine Partien","sub.opponents":"Gegner","menu.solve":"Lösen-Modus","menu.solve.on":"Lösen-Modus einschalten","menu.solve.off":"Lösen-Modus ausschalten","menu.flip":"Brett drehen","menu.import":"Partien importieren","menu.export":"Partien exportieren","menu.log":"Protokoll & Transparenz","menu.expopt":"Eröffnung exportieren & Optionen","menu.coach":"Dein Trainer: {c}","menu.coach.off":"Dein Trainer: aus","menu.lang":"Sprache","coach.gustav.rv":"Na, dann schauen wir mal, was ich so erkennen kann.","coach.erna.rv":"Na Kind, lass uns mal schauen, wo du stehst.","coach.theo.rv":"Lass uns ehrlich draufschauen, wo du stehst.","coach.fridolin.rv":"Eine nüchterne Bestandsaufnahme, bitte sehr.","coach.irina.rv":"Analyse deiner Leistung.","tv.net.open":"Eröffnung","tv.net.mid":"Mittelspiel","tv.net.end":"Endspiel","tv.net.tac":"Taktik","tv.net.acc":"Genauigkeit","tv.net.res":"Ergebnisse","tv.open":"noch offen","tv.note":"Werte aus deinen letzten 30 ausgewerteten Partien. 50 % entspricht ungefähr einem Vereinsspieler um 1500 (Schätzung). Der Pfeil zeigt die Veränderung zu den 30 Partien davor. Grau oder „?“: noch zu wenig Daten.","tv.f.games":"Partien","tv.r.rapid":"Rapid","tv.r.blitz":"Blitz","tv.r.classical":"Klassisch","tv.r.puzzle":"Aufgaben","tv.r.ccpuzzle":"Taktik (best)","tv.r.last3m":"letzte 3 Monate","tv.loading":"{c} schaut sich deine Daten an …","tv.few.games":"Du hast {n} Partien hier, aber kaum ausgewertete. Gleich sie unten mit Lichess ab oder lass sie auswerten – dann sag ich dir genau, wo du stehst.","tv.few.none":"Ich kenne dich noch kaum. Importiere deine Partien und löse ein paar Taktik-Aufgaben – dann kann ich dir genau sagen, wo du stehst.","tv.btn.sync":"Mit Lichess abgleichen","tv.btn.now":"Partien jetzt auswerten","tv.btn.nowN":"{n} Partien jetzt auswerten","tv.btn.import":"Partien importieren","tv.btn.tac":"Taktik lösen","tv.best":"Am stärksten bist du bei {a} ({av}). Am meisten Luft nach oben hast du bei {b} ({bv}).","tv.trend.up":"In deinen letzten Partien machst du deutlich weniger Fehler als vorher – weiter so!","tv.trend.down":"Zuletzt haben sich wieder mehr Fehler eingeschlichen – lass uns daran arbeiten.","tv.tacweak":"Bei der Taktik hakt es vor allem bei {t} ({ok} von {n}).","tv.suggest":"Mein Vorschlag:","tv.rec.open":"Deine Eröffnungen üben","tv.rec.games":"Fehler-Puzzle aus deinen Partien","tv.rec.end":"Endspiele üben","tv.rec.spiel":"Eine Partie gegen einen Bot","tv.rec.theme":"{t}-Aufgaben üben","tv.rec.tac":"Taktik-Aufgaben lösen","tv.base":"Grundlage:","tv.count":"{a} von {b} Partien ausgewertet","tv.src.lichess":"{n} Lichess-Analyse","tv.src.server":"{n} Server","tv.src.browser":"{n} Browser","tv.src.app":"{n} in der App","tv.taccount":"{n} Taktik-Aufgaben in der App","tv.sync.cron":"Der Server wertet die restlichen {n} Partien selbstständig aus – etwa 25 alle 5 Minuten, auch wenn die Seite zu ist.","tv.sync.ajax":"Die restlichen {n} Partien wertet der Server aus, solange die Nextcloud geöffnet ist. Für echte Hintergrund-Auswertung in der Nextcloud-Verwaltung unter „Grundeinstellungen → Hintergrundaufgaben“ <b>Cron</b> wählen.","tv.sync.off":"Die Auswertung auf dem Server ist in der Verwaltung abgeschaltet – bis dahin rechnet dein Browser, nur solange die Seite offen und vorne ist.","tv.sync.nosf":"Auf dem Nextcloud-Server gibt es noch kein Stockfish (Verwaltung: <code>apt install stockfish</code> oder die Schachtrainer Engine) – bis dahin rechnet dein Browser, nur solange die Seite offen und vorne ist.","tv.sync.nocolor":"{n} Partien ohne erkannte Farbe – dein Name passt dort nicht zum eingetragenen Lichess-/Chess.com-Namen; diese bleiben außen vor.","tv.run.srv":"Server wertet aus: {a} von {b}","tv.run.web":"Browser wertet aus: {a} von {b} – lass die Seite offen und vorne.","tv.stop":"Stopp","tv.msg.srvint":"Server-Auswertung unterbrochen: {e}","tv.msg.srvstop":"Angehalten – der Server macht im Hintergrund trotzdem weiter.","tv.msg.srvdone":"Alle Partien sind ausgewertet.","tv.msg.webstop":"Angehalten – du kannst später weitermachen.","tv.msg.webdone":"Fertig ausgewertet.","tv.msg.fetch":"Hole deine Lichess-Analysen …","tv.msg.resync":"{a} analysierte Lichess-Partien gefunden, {b} davon neu übernommen.","tv.msg.resyncnew":"{n} Partien neu importiert.","tv.msg.resyncerr":"Abgleich nicht möglich: {e}","tv.l.rep":"Dein Repertoire","tv.l.white":"du Weiß","tv.l.black":"du Schwarz","tv.l.practised":"{n}× geübt","tv.l.clean":"fehlerfrei","tv.l.notyet":"noch nicht geübt","tv.l.ingames":"In deinen Partien","tv.l.gamestat":"{n} Partien · {p} % Punkte","tv.l.err10":"{e} Fehler je 10 Züge","tv.l.noop":"Noch keine importierten Partien mit Eröffnungsnamen.","tv.l.tachead":"Taktik-Wertung {r} · {n} Aufgaben","tv.l.solved":"{ok} von {n} ohne Hilfe gelöst","tv.l.notac":"Noch keine Taktik-Aufgaben gelöst – unter Lernen → Taktik geht es los.","tv.l.endhead":"Grundendspiele","tv.l.done":"geschafft","tv.l.donehelp":"geschafft – mit Hilfe","tv.l.notdone":"noch nicht geschafft","tv.l.anhead":"{n} analysierte Partien","tv.l.ph.o":"Eröffnung (Zug 1–10)","tv.l.blun10":"{b} Patzer je 10 Züge · {m} Züge","tv.l.pergame":"Pro Partie","tv.l.pergamemeta":"{b} Patzer · {m} Fehler · {i} Ungenauigkeiten · {x} verpasste Matts","tv.l.resmeta":"letzte {n} Partien: {p} % Punkte","tv.l.nogames":"Noch keine analysierten Partien. Unter Profil → Meine Partien holst du Partien von Lichess oder Chess.com und analysierst sie.","tv.l.nophase":"Für die Aufteilung nach Spielphasen fehlen noch Auswertungen – tippe oben auf „Partien jetzt auswerten“.","theme.fork":"Gabel","theme.pin":"Fesselung","theme.skewer":"Spieß","theme.discoveredAttack":"Abzugsangriff","theme.mateIn1":"Matt in 1","theme.mateIn2":"Matt in 2","theme.mateIn3":"Matt in 3","theme.backRankMate":"Grundreihenmatt","theme.sacrifice":"Opfer","theme.hangingPiece":"Hängende Figur","theme.trappedPiece":"Gefangene Figur","theme.deflection":"Ablenkung","theme.attraction":"Hinlenkung","theme.doubleCheck":"Doppelschach","theme.endgame":"Endspiel","theme.opening":"Eröffnung","theme.promotion":"Umwandlung","theme.defensiveMove":"Verteidigung","tv.mot.hang":"In deinen Partien hast du {n}× eine Figur ungedeckt stehen lassen.","tv.mot.mate":"Du hast {n}× ein eigenes Matt übersehen.","tv.mot.mated":"{n}× hast du eine Mattdrohung des Gegners übersehen.","tv.mot.other":"{n}× hast du einen taktischen Schlag des Gegners übersehen – oft eine Gabel oder Fesselung.","tv.mot.default":"Welche Motive dir genau fehlen, sehe ich erst nach ein paar ausgewerteten Partien. Bei deiner Taktik-Wertung ({r}) kosten ungedeckte Figuren die meisten Punkte – darum fangen wir dort an.","tv.mot.app":"In der App hast du bei {t} nur {ok} von {n} Aufgaben gelöst.","tv.net.safe":"Sicherheit","tv.kpi":"Deine letzten {n} Partien: Ø Genauigkeit {a} % · Bilanz {p} % Punkte","tv.l.window":"Deine letzten {n} Partien","tv.l.phase":"Fehler in dieser Phase","tv.l.rateline":"{b} Patzer · {m} Fehler · {i} Ungenauigkeiten je 10 Züge · {n} Züge","tv.l.before":"vorher {v}","tv.l.mot.hang":"Figur ungedeckt stehen lassen","tv.l.mot.mated":"Mattdrohung übersehen","tv.l.mot.mate":"Eigenes Matt übersehen","tv.l.mot.other":"Taktischen Schlag übersehen","tv.l.motmeta":"{n}× · {r} je 10 Züge","tv.l.nomot":"Die Fehlerarten erkennt erst die Auswertung auf dem Server – sie läuft im Hintergrund.","tv.l.safetip":"Vor jedem Zug kurz prüfen: Was greift der Gegner an, was steht ungedeckt?","tv.l.puzrate":"Aufgaben-Wertung","tv.l.puzmeta":"{src}: {r} ({n} Aufgaben)","tv.l.themes":"Themen in der App","tv.rec.safe":"Sicherheit trainieren","own.title":"Deine Fehler","own.panel":"{n} Stellungen aus deinen Partien: {t}","own.exit":"Zurück zu allen Aufgaben","own.find":"{c} am Zug – was ist hier der beste Zug?","own.white":"Weiß","own.black":"Schwarz","own.ok":"Richtig!","own.alt":"Auch gut – Stockfish ist einverstanden.","own.show":"Der bessere Zug wäre {best} gewesen.","own.then":"In der Partie gegen {opp} hattest du {mine} gespielt.","own.wrong":"{m} ist es nicht. Nochmal oder Tipp?","own.check":"Ich prüfe deinen Zug …","own.done":"Geschafft – alle {n} Stellungen dieser Fehlerart durchgearbeitet.","own.none":"Für diese Fehlerart gibt es noch keine gespeicherten Stellungen – die Server-Auswertung ergänzt sie im Hintergrund.","own.practise":"Üben","tac.st.start":"Ausgangsstellung – {c} ist am Zug.","tac.st.opp":"{m}","tac.st.me":"Du: {m}","tac.st.sol":"Du: {m}","tac.st.check":"Schach!","tac.st.mate":"Schachmatt!","tac.st.cap":"Mit Schlagen.","tac.st.game":"In deiner Partie kam stattdessen {m}.","tac.st.pos":"Schritt {i} von {n}","tac.st.first":"Zum Anfang","tac.st.prev":"Zug zurück","tac.st.next":"Nächster Zug","tac.st.play":"▶ Abspielen","tac.st.pause":"⏸ Pause","fair.live":"Fair Play: Der Trainer hilft beim Üben und Nachbereiten – nicht während laufender Online-Partien. Engine-Hilfe im Live-Spiel verstößt gegen die Regeln von Lichess und Chess.com.","tac.rate":"Taktik-Wertung","tac.solved":"{n} von {m} ohne Hilfe gelöst","mt.tab":"Freunde","mt.server":"Partien gegen andere Nextcloud-Benutzer gibt es auf deinem Server.","mt.new":"Neue Partie","mt.search":"Name suchen …","mt.nobody":"Niemand gefunden.","mt.c.w":"Ich spiele Weiß","mt.c.b":"Ich spiele Schwarz","mt.c.r":"Zufall","mt.start":"{n} herausfordern","mt.startx":"Herausfordern","mt.none":"Noch keine Partien. Fordere jemanden aus deiner Nextcloud heraus.","mt.fair":"Fernschach: Während der Partie gibt es keine Trainer-Hilfe. Den Link kannst du in Talk einfügen – dort erscheint die Partie als Karte.","mt.yourturn":"Du bist am Zug","mt.theirturn":"{n} ist am Zug","mt.wait":"Warte auf den Zug von {n} … Du bekommst eine Benachrichtigung.","mt.last":"Gegner zog {m}","mt.won":"Gewonnen","mt.lost":"Verloren","mt.draw":"Remis","mt.reason.mate":"Schachmatt","mt.reason.stalemate":"Patt","mt.reason.resign":"Aufgabe","mt.reason.draw":"Remis","mt.resign":"Aufgeben","mt.resign.q":"Wirklich aufgeben?","mt.copy":"Link kopieren","mt.copied":"Link kopiert. Füge ihn in Talk ein – die Partie erscheint dort als Karte mit Brett.","mt.copyx":"Link: {u}","mt.created":"Partie angelegt – dein Gegner bekommt eine Benachrichtigung. Mit „Link kopieren“ teilst du sie in Talk.","mt.sending":"Zug wird gesendet …","mt.vs":"gegen {n}","mt.youw":"du Weiß","mt.youb":"du Schwarz","mt.n.challenge":"{n} fordert dich zu einer Partie Schach heraus","mt.n.move":"{n} hat gezogen – du bist am Zug","mt.n.end":"Die Partie mit {n} ist beendet","pz.n.new":"{n} schickt dir ein Schachrätsel – löse die Stellung!","pz.n.solved":"{n} hat dein Schachrätsel gelöst ✓","pz.n.failed":"{n} hat sich an deinem Schachrätsel die Zähne ausgebissen","mt.card.title":"Schach: {w} – {b}","mt.card.private":"Fernschach-Partie – nur für die beiden Spieler sichtbar","mt.card.you":"Du bist am Zug","mt.card.them":"{n} ist am Zug","mt.card.move":"Zug {n}","mt.card.over":"Partie beendet: {r}","menu.sync":"Analysen aktualisieren","sync.hint":"Woraus der Trainer deine Werte berechnet und wie weit die Auswertung deiner Partien ist.","menu.zen":"Zen-Knopf am Brett zeigen","menu.hjlock":"Gegner & Trainer über die Reise freischalten","zen.more":"··· Tipp & mehr","zen.less":"Weniger anzeigen","zen.exit":"Nochmal tippen zum Beenden","srs.new":"neu","srs.due":"heute fällig","srs.in":"wieder in {n} Tagen","srs.today":"heute {n} zur Wiederholung fällig","srs.none":"heute nichts fällig","srs.tom":"morgen wieder","var.lbl":"Eigene Variante ({n})","var.title":"Eigene Variante","var.calc":"Stockfish rechnet …","var.eval":"Bewertung aus deiner Sicht: {v}","var.best":"bester Zug: {m}","var.undo":"Zug zurück","var.back":"Zurück zur Partie","prog.head":"Dein Verlauf","prog.acc":"Genauigkeit pro Woche","prog.tac":"Taktik-Wertung","prog.none":"Der Verlauf erscheint, sobald Partien aus mindestens zwei Wochen ausgewertet sind oder du an zwei Tagen Taktik gelöst hast.","ng.title":"Neue Partie","ng.color":"Deine Farbe","ng.time":"Bedenkzeit","ng.go":"Los geht’s","ng.vs":"Neue Partie gegen {n}","ng.corr":"Fernschach läuft ohne Uhr – jeder zieht, wann er Zeit hat.","prog.recall":"Ohne Hilfe · bis zu 10 letzte Versuche","game.retry":"Erneut speichern","game.unsaved":"Noch nicht gespeicherte Partien: {n}.","game.noConfirmation":"Der Server hat die Speicherung nicht bestätigt.","tour.title":"Turnier","tour.subtitle":"Vor Ort spielen und per QR-Code beitreten","journey.map":"Karte","journey.classic":"Klassische Ansicht","skill.title":"Lernwappen","skill.bronze":"Bronze","skill.silver":"Silber","skill.gold":"Gold","skill.next":"Noch {n} bis {tier}","skill.ph":"Partien ohne Patzer in dieser Phase","skill.midClean":"Mittelspiele ohne Patzer oder Fehler","skill.recall":"Abschnitte fehlerfrei aus dem Gedächtnis","skill.drill":"Endstellungen ohne Hilfe gelöst","skill.themes":"Verschiedene Taktikmotive gelöst","skill.own":"Eigene Fehler nachgespielt und gelöst","skill.hang":"Partien ohne hängende Figur","skill.mated":"Partien ohne übersehene Mattdrohung","skill.window":"Letzte 30 Analysen · ab {n} eigenen Zügen","skill.best":"Dein höchstes Wappen bleibt erhalten.","skill.score":"Phasenwertung","skill.moves":"Züge ohne Patzer, Fehler oder Ungenauigkeit","skill.moveCount":"{n} von {total} eigenen Zügen","journey.chapters":"Kapitel","journey.diary":"Reisetagebuch","journey.side":"Nebenabenteuer","journey.resume":"Abenteuer fortsetzen","journey.tasks":"{n} von {total} Aufgaben erledigt","journey.people":"Begegnungen","journey.won":"Besiegt","journey.empty":"Hier kannst du deine erste Szene nachlesen, sobald du sie abgeschlossen hast.","journey.motion":"Karte auf diesem Gerät animieren","journey.hint":"Wechsle zwischen Karte, Kapiteln und deinem Reisetagebuch.","journey.learned":"Das hast du gelernt","header.tools":"Hier öffnest du die Einstellungen. Am Brett findest du an derselben Stelle den Zen-Modus. Tippe noch einmal, um ihn zu verlassen.","today.duration":"ca. {m} Min.","today.extra":"Freiwillige Aufgaben","train.active":"Aktiv an {n} von 365 Tagen","train.prompt":"Löse eine Aufgabe oder spiele eine Partie gegen einen Bot.","train.done":"Heute trainiert. Morgen geht’s weiter!","train.title":"Dein Training","train.plan":"Dein Tagesplan","train.progress":"{n} von {m} Aufgaben erledigt","train.free":"Frei trainieren","train.continue":"Training fortsetzen","train.back":"Zurück zum Training","train.next":"Nächste Übung","train.challenges":"Herausforderungen","train.g.basics":"Grundlagen","train.g.apply":"Anwendung","train.g.prep":"Vorbereitung","train.repeat":"Wiederholen","reason.study.yday":"Gestern hast du die Lernprobe mit Weiß abgeschlossen. Heute probierst du dieselbe Idee mit Schwarz.","reason.study.today":"Vorhin hast du die Lernprobe mit Weiß abgeschlossen. Jetzt probierst du dieselbe Idee mit Schwarz.","reason.study.date":"Am {d} hast du die Lernprobe mit Weiß abgeschlossen. Heute probierst du dieselbe Idee mit Schwarz.","reason.open.yday":"Gestern hast du {line} geübt. Heute kommt der nächste Schritt.","reason.open.today":"Heute hast du {line} schon geübt. Jetzt kommt der nächste Schritt.","reason.open.date":"Zuletzt hast du {line} am {d} geübt. Heute kommt der nächste Schritt.","reason.end.help":"Beim letzten Mal hat diese Endstellung nur mit Hilfe geklappt. Heute versuchst du es allein.","reason.end.new":"Diese Endstellung hast du noch nicht gelöst.","reason.resume.yday":"Deine Partie gegen {n} wartet seit gestern.","reason.resume.today":"Deine Partie von heute gegen {n} wartet auf dich.","reason.resume.date":"Deine Partie gegen {n} wartet seit {d}.","sp.rec":"Deine Partien gegen {n}: {w} gewonnen · {d} remis · {l} verloren","sp.cmp.up":"{n} spielt stärker als deine Wertung ({r} Elo). Nimm dir Zeit für jeden Zug.","sp.cmp.down":"{n} spielt schwächer als deine Wertung ({r} Elo). Gut, um Neues auszuprobieren.","sp.cmp.even":"{n} spielt etwa auf deiner Wertung ({r} Elo).","train.record":"Längste Serie","train.units":"Übungen","train.rest":"Keine Aktivität gespeichert","train.tour":"Hier findest du deinen Tagesplan und wählst eigene Übungen aus.","train.repertoire":"Dein Repertoire","train.prepare":"Spielstil untersuchen","train.patterns":"Motive erkennen","train.preview":"Tagesplan ansehen","profile.skills":"Spielstärke und Repertoire","profile.coach":"Persönlicher Trainer","profile.collect":"Wochenmissionen und Saison","train.guide":"Heute mit {name}","invite.lotte":"Schnell, bevor mein Kakao kalt wird!","invite.ben":"Bei meiner Ehre, der erste Angriff gehört mir!","invite.mira":"Ich kann warten. Und du?","invite.kai":"Hörst du den Donner? Ich bin dran, bevor er verklingt.","invite.vera":"Ein kleiner Schritt reicht mir fürs Erste.","invite.turm":"Hier oben hört man jeden Zug.","invite.frost":"Das Eis trägt. Traust du dich?","focus.see":"{line} – ich zeige die ersten {n} Züge mit {side}.","focus.guide":"{line} – wir üben die ersten {n} Züge mit {side} gemeinsam.","focus.recall":"{line} – heute zählen die ersten {n} Züge mit {side} aus dem Gedächtnis.","focus.tactic":"{theme} – schon {done} von {total} gelöst. Genau da machen wir weiter.","guide.gustav":"Stell dir das Brett vor. Wo landet die Figur nach dem Zug?","guide.erna":"Nur einen Zug auf einmal, Kind. Welche Felder deckst du jetzt?","guide.theo":"Mein Bleistift bleibt liegen. Was droht dein Gegner nach deinem Zug?","guide.fridolin":"Eine kleine Prüfung. Können Sie den Zweck jedes Zuges erklären?","guide.irina":"Prüfe die stärkste Antwort. Dann zieh.","guide.hanging":"Welche Figur kannst du schlagen, ohne gleich Material zurückzugeben?","lesson.retry":"Zug {n}: Zur Variante gehört {move}. Was ändert sich dadurch?","lesson.repeat":"Zug {n} war mehrmals knifflig. Merke dir das Ziel von {move}.","lesson.hint":"Mit Tipp geschafft. Probiere den Abschnitt jetzt ohne Hilfe.","lesson.improved":"Diesmal ohne Fehler und ohne Tipp. Der ganze Abschnitt sitzt.","own.unavailable":"Die Stellungen konnten nicht geladen werden.","own.empty":"Noch keine Stellung zu diesem Thema. Öffne eine Partie und lass sie analysieren.","profile.development":"Deine Entwicklung","profile.activeWeek":"Trainiert an {n} von 7 Tagen","profile.firstTrend":"Löse an zwei Tagen Taktikaufgaben, um deine Wertung zu vergleichen.","profile.firstGames":"Spiele zwei gewertete Partien im Schachtrainer, um deine Elo zu vergleichen.","review.title":"Deine Partie im Überblick","review.count":"Wichtige Momente: {n} · Übungsstellungen: {m}","review.focus":"Zug {n} noch einmal selbst spielen? Die Lösung bleibt verdeckt.","review.mate":"Im {n}. Zug war ein Matt möglich. Findest du den Weg?","review.book":"Wie geht die Eröffnung im {n}. Zug weiter? Finde den Theoriezug.","review.clear":"Keine passende Übungsstellung. Du kannst die Partie Zug für Zug nachspielen.","review.clean":"Alle Übungsstellungen auf Anhieb gelöst.","review.practice":"Stellungen üben","review.moments":"Momente ansehen","review.replay":"Nachspielen","review.try":"Selbst versuchen","review.index":"Moment {n} von {m}","focus.practice":"{theme} – zuletzt hast du {n} von {m} Aufgaben auf Anhieb gelöst. Üben wir weiter!","focus.game.hang":"In {n} von {m} analysierten Partien konnte dein Gegner nach einem Fehler von dir eine Figur oder einen Bauern schlagen. Übe „{theme}“.","focus.game.mate":"In {n} von {m} analysierten Partien hast du eine Mattchance verpasst. Übe „{theme}“.","focus.game.mated":"In {n} von {m} analysierten Partien konnte dich dein Gegner mattsetzen. Übe „{theme}“.","lesson.gustav":"Stell dir den Zug vor. Was verändert sich danach?","lesson.erna":"Ganz in Ruhe, Kind. Was greift die andere Seite an?","lesson.theo":"Prüfe zuerst Schachgebote und Schlagzüge.","lesson.fridolin":"Welche Züge kommen hier überhaupt in Frage?","lesson.irina":"Rechne voraus. Was ist die stärkste Antwort?","lesson.file":"Stell dir die {file}-Linie vor. Dort endet mein Zug.","lesson.check":"Mein Zug gibt Schach. Wie kann der König reagieren?","lesson.take":"Ich würde schlagen. Was ist danach noch gedeckt?","lesson.quiet":"Mein Zug schlägt nichts und gibt kein Schach. Was verändert er?","lesson.options":"Die gesuchte Figur hat genau {n} Zugmöglichkeiten. Welche wählen Sie?","lesson.answers":"Nach meinem Zug bleiben genau {n} legale Antworten. Zähl nach.","lesson.fridolin.check":"Sie stehen im Schach. Wie entkommen Sie?","lesson.options1":"Die gesuchte Figur hat nur eine Zugmöglichkeit. Welche Figur ist es?","lesson.answers1":"Nach meinem Zug bleibt genau eine legale Antwort. Welche?","lesson.answers0":"Nach meinem Zug bleibt keine legale Antwort mehr.","lesson.piece":"Figur zeigen","lesson.square":"Die Figur auf {sq} ist dran.","dev.hang":"In {n} von {m} analysierten Partien konnte dein Gegner nach einem Fehler von dir eine Figur oder einen Bauern schlagen.","dev.mate":"In {n} von {m} analysierten Partien hast du eine Mattchance verpasst.","dev.mated":"In {n} von {m} analysierten Partien konnte dich dein Gegner mattsetzen.","board.mateOne":"Finde das Matt in einem Zug.","home.chapters":"Zu den Kapiteln","home.mateOne":"Heute üben wir Matt in einem Zug. Prüfe zuerst die Schachgebote.","dev.games":"{n} Partien","dev.weeks":"{n} Partien in {w} Wochen","dev.days":"{n} Wertungstage","dev.fromGames":"Aus deinen Partien","dev.planned":"Heute im Plan · {theme}","dev.minimum":"Analysierte Partien in den letzten 28 Tagen · {n}/3","learn.promoted":"Bauer umgewandelt. Ziel erreicht.","learn.held":"{n} Züge gehalten. Ziel erreicht.","learn.title":"Schlagen oder warten?","learn.unrated":"Ohne Wertung · Probiere es am Brett.","learn.ask":"Kann dein Turm sicher schlagen?","learn.pass":"Nicht schlagen","learn.take":"Die Figur ist ungedeckt. Niemand kann zurückschlagen.","learn.hold":"Der Bauer würde deinen Turm schlagen. Lass die Figur stehen.","learn.mate":"Setz mit der gedeckten Dame in einem Zug matt.","learn.save":"Zieh den Turm aus dem Angriff des Bauern.","learn.promote":"Bring den Bauern zur Umwandlung.","learn.defend":"Wehre die Mattdrohung ab.","learn.examples":"Beispiele üben","learn.test":"Lernprobe ohne Hilfe","learn.duel":"Oder im Duell","learn.clean":"Ohne Hilfe","learn.later":"An einem anderen Tag bestätigt","learn.game":"Dein Damenmatt nachspielen","learn.retry":"Taktik erneut lösen","learn.decide.n":"Entscheide, ob dein Turm den Springer sicher schlagen kann.","learn.decide.b":"Entscheide, ob dein Turm den Läufer sicher schlagen kann.","learn.wrong":"Das ist noch nicht die Lösung. Versuch es noch einmal oder hol dir einen Tipp.","learn.showsol":"Lösung zeigen","learn.shown":"Lösung angesehen.","learn.tip.flight.b":"Welche Fluchtfelder hat der schwarze König?","learn.tip.flight.w":"Welche Fluchtfelder hat der weiße König?","learn.tip.cover.k":"Welche Felder deckt dein König auf {sq}?","learn.tip.cover.b":"Welche Felder deckt dein Läufer auf {sq}?","learn.tip.cover":"Welche Figur schützt das Feld {sq}?","learn.tip.try.q":"Versuche es mit der Dame auf {sq}.","learn.tip.try.r":"Versuche es mit dem Turm auf {sq}.","learn.tip.try.p":"Versuche es mit dem Bauern auf {sq}.","learn.tip.try":"Versuche es mit der Figur auf {sq}.","learn.tip.attacker":"Welche gegnerische Figur greift deine Figur auf {sq} an?","learn.tip.reach":"Welche Felder greift die Figur auf {sq} an?","learn.tip.promo":"Welches Feld braucht dein Bauer noch zur Umwandlung?","learn.tip.king":"Erreicht der gegnerische König das Feld {sq} rechtzeitig?","learn.tip.threat":"Was droht die Figur auf {sq}?","learn.tip.between":"Welches Feld liegt zwischen {a} und {b}?","learn.sol.mate.k.b":"Dame {to} setzt matt. Dein König schützt die Dame. Der schwarze König hat kein Fluchtfeld.","learn.sol.mate.k.w":"Dame {to} setzt matt. Dein König schützt die Dame. Der weiße König hat kein Fluchtfeld.","learn.sol.mate.b.b":"Dame {to} setzt matt. Dein Läufer schützt die Dame. Der schwarze König hat kein Fluchtfeld.","learn.sol.mate.b.w":"Dame {to} setzt matt. Dein Läufer schützt die Dame. Der weiße König hat kein Fluchtfeld.","learn.sol.mate":"{m} setzt matt. Der gegnerische König hat kein Fluchtfeld.","learn.sol.save":"{m}: Dort kann dich die Figur auf {sq} nicht schlagen.","learn.sol.promote":"{m}: Der Bauer wird zur Dame. Der gegnerische König ist zu weit weg.","learn.sol.defend":"{m} sperrt den Weg nach {sq}.","learn.sol.next":"So geht es weiter: {m}.","learn.extra":"Zusatzaufgabe","learn.extra.go":"Zusatzaufgabe üben","learn.extra.b":"Möchtest du die Idee mit Schwarz ausprobieren?","learn.extra.w":"Möchtest du die Idee mit Weiß ausprobieren?","think.q1":"Was hat der letzte Zug verändert?","think.q2":"Was droht dir?","think.q3":"Welche Figuren sind ungedeckt?","think.q4":"Welche Schachgebote, Schlagzüge und Drohungen kommen infrage?","think.q5":"Was kann dein Gegner danach tun?","think.gustav":"Was ist jetzt anders als vor dem Zug?","think.erna.r":"Wer könnte deinen Turm danach schlagen?","think.erna.q":"Wer könnte deine Dame danach schlagen?","think.erna":"Wer könnte deine Figur danach schlagen?","think.theo2":"Welche zwei Züge würdest du prüfen?","think.theo":"Welche Züge würdest du prüfen?","think.fridolin":"Welche Antwort könnte Ihren Plan widerlegen?","think.irina.x":"Welche Stellung möchtest du nach dem Tausch erreichen?","think.irina":"Welche Stellung möchtest du nach deinem Zug erreichen?","think.show":"Denkfrage zeigen","err.free":"Die Figur auf {t} ist ungedeckt. Niemand kann zurückschlagen.","err.follow":"Folge zeigen","err.back":"Zur Ausgangsstellung","err.altmate":"Auch das ist matt – gut gefunden.","err.rep":"Dieser Zug verlässt die geübte Variante ({v}). Versuch es nochmal.","learn.compare.f7":"Vergleichsstellung: Schwarz hat die Drohung nicht abgewehrt, sondern den Springer nach f6 gezogen. Der Bauer steht noch auf g7. Wie nutzt du das?","learn.compare.back":"Vergleichsstellung: Schwarz hat seinem König kein Fluchtfeld geschaffen. Wie nutzt du das?","learn.mate.any":"Setz in einem Zug matt.","learn.tip.luft":"Welches Feld fehlt dem König zur Flucht?","learn.tip.block":"Welche Fluchtfelder versperren dem König seine eigenen Figuren?","learn.sol.luft":"{m} gibt dem König ein Fluchtfeld.","err.cover.p":"Der Bauer auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.p":"Der Bauer auf {d} greift {t} an. Was passiert nach deinem Zug?","err.cover.n":"Der Springer auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.n":"Der Springer auf {d} greift {t} an. Was passiert nach deinem Zug?","err.cover.b":"Der Läufer auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.b":"Der Läufer auf {d} greift {t} an. Was passiert nach deinem Zug?","err.cover.r":"Der Turm auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.r":"Der Turm auf {d} greift {t} an. Was passiert nach deinem Zug?","err.cover.q":"Die Dame auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.q":"Die Dame auf {d} greift {t} an. Was passiert nach deinem Zug?","err.cover.k":"Der König auf {d} deckt {t}. Was passiert nach deinem Schlag?","err.att.k":"Der König auf {d} greift {t} an. Was passiert nach deinem Zug?","profile.goalHint":"Jeden Tag {g} Übungen abschließen: Aufgaben, Lernproben, Partien, Eröffnungen oder Endspiele. Jede abgeschlossene Übung zählt einmal. Der Tagesplan zeigt die Vorschläge deines Mentors. Wer einen Tag auslässt, beginnt die Serie von vorn.","think.q6":"Kannst du jetzt mattsetzen?","think.q7":"Wo droht Matt im nächsten Zug?","skill.knight":"Springer schlagen","skill.bishop":"Läufer schlagen","skill.take":"Ungedeckte Figuren","skill.hold":"Gegenschläge erkennen","skill.mate":"Matt in einem Zug","skill.practice":"Geübt","skill.transfer":"In neuer Stellung bestätigt","skill.used":"In der Partie angewendet","skill.round":"Zieh in jeder Aufgabe selbst, damit die Runde zählt.","skill.retry":"Erneut versuchen","exam.title":"Trainerprüfung","exam.practice":"Übungsrunde","exam.rule":"Löse alle Aufgaben ohne Fehler und Tipps, um zu bestehen.","exam.again":"Übe weiter. Für die Prüfung brauchst du einen neuen Versuch.","why.reply":"Wer könnte auf {t} zurückschlagen?","why.pawn":"Von wo könnte ein gegnerischer Bauer {t} angreifen?","why.attack":"Wer könnte deine Figur auf {t} schlagen?","why.safe":"{m} · Hier kann der Gegner deinen Turm nicht schlagen.","why.defend":"{m} · Dein Gegner kann jetzt nicht mehr in einem Zug mattsetzen.","why.count":"Zähl nach: Was gibst du her, und was bekommst du?","why.trade":"Die Figur auf {d} schlägt zurück. Trotzdem bekommst du mehr, als du hergibst.","why.mate":"Nach deinem Schlag setzt dein Gegner mit {m} matt.","learn.trade":"Der Gegner schlägt zurück, aber du gewinnst mehr, als du hergibst.","learn.taboo":"Der Schlag hätte deine Grundreihe geöffnet. Die Figur war tabu.","learn.ask.trade":"Lohnt sich der Schlag?","learn.decide.q":"Entscheide, ob dein Turm die Dame schlagen sollte.","skill.queen":"Dame schlagen","open.title":"Du bist am Zug","open.ask":"Du bist am Zug. Was würdest du spielen?","open.tile":"Gemischte Aufgaben","open.sub":"Ohne Thema vorab","open.help":"Hilfe","open.reply":"Gegenantwort zeigen","open.good.mate":"{m} setzt matt.","open.good.defend":"{m} verhindert das Matt, und du verlierst nichts.","open.good.save":"{m} bringt deine Figur in Sicherheit.","open.good.win":"{m} gewinnt Material.","open.good.exchange":"{m} ist ein Tausch, bei dem du nichts verlierst.","open.good.develop":"{m} bringt eine Figur ins Spiel.","open.good.castle":"{m} bringt deinen König in Sicherheit.","open.bad.mate":"Danach setzt dein Gegner mit {m} matt.","open.bad.loss":"Danach verlierst du Material: {m}.","open.bad.miss":"Hier gab es ein Matt in einem Zug.","open.unclear":"Dazu gibt es hier keine sichere Bewertung. Das ist kein Fehler – probier eine andere Idee oder hol dir Hilfe.","help.gustav":"Was hat {m} verändert?","help.erna":"Schau zu: {m}. Jetzt spiel du den Zug.","help.theo":"Vergleiche {a} und {b}. Was antwortet dein Gegner jeweils?","help.fridolin":"Was antwortet Ihr Gegner, wenn Sie {a} spielen?","help.irina":"Beurteile die Stellung selbst: Material, beide Könige, Drohungen. Welcher Zug passt dazu?"}};
/* iPhone-Safari: die Adressleiste schwebt unten über der Seite – dort Platz lassen (nicht als Web-App vom Home-Bildschirm) */
try{if(/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('iosbar')}catch(e){stErr(e)}
const LANG=(()=>{const u=ls.get('ot-lang','');if(u&&L10N.langs.includes(u))return u;const n=String((window.__NC&&window.__NC.lang)||navigator.language||'de').slice(0,2).toLowerCase();return L10N.langs.includes(n)?n:'en'})();
let L10O={};try{L10O=JSON.parse(ls.get('ot-l10o','{}'))||{}}catch(e){stErr(e)}
/* Texte der eigenen Sprache: eine Datei lang-<lang>.js (Texte + Wörterbuch), Deutsch steckt im Programm.
   In der Nextcloud lädt die Seite die Datei schon parallel zum Programm (window.ST_LANGD), sonst holt sie sie hier. */
const L10D=(()=>{if(LANG=='de')return{t:{},ui:null};const w=window.ST_LANGD;if(w&&w.lang==LANG)return w;try{const b=(window.__NC&&window.__NC.sf)?window.__NC.sf.replace(/[^/]*$/,''):'';const x=new XMLHttpRequest();x.open('GET',b+'lang-'+LANG+'.js?v=72974df730',false);x.send();if(x.status==200){const r=x.responseText;return JSON.parse(r.slice(r.indexOf('=')+1,r.lastIndexOf(';')))}}catch(e){stErr(e,'lang-'+LANG)}return{t:{},ui:null}})();
function T(k,v){const o=L10O[LANG];let s=(o&&o[k])||L10D.t[k]||L10N.de[k]||k;if(v)s=s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);return s}
const NF=v=>Number(v).toLocaleString(LANG=='zh'?'zh-CN':LANG,{minimumFractionDigits:1,maximumFractionDigits:1});
function applyT(root){(root||document).querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=T(e.dataset.i18n)})}
const PL=(()=>{const a=T('piece.letters').split(/\s+/);return a.length==5?{K:a[0],Q:a[1],R:a[2],B:a[3],N:a[4]}:{K:'K',Q:'D',R:'T',B:'L',N:'S'}})();
const de=s=>s.replace(/[NBRQK]/g,c=>PL[c]);
/* Übersetzung der übrigen deutschen Texte: Wörterbuch l10n/ui.csv (deutscher Text → Sprache), steckt in lang-<lang>.js.
   Wirkt nur auf das, was im Dokument steht (Textknoten, title/placeholder/aria-label) – die Programmlogik bleibt unberührt. */
const TRX={ex:new Map(),raw:new Map(),pats:[],on:false};
(function(){if(LANG=='de')return;const d=L10D.ui;
 if(!d)return;const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 for(const k in d){const v=d[k];if(!v)continue;TRX.raw.set(k,v);if(!/\{\w+\}/.test(k)){TRX.ex.set(k,v);continue}
  const parts=k.split(/\{(\w+)\}/),names=[];let re='^';parts.forEach((p,i)=>{if(i%2){names.push(p);re+='([\\s\\S]*?)'}else re+=esc(p)});
  const lits=parts.filter((p,i)=>!(i%2)),lit=lits.slice().sort((a,b)=>b.length-a.length)[0];if(lit.trim().length<4)continue;
  TRX.pats.push({re:new RegExp(re+'$'),names,v,lit,w:lits.join('').length})}
 TRX.pats.sort((a,b)=>b.w-a.w);TRX.on=true})();
/* Rohtext (mit Platzhaltern wie {n}) vor dem Einsetzen übersetzen – für Texte, die das Programm auf Englisch auswählt */
function trRaw(x){if(!TRX.on||x==null)return x;if(Array.isArray(x))return x.map(trRaw);if(typeof x!='string')return x;const w=TRX.raw.get(x.trim());if(w!=null)return x.replace(x.trim(),w);
 return x.split(/(<[^>]*>)/).map(p=>{if(p[0]=='<')return p;const t=p.trim();if(!t)return p;const v=TRX.raw.get(t);return v!=null?p.replace(t,v):p}).join('')}
function trS(s){if(!TRX.on||!s)return null;const t=s.trim();if(!t||t.length>3000)return null;let r=TRX.ex.get(t);
 if(r==null)for(const p of TRX.pats){if(!t.includes(p.lit))continue;const m=p.re.exec(t);if(!m||m.slice(1).some(c=>c.length>60))continue;const mp={};p.names.forEach((n,i)=>mp[n]=m[i+1]);
  r=p.v.replace(/\{(\w+)\}/g,(x,n)=>{const c=mp[n];if(c==null)return x;const ct=c.trim(),tc=ct&&(TRX.ex.get(ct)||trS(ct));return tc?c.replace(ct,tc):c});break}
 return r==null||r===t?null:s.replace(t,r)}
const TRA=['title','placeholder','aria-label'];
function trNode(n){if(!TRX.on||!n)return;if(n.nodeType==3){const p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const r=trS(n.data);if(r!=null)n.data=r;return}
 if(n.nodeType!=1||/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName)||n.isContentEditable)return;
 for(const a of TRA){const v=n.getAttribute(a);if(v){const r=trS(v);if(r!=null)n.setAttribute(a,r)}}
 for(let c=n.firstChild;c;c=c.nextSibling)trNode(c)}
function trData(){if(!TRX.on)return;const f=s=>typeof s=='string'?(trS(s)||s):s,fa=a=>Array.isArray(a)?a.map(x=>typeof x=='string'?x.split(/(<[^>]*>)/).map(p=>p[0]=='<'?p:f(p)).join(''):x):a;
 DATA.forEach(g=>{g.desc=f(g.desc);g.label=f(g.label);g.lines.forEach(l=>{['desc','strat','w','b'].forEach(k=>{if(l[k])l[k]=f(l[k])});if(l.ch){l.ch.intro=f(l.ch.intro);l.ch.m=fa(l.ch.m);l.ch.merk=fa(l.ch.merk)}if(l.nm)l.nm=fa(l.nm)})})}
if(TRX.on){try{trData()}catch(e){stErr(e)}
 new MutationObserver(ms=>{for(const m of ms){if(m.type=='childList')m.addedNodes.forEach(trNode);else if(m.type=='characterData')trNode(m.target);else if(m.type=='attributes'){const v=m.target.getAttribute(m.attributeName),r=v&&trS(v);if(r!=null)m.target.setAttribute(m.attributeName,r)}}})
  .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TRA});
 document.addEventListener('DOMContentLoaded',()=>trNode(document.body));if(document.body)trNode(document.body);try{const t=trS(document.title);if(t)document.title=t}catch(e){}}
const AILN={en:'Englisch',es:'Spanisch',fr:'Französisch',pt:'Portugiesisch',zh:'Chinesisch',ru:'Russisch',nl:'Niederländisch',it:'Italienisch',pl:'Polnisch',ja:'Japanisch'};
function aiLang(p){if(LANG=='de')return p;const n=AILN[LANG]||'Englisch';return p.replace(/Antworte auf Deutsch/g,'Antworte auf '+n).replace(/Verwende deutsche Figurennamen \([^)]*\)( und deutsche Zugnotation)?\./g,'Verwende die Figurennamen auf '+n+' und internationale Zugnotation (K, Q, R, B, N).').replace(/Schreib Züge in deutscher Notation \([^)]*\)\./g,'Schreib Züge in internationaler Notation (K, Q, R, B, N).').replace(/mit deutscher Notation \([^)]*\)/g,'mit internationaler Notation (K, Q, R, B, N, Bauernzüge ohne Buchstaben)')+' Schreib die gesamte Antwort auf '+n+'.'}
const HAS_CHESS=typeof Chess==='function',HAS_ENG=typeof ENG==='object';

let OTRAIN=null,openingHints=0;
/* Repertoire */
const REP=[["e4","Italienisch (Giuoco Piano)","w"],["e4","Sizilianisch (Najdorf)","w"],["e4","Spanisch (Ruy Lopez)","b"],["d4","Damengambit abgelehnt","b"]].map(([k,n,s])=>{const w=DATA.findIndex(d=>d.key==k);const i=DATA[w].lines.findIndex(x=>x.name==n);return{w,i,side:s,line:DATA[w].lines[i]}});
$('rep').innerHTML=`<optgroup label="Mein Repertoire">`+REP.map((r,i)=>`<option value="${i}">${r.side=='w'?'♔':'♚'} ${r.line.vs[0]} vs. ${r.line.vs[1]}</option>`).join('')+`</optgroup><option value="custom">Individuell – Eröffnung aus dem Katalog wählen</option>`;

/* Zustand */
let BOOT=true,W=0,line=REP[0].line,ply=0,flip=false,mode='learn',side='w',sel=null,errs=0,hintSq=null,errSq=null,busy=false,openG={},view='auto';
let game=null,book=true,thinking=false,pendingPromo=null,popOn=ls.get('ot-pop','1')!='0',popShown=false,worker=null,reqId=0;

/* ================= Icons: eine Linien-Icon-Familie für die ganze Oberfläche =================
   24er-Raster, 2 px Strich, runde Enden. icon('lock') liefert ein <svg>, icx('🔒') übersetzt ein
   früheres Emoji in das passende Icon (unbekannte Zeichen bleiben, wie sie sind). */
const ICN={
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.1 1.6 1.4 2.7 2.5 2.7z"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2 2 3.8M18 2H6v7a6 6 0 0 0 12 0z"/>',
 medal:'<circle cx="12" cy="15" r="6"/><path d="M8.5 10.2 6 3h4l2 4 2-4h4l-2.5 7.2M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
 shield:'<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
 puzzle:'<path d="M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 sparkle:'<path d="M12 3c.5 4 2 5.5 6 6-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2 6-6zM19 15c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 book:'<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/>',
 sword:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
 swords:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 18 15M14 4l1-1h3v3l-1 1M5 19l3-3M3 21l2-2"/>',
 castle:'<path d="M6 21V8h2V5h2v3h4V5h2v3h2v13zM10 21v-4a2 2 0 0 1 4 0v4"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 sunrise:'<path d="M12 3v4M4.2 10.2l1.4 1.4M2 18h20M18.4 11.6l1.4-1.4M6 18a6 6 0 0 1 12 0M7 22h10"/>',
 snow:'<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
 warn:'<path d="M12 3 2 21h20zM12 10v5M12 18h.01"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 sprout:'<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
 handshake:'<path d="m11 17 2 2a1 1 0 0 0 3-3M14 14l2.5 2.5a1 1 0 0 0 3-3l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1 1 0 0 1-3-3l2.8-2.8a3 3 0 0 1 3.5-.6l.5.3a2 2 0 0 0 1.5.2L21 4M3 4h8M3 13l6.5 6.5a1 1 0 0 0 3-3"/>',
 route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
 mask:'<path d="M4 5h16v6a8 8 0 0 1-16 0zM9 10h.01M15 10h.01M9 15c1.5 1 4.5 1 6 0"/>',
 eyeoff:'<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9 9 0 0 1 12 5c5 0 9 5 10 7a13 13 0 0 1-3 3.9M6.6 6.6C4.3 8 2.8 10.2 2 12c1 2 5 7 10 7a9 9 0 0 0 4-.9"/>',
 mountain:'<path d="m3 20 6-11 4 6 2-3 6 8z"/>',
 undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
 excl:'<path d="M12 4v11M12 19.5h.01"/>',excl2:'<path d="M9 4v11M9 19.5h.01M15 4v11M15 19.5h.01"/>',
 crown:'<path d="m3 7 4 4 5-6 5 6 4-4-2 12H5zM5 21h14"/>',
 home:'<path d="M3 11 12 3l9 8M5 9v12h14V9M10 21v-6h4v6"/>',
 bridge:'<path d="M2 18h20M4 18v-6M20 18v-6M2 12h20M8 12V9M16 12V9M2 8c4 0 6-3 10-3s6 3 10 3"/>',
 candle:'<path d="M9 21h6M10 21V10h4v11M12 10V7.5M12 7.5c-1-1-1-2.5 0-4 1 1.5 1 3 0 4z"/>',
 pin:'<path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z"/>',
 fork:'<path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8M16 3c-2 2-2 6 0 8v10"/>',
 burst:'<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5"/>',
 hook:'<path d="M15 3v11a4 4 0 1 1-8 0v-2M15 3h4"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 edit:'<path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 check:'<path d="m5 12 5 5 9-10"/>',chevron:'<path d="m6 9 6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 pawn:'<circle cx="12" cy="7" r="3"/><path d="M10 10 9 17h6l-1-7M7 21h10l-1-4H8z"/>',
 knight:'<path d="M7 21h11M8 21c0-4 1-6 4-8-3 0-5-1-5-3l4-6c3 0 7 3 7 9v8"/>',
 bishop:'<path d="M7 21h10M9 21l1-5h4l1 5M12 3a3.5 4.5 0 0 0-3.5 4.5c0 3 2 5 3.5 8.5 1.5-3.5 3.5-5.5 3.5-8.5A3.5 4.5 0 0 0 12 3zM12 6.5v3"/>',
 rook:'<path d="M6 21h12M7 21l1-3h8l1 3M8 18l1-8h6l1 8M7 10V5h2v2h2V5h2v2h2V5h2v5z"/>',
 queen:'<path d="M6 21h12M7 21l1-3h8l1 3M8 18 5 8l4 3 3-6 3 6 4-3-3 10"/>',
 king:'<path d="M6 21h12M7 21l1-3h8l1 3M8 18 6 9h12l-2 9M12 3v5M10 5h4"/>'};
const EMO={'🔒':'lock','⚙️':'gear','⚙':'gear','🔥':'flame','☄️':'flame','🏆':'trophy','🏅':'medal','🥇':'medal','🥈':'medal','🥉':'medal','🛡️':'shield','🛡':'shield','🧩':'puzzle','🎯':'target','🔍':'search','📊':'chart',
 '📥':'download','👤':'user','✉️':'mail','✉':'mail','⭐':'star','🌟':'star','💫':'star','★':'star','✨':'sparkle','✦':'sparkle','⚡':'bolt','📚':'book','📖':'book','⚔️':'swords','🗡️':'sword','🏯':'castle','🏰':'castle',
 '📅':'cal','🗺️':'map','🧭':'compass','🌅':'sunrise','❄️':'snow','⚠️':'warn','⚠':'warn','🌱':'sprout','🤝':'handshake','🏃':'route','🎭':'mask','🙈':'eyeoff','🪨':'mountain','↩️':'undo','❗':'excl','‼️':'excl2',
 '👸':'crown','👑':'crown','🏡':'home','🌉':'bridge','🕯️':'candle','📌':'pin','🍴':'fork','💥':'burst','🎣':'hook','🐎':'knight','♟️':'pawn','♟':'pawn','♞':'knight','♝':'bishop','♜':'rook','♛':'queen','♚':'king',
 '👵':'user','🌐':'globe','🗑':'trash','✓':'check','✕':'x'};
function icon(n,cls){const p=ICN[n];return p?`<svg class="ic${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`:''}
/* Emoji → Icon; Zeichen ohne Gegenstück bleiben Text */
function icx(e,cls){const k=String(e||'').trim(),n=EMO[k]||EMO[k.replace(/️/g,'')];return n?icon(n,cls):esc(k)}
/* Führendes Emoji eines Textes abtrennen (z. B. „🔒 Kommt in Kapitel 2“) */
function icLead(t){const m=/^(\S{1,3})\s+([\s\S]*)$/.exec(String(t||''));if(m&&(EMO[m[1]]||EMO[m[1].replace(/️/g,'')]))return{ic:icx(m[1]),t:m[2]};return{ic:'',t:String(t||'')}}
/* Icon-Pfade in ein fremdes SVG setzen (Wappen, Abzeichen): Mitte cx/cy, Größe s */
function icIn(n,cx,cy,s,col){const p=ICN[n];if(!p)return'';const k=s/24;return`<g transform="translate(${cx-s/2} ${cy-s/2}) scale(${k})" fill="none" stroke="${col||'var(--art-white)'}" stroke-width="${(2/k*1.4).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`}

document.querySelectorAll('[data-symbol]').forEach(el=>{el.innerHTML=icon(el.dataset.symbol)})
/* ---------- Mini-Brett ---------- */
function miniBoard(fen,flip,last){
 const B=parse((fen||'8/8/8/8/8/8/8/8').split(' ')[0]);let h='';
 for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){const r=flip?rr:7-rr,f=flip?7-ff:ff,n=sqn(f,r),p=B[n],lm=last&&(last.slice(0,2)==n||last.slice(2,4)==n);
  h+=`<i class="${(f+r)%2?'l':'d'}${lm?' lm':''}">${p?`<b class="${p==p.toUpperCase()?'w':'b'} p${p.toLowerCase()}">${G[p.toLowerCase()]+VS}</b>`:''}</i>`}
 return `<div class="mb">${h}</div>`;
}
function showPly(l){
 let def=1;DATA[W].lines.forEach(o=>{if(o===l)return;let p=0;while(p<o.uci.length&&p<l.uci.length&&o.uci[p]==l.uci[p])p++;def=Math.max(def,p+1)});
 return Math.min(l.uci.length,Math.max(def,6));
}
/* ---------- Katalog ---------- */
function renderWhite(){
 $('white').innerHTML=DATA.map((d,i)=>`<button class="chip ${i==W?'on':''}" data-i="${i}"><span class="wtop"><b>${d.label}</b><span class="wpct">${fmt(d.pct)}</span></span><small>${d.name}</small>${miniBoard(d.lines[0].fen[1],false,d.lines[0].uci[0])}</button>`).join('');
 $('white').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{W=+b.dataset.i;openG={};allB=false;renderWhite();renderBlack()});
 $('wdesc').textContent=DATA[W].desc;
}
function groups(){const gs=[];DATA[W].lines.forEach((l,i)=>{let g=gs.find(g=>g.first==l.first);if(!g){g={first:l.first,pct:l.pct,items:[]};gs.push(g)}g.items.push([l,i])});return gs.sort((a,b)=>b.pct-a.pct)}
const TOPB=3;let allB=false;
function renderBlack(){
 const gs=groups(),mx=Math.max(...gs.map(g=>g.pct));
 const curG=gs.findIndex(g=>g.items.some(([l])=>l===line));if(curG>=TOPB)allB=true;
 $('black').innerHTML=gs.map((g,gi)=>{if(gi>=TOPB&&!allB)return'';const op=!!openG[gi],n=g.items.length-1;
  return `<div class="grp ${op?'open':''}"><button class="gh" data-g="${gi}"><span class="ar">${n?'›':''}</span>${miniBoard(g.items[0][0].fen[2],false,g.items[0][0].uci[1])}<span class="mv">1…${de(g.first)}</span><span class="bar"><i data-ui="width" style="--ui-width:${g.pct/mx*100}%"></i></span><span class="pct">${fmt(g.pct)}</span></button>`+
  g.items.map(([l,i],k)=>{const sp=showPly(l);return `<button class="op ${k?'more':''} ${line===l?'on':''}" data-i="${i}">${miniBoard(l.fen[sp],false,l.uci[sp-1])}<span class="optx"><b>${l.name}</b><span>${l.desc}</span></span></button>`}).join('')+
  (n&&!op?`<button class="morelbl" data-g="${gi}">+ ${n} weitere</button>`:'')+`</div>`}).join('')+(gs.length>TOPB?`<button class="moreb" id="moreb">${allB?'Weniger Antworten zeigen':`Weitere Antworten von Schwarz (${gs.length-TOPB})`}</button>`:'');
 if($('moreb'))$('moreb').onclick=()=>{allB=!allB;renderBlack()};
 $('black').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g;openG[g]=!openG[g];renderBlack()});
 $('black').querySelectorAll('.op').forEach(b=>b.onclick=()=>guard(()=>{setLine(DATA[W].lines[+b.dataset.i]);ls.set('ot-pick',DATA[W].key+'|'+DATA[W].lines[+b.dataset.i].name);pickOpen(false);renderBlack();repLabel();window.scrollTo({top:0,behavior:'smooth'})}));
}
function repLabel(){renderRepList();const o=$('rep').querySelector('option[value=custom]');if(o)o.textContent=view=='man'?'Individuell: '+line.name:'Individuell – Eröffnung aus dem Katalog wählen'}
function pickOpen(o){
 repLabel();
 document.body.classList.toggle('picking',!!o);
 $('pickbody').classList.toggle('hide',!o);$('picksum').classList.toggle('hide',o);
 const d=DATA[W];$('picksumtx').textContent=`${d.label} ${d.name} → ${line.name}`;
}

/* ---------- Bestätigung (Mensch entscheidet) ---------- */
function showConfirm(){$('confirm').classList.remove('hide');setTimeout(()=>{const r=$('confirm').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('confirm').scrollIntoView({behavior:'smooth',block:'center'})},30)}
function askConfirm(text,fn){$('cfmsg').textContent=text;showConfirm();$('cfyes').onclick=()=>{$('confirm').classList.add('hide');fn()};$('cfno').onclick=()=>$('confirm').classList.add('hide')}
function guard(fn){
 if(false){
  $('cfmsg').textContent='Laufende Partie verwerfen?';showConfirm();
  $('cfyes').onclick=()=>{$('confirm').classList.add('hide');fn()};$('cfno').onclick=()=>$('confirm').classList.add('hide');return}
 fn();
}

/* ---------- Variante setzen ---------- */
function setLine(l){line=l;const r=REP.find(r=>r.line===l);if(r){side=r.side}info();setMode(mode,true)}
function info(){renderRepList();
 const d=DATA.find(d=>d.lines.includes(line));
 $('ttag').textContent=d.label+' '+d.name+' → 1…'+de(line.first);
 $('tname').textContent=line.name;$('tstrat').textContent=line.strat;$('tw').textContent=line.w;$('tb').textContent=line.b;
 $('dch').classList.toggle('hide',!line.ch);
 $('names').innerHTML=line.nm?line.nm.map(x=>`<p>${x}</p>`).join(''):'';
}

/* ---------- Brett ---------- */
const sqn=(f,r)=>'abcdefgh'[f]+(r+1);
/* Zugleiste unter jedem Brett: frühere Stellungen ansehen, ohne die Partie zu ändern */
const VW={k:null,n:0,src:null,fens:null,ucis:null,sans:null};
function vwOwn(){return mode==='study'||mode=='learn'||mode=='game'||(mode=='prep'&&PR.mode=='explore'&&!PR.drill)||(mode=='tactic'&&TC.vh&&(TC.state=='solved'||TC.state=='show'))}
function vwG(){if(vwOwn())return null;if(mode=='play')return game;if(mode=='drill')return'line';if(EXTM.includes(mode))return extG();return null}
function vwLen(g){return g=='line'?ply:g?g.history().length:0}
function vwOk(){if(VW.k==null)return false;const g=vwG();if(!g||g!==VW.src||vwLen(g)!=VW.n){VW.k=null;return false}return true}
function vwBuild(g){const n=vwLen(g);VW.src=g;VW.n=n;
 if(g=='line'){VW.fens=line.fen.slice(0,n+1).map(f=>f.split(' ')[0]);VW.ucis=line.uci.slice(0,n);VW.sans=line.san.slice(0,n);return}
 const c=new Chess();try{c.load_pgn(g.pgn())}catch(e){stErr(e)}const hv=g.history({verbose:true});VW.ucis=hv.map(m=>m.from+m.to+(m.promotion||''));VW.sans=hv.map(m=>m.san);
 const f=[g.fen().split(' ')[0]];for(let i=0;i<n;i++){c.undo();f.unshift(c.fen().split(' ')[0])}VW.fens=f;VW.start=c.fen()}
function vwSet(k){const g=vwG();if(!g)return;const n=vwLen(g);k=Math.max(0,Math.min(n,k));if(k>=n){VW.k=null;sel=null;draw();return}vwBuild(g);VW.k=k;sel=null;hintSq=null;draw()}
function vwCur(){const g=vwG();return vwOk()?VW.k:vwLen(g)}
function navGo(d){
 if(mode=='learn'){const max=olLimit();ply=d=='f'?0:d=='l'?max:Math.max(0,Math.min(max,ply+d));draw();return}
 if(mode=='game'){gnav(i=>d=='f'?0:d=='l'?GV.san.length:i+d);return}
 if(mode=='prep'&&PR.mode=='explore'&&!PR.drill){if(d=='f'){while(PR.g.history().length){const m=PR.g.undo();PR.redo.push(m)}}else if(d=='l'){while(PR.redo.length)PR.g.move(PR.redo.pop())}else prepNav(d);sel=null;draw();return}
 if(mode=='tactic'&&vwOwn()){tacStop();tacView(d=='f'?0:d=='l'?TC.vh.length:TC.vi+d);return}
 const g=vwG();if(!g)return;const n=vwLen(g),cur=vwCur();vwSet(d=='f'?0:d=='l'?n:cur+d)}
function navUi(){const nv=$('nav');if(!nv)return;const show=!['idle'].includes(mode)&&!!(vwOwn()||vwG());
 nv.classList.toggle('trk',mode=='learn'||mode=='game');
 let k,n,san;
 if(mode=='learn'){k=ply;n=olLimit();san=line.san}else if(mode=='game'){k=GV.i;n=GV.san.length;san=GV.san}
 else if(mode=='prep'&&vwOwn()){const h=PR.g.history();k=h.length;n=k+PR.redo.length;san=h.concat(PR.redo.slice().reverse().map(m=>m.san))}
 else if(mode=='tactic'&&vwOwn()){k=TC.vi;n=TC.vh.length;san=TC.vh.map(m=>m.san)}
 else{const g=vwG();if(!g){nv.classList.add('hide');return}n=vwLen(g);k=vwCur();san=vwOk()?VW.sans:(g=='line'?line.san.slice(0,n):g.history())}
 const ok=vwOk(),gg=vwG(),st=mode=='game'||mode=='learn'?null:mode=='tactic'&&vwOwn()?TC.p&&TC.p.fen:gg&&gg!='line'&&gg.header?(gg.header().FEN||null):null;
 let lbl='Start';if(k>0){const f=(st||'').split(' '),bl=f[1]=='b',n0=+f[5]||1,mi=k-1,num=n0+Math.floor((mi+(bl?1:0))/2),w=bl?mi%2==1:mi%2==0;lbl=`${num}${w?'.':'…'} ${de(san[mi]||'')}`}
 $('vlbl').innerHTML=esc(lbl)+(ok?' <small>· ansehen</small>':'');$('vlbl').classList.toggle('view',ok);
 {const nx=mode=='tactic'&&!!TC.done&&!!window.__SERVER&&!(TC.own&&TC.own.list&&TC.own.i>=TC.own.list.length),b=$('navnext');b.classList.toggle('hide',!nx);$('otrack').classList.toggle('hide',nx);$('vlbl').classList.toggle('hide',nx);if(nx){const d=TC.delta;b.innerHTML=(TC.own?'Nächster Fehler':'Nächste Aufgabe')+' ›';b.onclick=()=>tacB()}}
 $('bf').disabled=$('bp').disabled=!k;$('bn').disabled=$('bl').disabled=k>=n;
 if(show)nv.classList.remove('hide')}
function curFen(){if(vwOk())return VW.fens[VW.k];if(EXTM.includes(mode))return extG().fen().split(' ')[0];if(mode=='game')return gCur().split(' ')[0];return mode=='play'&&game?game.fen().split(' ')[0]:line.fen[ply]}
function lastMove(){if(vwOk())return VW.k>0?VW.ucis[VW.k-1].slice(0,4):null;if(EXTM.includes(mode)){const h=extG().history({verbose:true});return h.length?h[h.length-1].from+h[h.length-1].to:null}if(mode=='game'){if(GV.sub=='drill'){const d=GV.drill;return d&&d.solved&&d.u?d.u:null}return GV.i>0?GV.uci[GV.i-1]:null}if(mode=='play'&&game){const h=game.history({verbose:true});return h.length?h[h.length-1].from+h[h.length-1].to:null}return ply>0?line.uci[ply-1]:null}

/* ---------- Brett: chessground (die Brett-Bibliothek von Lichess) ---------- */
function cgFull(fen,turn){fen=String(fen||'');return fen.includes(' ')?fen:fen+' '+(turn||'w')+' - - 0 1'}
const CGI={k:null,v:null};function cgInfo(fen){if(CGI.k===fen)return CGI.v;CGI.k=fen;return CGI.v=cgInfo0(fen)}
function cgInfo0(fen){const d=new Map();let check=false;try{const g=new Chess(fen);check=g.in_check();g.moves({verbose:true}).forEach(m=>{if(!d.has(m.from))d.set(m.from,[]);d.get(m.from).push(m.to)})}catch(e){stErr(e)}return{d,check}}
/* Nach einem Zug auf dem Brett: Hat der Handler das Brett nicht sofort neu gezeichnet (z. B. weil er erst
   asynchron auswertet), kurz warten statt den alten Stand zurückzusetzen – sonst springt die Figur zurück und wieder vor. */
function cgRun(el,k,drop){el.__cgQ=(el.__cgQ||0)+1;setTimeout(()=>{el.__cgQ--;const f=el.__cgTap,f0=el.__cgFen;if(f)try{f(k)}catch(e){stErr(e,'Brett')}
 if(drop&&el.__cgFen===f0){el.__cgQ++;setTimeout(()=>{el.__cgQ--;cgSync(el)},450)}else cgSync(el)},0)}
function cgSync(el){const cg=el.__cg;if(!cg||!el.__cgCfg)return;if(cg.state.draggable.current){el.__cgPend=1;return}if(el.__cgPend||cg.getFen()!==el.__cgFen){el.__cgPend=0;cg.set(el.__cgCfg)}}
/* Tastaturweg für jedes Brett: ein Tabstopp, Pfeile bewegen den Cursor (passend zur Drehung),
   Eingabe/Leertaste wirken wie ein Tipp aufs Feld (wählen, ziehen, Rochade, Umwandlung über den vorhandenen Dialog),
   Escape hebt die Auswahl auf. Feld, Figur und Zugrecht werden vorgelesen. */
function cgPieceTx(p){if(!p)return stT(['leer','empty']);const c=p.color=='white'?stT(['weiß','white']):stT(['schwarz','black']);
 const n={king:['König','King'],queen:['Dame','Queen'],rook:['Turm','Rook'],bishop:['Läufer','Bishop'],knight:['Springer','Knight'],pawn:['Bauer','Pawn']}[p.role];return stT(n)+' ('+c+')'}
function cgSayKbd(el){const k=el.__kbSq,cg=el.__cg;if(!k||!cg)return;const live=el.querySelector(':scope>.cgkbl');if(!live)return;
 const cfg=el.__cgCfg||{},sel=cfg.selected,to=cfg.turnColor=='black'?stT(['Schwarz am Zug','Black to move']):stT(['Weiß am Zug','White to move']);
 live.textContent=`${k}, ${cgPieceTx(cg.state.pieces.get(k))}${sel?' · '+stT(['gewählt: {s}','selected: {s}']).replace('{s}',sel):''} · ${to}`}
function cgKbdDraw(el){let c=el.querySelector(':scope>.cgkbc');const k=el.__kbSq;if(!k||!el.__kbOn){if(c)c.remove();return}
 if(!c){c=document.createElement('div');c.className='cgkbc';c.setAttribute('aria-hidden','true');el.appendChild(c)}
 const f=k.charCodeAt(0)-97,r=+k[1]-1,fl=el.__cgFlip,x=fl?7-f:f,y=fl?r:7-r;c.style.setProperty('--kx',x);c.style.setProperty('--ky',y)}
function cgKbd(el){if(el.__kbInit)return;el.__kbInit=1;
 el.tabIndex=0;el.setAttribute('role','application');el.setAttribute('aria-roledescription',stT(['Schachbrett','Chessboard']));
 el.setAttribute('aria-label',stT(['Schachbrett. Pfeiltasten bewegen, Eingabe wählt und zieht, Escape hebt die Auswahl auf.','Chessboard. Arrow keys move, Enter selects and moves, Escape clears the selection.']));
 const live=document.createElement('div');live.className='cgkbl vh';live.setAttribute('aria-live','polite');el.appendChild(live);
 el.addEventListener('focus',()=>{el.__kbOn=1;if(!el.__kbSq){const cfg=el.__cgCfg||{};el.__kbSq=cfg.selected||(cfg.lastMove&&cfg.lastMove[1])||(el.__cgFlip?'e7':'e2')}cgKbdDraw(el);cgSayKbd(el)});
 el.addEventListener('blur',()=>{el.__kbOn=0;cgKbdDraw(el)});
 el.addEventListener('keydown',e=>{if(e.target!==el)return;const k=el.__kbSq||'e2',fl=el.__cgFlip;
  const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(d){e.preventDefault();e.stopPropagation();const s=fl?-1:1,f=Math.max(0,Math.min(7,k.charCodeAt(0)-97+d[0]*s)),r=Math.max(1,Math.min(8,+k[1]+d[1]*s));el.__kbSq=String.fromCharCode(97+f)+r;cgKbdDraw(el);cgSayKbd(el);return}
  if(e.key=='Enter'||e.key==' '){e.preventDefault();e.stopPropagation();const f=el.__cgTap;if(f)try{f(k)}catch(x){stErr(x,'Brett')}setTimeout(()=>{cgKbdDraw(el);cgSayKbd(el)},0);return}
  if(e.key=='Escape'){const sel=(el.__cgCfg||{}).selected;if(sel&&el.__cgTap){e.preventDefault();e.stopPropagation();try{el.__cgTap(sel)}catch(x){stErr(x,'Brett')}setTimeout(()=>{cgKbdDraw(el);cgSayKbd(el)},0)}}})}
function cgRender(el,o){if(!el||typeof Chessground!='function')return;
 let cg=el.__cg;
 if(!cg||!el.contains(cg.__w)){el.innerHTML='';el.classList.add('cgb');const w=document.createElement('div');w.className='cg-wrap';el.appendChild(w);
  cg=el.__cg=Chessground(w,{coordinates:true,animation:{enabled:!REDUCED,duration:200},highlight:{lastMove:true,check:true},draggable:{enabled:true,showGhost:true,distance:4},premovable:{enabled:false},drawable:{enabled:false,visible:false},addPieceZIndex:false,
   movable:{free:false,showDests:true,events:{after:(a,b)=>{if(el.__cgLast!==b)cgRun(el,b,true)}}},events:{select:k=>{el.__cgLast=k;cgRun(el,k)}}});
  cg.__w=w;try{cgKbd(el)}catch(e){stErr(e,'Brett-Tastatur')}const clr=()=>{try{cg.state.dom.bounds.clear()}catch(e){stErr(e)}};['touchstart','mousedown','pointerdown'].forEach(t=>el.addEventListener(t,clr,{capture:true,passive:true}));
  const fl=()=>setTimeout(()=>{if(el.__cgPend&&!el.__cgQ)cgSync(el)},60);['pointerup','touchend','mouseup'].forEach(t=>document.addEventListener(t,fl,true))}
 const full=cgFull(o.fen,o.turn),place=full.split(' ')[0],I=cgInfo(full),turn=full.split(' ')[1]=='b'?'black':'white',prev=el.__cgFen;
 const hl=new Map();Object.entries(o.marks||{}).forEach(([k,v])=>{if(v)hl.set(k,v)});
 const last=o.last?(typeof o.last=='string'?[o.last.slice(0,2),o.last.slice(2,4)]:[o.last.from||o.last[0],o.last.to||o.last[1]]):undefined;
 const can=!!o.onTap&&o.move!==false;
 el.__cgCfg={fen:place,orientation:o.flip?'black':'white',turnColor:turn,check:I.check,lastMove:last,selected:o.sel||undefined,highlight:{custom:hl},movable:{color:can?turn:undefined,dests:can?(o.dests||I.d):new Map()}};
 el.__cgTap=o.onTap||null;el.__cgB=parse(place);el.__cgFlip=!!o.flip;el.__cgFen=place;el.__cgLast=null;if(el.__kbOn)try{cgKbdDraw(el)}catch(e){stErr(e)}
 const key=[place,o.flip?1:0,last?last.join(''):'',o.sel||'',[...hl].join(),turn,can?1:0,o.dests?[...o.dests].map(([k,v])=>k+v.join('')).join():''].join('|');
 if(cg.state.draggable.current)el.__cgPend=1;else if(key!==el.__cgKey||el.__cgPend||cg.getFen()!==place){el.__cgPend=0;cg.set(el.__cgCfg)}el.__cgKey=key;
 let bl=el.querySelector(':scope>.cgbadges');const bd=o.badges||{};
 if(Object.keys(bd).length){if(!bl){bl=document.createElement('div');bl.className='cgbadges';el.appendChild(bl)}
  bl.innerHTML=Object.entries(bd).map(([k,h])=>{const f=k.charCodeAt(0)-97,r=+k[1]-1,x=o.flip?7-f:f,y=o.flip?r:7-r;return`<span data-ui="left top" style="--ui-left:${x*12.5}%;--ui-top:${y*12.5}%">${h}</span>`}).join('')}else if(bl)bl.innerHTML='';
 if(prev!==place&&el.__fxCb)try{el.__fxCb()}catch(e){stErr(e)}}
/* Kurze Bestätigung auf dem Brett: Feld leuchtet grün, kleines Häkchen */
function boardOk(el,sq){try{if(!el||!/^[a-h][1-8]$/.test(sq||''))return;let fx=el.querySelector(':scope>.cgfx');if(!fx){fx=document.createElement('div');fx.className='cgfx';el.appendChild(fx)}
 const f=sq.charCodeAt(0)-97,r=+sq[1]-1,fl=!!el.__cgFlip,x=fl?7-f:f,y=fl?r:7-r,d=document.createElement('span');d.className='cgok';d.style.left=x*12.5+'%';d.style.top=y*12.5+'%';d.innerHTML='<i>'+icon('check')+'</i>';
 fx.appendChild(d);setTimeout(()=>d.remove(),1000)}catch(e){stErr(e)}}
function curFullFen(){try{if(vwOk())return VW.fens[VW.k];if(EXTM.includes(mode))return extG().fen();if(mode=='game')return gCur();if(mode=='play'&&game)return game.fen()}catch(e){stErr(e)}return cgFull(curFen(),ply%2?'b':'w')}
function parse(f){const B={};f.split('/').forEach((row,ri)=>{let c=0;for(const ch of row){if(/\d/.test(ch))c+=+ch;else{B[sqn(c,7-ri)]=ch;c++}}});return B}
/* Reise: „einmal mit Erklärung durchspielen“ zählt, sobald das Ende der Variante erreicht ist */
let hjLearnKey=null;function hjLearnEnd(){try{if(olActive()){olLearnEnd();return}if(mode!='learn'||!line||ply<line.san.length)return;const st=hjMis('line');if(!st||st.task.mode!='learn')return;const k=st.k+'|'+line.name;if(hjLearnKey==k)return;hjLearnKey=k;hjCount('line')}catch(e){stErr(e)}}
function draw(){olStatus();if(olActive())olLearnEnd();else setTimeout(hjLearnEnd,0);
 try{if(TS.mode=='play'&&!TS.busy&&!$('tsheet').classList.contains('hide')&&view=='spiel')setTimeout(renderTrainer,0)}catch(e){stErr(e)}
 const B=parse(curFen()),last=lastMove();let targets={};
 const mk={};if(hintSq)mk[hintSq]='hint';if(errSq)mk[errSq]='err';const mini=mode=='mini';if(mini)Object.assign(mk,mgMarks());
 cgRender($('board'),{fen:curFullFen(),flip,last,sel,marks:mk,dests:mini?mgDests():undefined,onTap:n=>tap(n,parse(curFen()))});if(!$('otrack').dataset.init){$('otrack').dataset.init=1;$('otrack').onclick=e=>{if(mode!='learn')return;const r=$('otrack').getBoundingClientRect();ply=Math.max(0,Math.min(olLimit(),Math.round((e.clientX-r.left)/r.width*olLimit())));draw()}}
 animate(B);
 ['bp','bn'].forEach(id=>$(id).disabled=mode!='learn'&&mode!='prep'&&!(mode=='game'&&GV.sub=='review'&&GV.loaded));if(mode=='prep'){$('bp').disabled=PR.mode!='explore'||!PR.g.history().length;$('bn').disabled=PR.mode!='explore'||!PR.redo.length}
 const n=olLimit();
 if(mode=='game')$('stat').textContent=GV.loaded?(GV.sub=='review'?`Halbzug ${GV.i} von ${GV.san.length}`:''):'';
 else if(mode=='learn'||EXTM.includes(mode))$('stat').textContent='';
 else if(olActive())$('stat').textContent='';
 else if(mode=='drill')$('stat').textContent=`Fortschritt ${ply}/${n} · Fehler: ${errs}`;
 else if(game)$('stat').textContent=`Zug ${Math.ceil(game.history().length/2)||0} · ${book?'in der Hauptvariante':'freies Spiel'}`;
 $('undo').disabled=thinking||!game||game.history().length==0||PG.over||(coachOn()&&(CO.busy||CO.wait));$('newgame').disabled=thinking;{const sp=view=='spiel',over=!!(game&&(game.game_over()||PG.over));$('playrow').classList.toggle('p4',sp);
  [['undo',!over],['pdraw',sp&&!over],['presign',sp&&!over],['newgame',!sp||over],['playchat',sp&&over],['playan',!sp||over]].forEach(([id,on])=>$(id).classList.toggle('hide',!on));
  $('pdraw').disabled=$('presign').disabled=thinking||!game||game.history().length<2;
  if(sp)$('colrow').classList.add('hide');document.querySelectorAll('.tch').forEach(x=>x.classList.add('hide'))}
 try{coUi()}catch(e){stErr(e)}
 if(mode=='play'&&game&&(PG.over||game.game_over()))$('cohint').classList.add('hide');
 try{navUi()}catch(e){stErr(e)}
 try{zenDone()}catch(e){stErr(e)}
 try{ckSync()}catch(e){stErr(e)}
 renderMoves();chap();pop();overlay();$('pgn').value=olActive()&&OTRAIN.stage==='recall'&&!OTRAIN.done?'':pgn();
}
function renderMoves(){/* Zugliste steckt im Lernkapitel */}

/* ---------- Lernkapitel ---------- */
function bookPly(){if(mode=='play'&&game)return book?game.history().length:-1;return ply}
function chap(){
 const c=line.ch,el=$('chap');if(!c){el.innerHTML='';return}
 const bp=bookPly();
 el.innerHTML=`<p>${c.intro}</p>`+c.m.slice(0,olLimit()).map((x,i)=>{const hid=(mode=='drill'&&i>=ply)||(mode=='play'&&(bp<0?false:i>=bp));
  return `<div class="st ${i+1==bp?'cur':''} ${hid?'hid':''}" data-p="${i+1}"><div class="mvx"><b>${Math.floor(i/2)+1}${i%2?'…':'.'} ${de(line.san[i])}</b><small>${i%2?'Schwarz':'Weiß'}</small></div><div class="tx">${x}</div></div>`}).join('')+
  `<p data-ui="memory-title">Merksätze</p><ul class="merk">${c.merk.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 el.querySelectorAll('.st').forEach(s=>s.onclick=()=>{if(mode!='learn')return;ply=Math.min(olLimit(),+s.dataset.p);draw();window.scrollTo({top:0,behavior:'smooth'})});
}

/* ---------- Zug-Animation ---------- */
let prevKey=null;
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function moveNow(){
 if(mode=='game'){if(GV.sub=='drill'){const d=GV.drill;return{key:'gd'+GV.id+(d?d.n:''),n:d&&d.solved?1:0,u:d&&d.u?d.u:null}}return{key:'g'+GV.id,n:GV.i,u:null}}
 if(mode=='play'&&game){const h=game.history({verbose:true});return{key:'p'+mode+line.name,n:h.length,u:h.length?h[h.length-1].from+h[h.length-1].to:null}}
 if(EXTM.includes(mode)){const g=extG();if(g){const seq=g.history({verbose:true}).map(m=>m.from+m.to);
  return{key:'x'+mode+(mode=='tactic'?(TC.p?TC.p.fen:''):mode=='endg'?EG.i:mode=='match'?MT.id:PR.mode),n:seq.length,u:seq[seq.length-1]||null,seq}}}
 return{key:mode+line.name,n:ply,u:null};
}
function animate(B){
 const cur=moveNow(),pv=prevKey;prevKey=cur;
 if(REDUCED||!pv||pv.key!=cur.key)return;
 let from,to;
 if(cur.n==pv.n+1){const u=cur.u||SEQ()[cur.n-1];from=u.slice(0,2);to=u.slice(2,4)}
 else if(cur.n==pv.n-1&&mode!='play'){const u=(pv.seq||SEQ())[cur.n];if(!u)return;from=u.slice(2,4);to=u.slice(0,2)}
 else return;
 const list=[[from,to]],pc=B[to];
 if(pc&&pc.toLowerCase()=='k'&&Math.abs(from.charCodeAt(0)-to.charCodeAt(0))==2){
  const rk=to[1],fwd=to.charCodeAt(0)>from.charCodeAt(0);const kingside=(to[0]=='g'||from[0]=='g');
  list.push(kingside?(fwd?['h'+rk,'f'+rk]:['f'+rk,'h'+rk]):(fwd?['d'+rk,'a'+rk]:['a'+rk,'d'+rk]));
 }
 const size=$('board').clientWidth/8,col=s=>{const f=s.charCodeAt(0)-97;return flip?7-f:f},row=s=>{const r=+s[1]-1;return flip?r:7-r};
 list.forEach(([f,t])=>{
  const sq=$('board').querySelector(`.sq[data-s="${t}"]`),p=sq&&sq.querySelector('.pc');if(!p)return;
  sq.style.overflow='visible';sq.style.zIndex=5;
  p.style.transition='none';p.style.transform=`translate(${(col(f)-col(t))*size}px,${(row(f)-row(t))*size}px)`;
  void p.offsetWidth;
  p.style.transition=`transform ${EXTM.includes(mode)?.45:.28}s cubic-bezier(.25,.8,.25,1)`;p.style.transform='translate(0,0)';
  p.addEventListener('transitionend',()=>{sq.style.overflow='';sq.style.zIndex=''},{once:true});
 });
}

/* ---------- Pfeile auf dem Brett ---------- */
let arrowsOn=ls.get('ot-arrows','1')!='0';
const COL={a:ART.error,p:ART.success,l:ART.muted,x:ART.error,b:ART.success};
/* Pfeilfarben aus dem Designsystem (Brett-Grundwerte), Rückfall auf die festen Werte */
const COLV={a:'--b-bad',p:'--b-good',l:'--b-plan',x:'--b-bad',b:'--b-good'};const colOf=k=>`var(${COLV[k]},${COL[k]})`;
function xy(s){const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(flip?7-f:f)+.5,(flip?r:7-r)+.5]}
function overlay(){
 let sv=$('ov'),gm=mode=='game',i=(!gm&&!EXTM.includes(mode)&&line.ann&&!(mode=='play'&&!book))?bookPly()-1:-1,items=EXTM.includes(mode)?extArrows():gm?(arrowsOn?gOverlayItems():[]):((arrowsOn&&i>=0&&line.ann[i])||[]);
 if(olActive()&&OTRAIN.stage==='recall'&&!OTRAIN.done)items=[];
 if(mode=='play'&&view=='spiel'){try{items=coachOn()?CO.arrows:[]}catch(e){items=[]}}
 $('legend').classList.toggle('hide',gm||EXTM.includes(mode)||!items.length||(mode=='play'&&view=='spiel'));$('glegend').classList.toggle('hide',!gm||!items.length);
 $('arrows').textContent=arrowsOn?'Pfeile aus':'Pfeile an';$('arrows').classList.toggle('hide',!line.ann);
 if(!items.length){sv.innerHTML='';return}
 let h='<defs>'+Object.entries(COL).map(([k,c])=>`<marker id="m${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${colOf(k)}"/></marker>`).join('')+'</defs>';
 items.forEach(([k,v,w])=>{
  if(k=='k'){const[x,y]=xy(v);h+=`<circle cx="${x}" cy="${y}" r=".42" fill="none" stroke="var(--art-amber53)" stroke-width=".07" opacity=".9"/>`;return}
  const[x1,y1]=xy(v.slice(0,2)),[x2,y2]=xy(v.slice(2,4)),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),e=.3;
  const ex=x2-dx/L*e,ey=y2-dy/L*e;
  h+=`<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${colOf(k)}" stroke-width="${w||.14}" stroke-linecap="round" opacity="${k=='l'?.7:.85}" ${k=='l'?'stroke-dasharray=".22 .16"':''} marker-end="url(#m${k})"/>`});
 sv.innerHTML=h;
}
$('arrows').onclick=()=>{arrowsOn=!arrowsOn;ls.set('ot-arrows',arrowsOn?'1':'0');overlay()};

function renderAnalysisBoard(options){cgRender($('zboard'),options)}
/* ---------- Popup ---------- */
const NMV={k:null,on:false};
/* Erste Handlung vor Erklärung und Namensgeschichte: nach tatsächlichem Modus und eigener Farbe. */
function olLead(){const t=mode=='learn'?stT(['Schau dir den ersten Zug an: Tippe auf › (nächster Zug).','Look at the first move: tap › (next move).'])
  :mode=='drill'?(side=='w'?stT(['Du spielst Weiß. Zieh den ersten Zug.','You play White. Make the first move.']):stT(['Du spielst Schwarz. Weiß zieht zuerst, dann bist du dran.','You play Black. White moves first, then it is your turn.'])):stT(['Spiel los.','Go ahead.'])
 return`<p class="olead"><b>${esc(t)}</b></p>`}
function pop(){
 const c=line.ch,i=bookPly()-1;let num='',lb='',sd='',tx='';
 if(mode=='game')return;
 if(EXTM.includes(mode)){extCard();return}
 if(view=='spiel'){const c=curChar(),h=game?game.history():[],ul=game?game.history({verbose:true}).map(m=>m.from+m.to):[];
  if(!chosen()){$('otitle').textContent='Spielen';$('oprogtx').textContent='';$('otrack').innerHTML='';$('onum').textContent='';$('olabel').textContent='Gegner wählen';$('oside').textContent='';$('otext').innerHTML='Tipp auf „Gegner wählen“ – dann geht es los.';return}
  $('otitle').textContent=`${c.e} Gegen ${c.n} (≈ ${c.elo})`;$('oprogtx').textContent='';$('otrack').innerHTML='';
  const over=game&&(game.game_over()||PG.over),myT=game&&!over&&game.turn()==side&&!thinking;
  const stl=over?`<span class="obst">${esc(PG.over?(PG.over.why=='resign'?'Partie aufgegeben':PG.over.why=='time'?(PG.over.res==(side=='w'?'1-0':'0-1')?'Zeit – gewonnen':'Zeit abgelaufen – verloren'):'Remis vereinbart'):game.in_checkmate()?(game.turn()==side?'Matt – verloren':'Matt – gewonnen'):'Remis')}</span>`:thinking?`<span class="obst">${esc(c.n)} überlegt …</span>`:myT?'<span class="obst me">Du bist am Zug</span>':game&&!over&&game.turn()!=side?`<span class="obst">${esc(c.n)} ist am Zug</span>`:'';
  let num='',lb,sd='',tx;
  const ob=t=>!t&&!stl?'':`<div class="obub"><span class="obav"${hjAv(c.id)}>${c.e}</span><div class="obtx"><b>${esc(c.n)}</b>${t?`<p class="clamp">${t}</p>`:''}${stl}</div></div>`;
  lb=`Du spielst ${side=='w'?'Weiß':'Schwarz'}`;sd=h.length?'Zug '+Math.ceil(h.length/2):'';const ckh=ckHtml();
  if(!h.length){tx=ob(SP.say?esc(SP.say):'')}
  else{const op=detectOpening(START_FEN,ul,{});tx=(op?`<small>Eröffnung: ${op.line.name}${op.dev!==null||op.len<op.line.uci.length&&op.len<ul.length?' (verlassen)':''}</small>`:'')+ob(SP.say?esc(SP.say):'')}
  $('onum').textContent=num;$('olabel').textContent=lb;if(ckh)$('oside').innerHTML=ckh;else $('oside').textContent=sd;$('otext').innerHTML=tx;return}
 if(mode=='play'&&!book){lb='Freies Spiel';tx='Du hast die Hauptvariante verlassen. Jetzt gelten die Grundprinzipien: Zentrum, Figuren entwickeln, rochieren, keine Figur doppelt ziehen.'}
 else if(i<0){const d=DATA.find(d=>d.lines.includes(line));lb=d?`${d.label} ${d.name} → 1…${de(line.first)}`:line.name;tx=olLead()+`${line.strat||''}`+(line.w?`<span class="oside"><b>♔ Weiß achtet auf:</b> ${line.w}</span>`:'')+(line.b?`<span class="oside"><b>♚ Schwarz achtet auf:</b> ${line.b}</span>`:'')}
 else{num=`${Math.floor(i/2)+1}${i%2?'…':'.'}`;lb=de(line.san[i]);sd=i%2?'Schwarz':'Weiß';tx=c&&c.m[i]?c.m[i]:''}
 {const k=line.name+'|'+ply+'|'+mode;if(NMV.k!==k){NMV.k=k;NMV.on=false}}
 const lesson=olActive(),testing=lesson&&lesson.stage==='recall'&&!lesson.done;
 if(testing){lb=trRaw(side==='w'?'Weiß':'Schwarz');num=sd='';tx=olDetail(lesson)}
 if(!testing&&line.nm&&NMV.on)tx=line.nm.map(x=>x).join('<br><br>');
 const nmb=!testing&&line.nm&&i<0?`<div class="cobtns"><button class="btn" data-nm="1">${NMV.on?'← Zurück zur Erklärung':'Woher kommt der Name?'}</button></div>`:'';
 if(coOnL()&&tx)tx=coBubHTML(tx,'',nmb);else if(tx)tx+=nmb;
 $('onum').textContent=num;$('olabel').textContent=lb;$('oside').textContent=sd;$('otext').innerHTML=tx;
 {const b=$('otext').querySelector('[data-nm]');if(b)b.onclick=e=>{e.stopPropagation();NMV.on=!NMV.on;pop()}}
 // Kopf + Fortschritt + Zeitleiste
 const n=olLimit(),cur=mode=='play'&&game?Math.min(game.history().length,n):ply;
 $('otitle').textContent=trRaw(line.name);
 if(lesson){
  const progress=mode==='learn'?Math.floor((ply+(side==='w'?1:0))/2):lesson.solved.size;
  $('oprog').style.width=100*progress/lesson.count+'%';
  $('oprogtx').textContent=progress+'/'+lesson.count;
  if(mode==='drill')return;
 }else{
  $('oprog').style.width=(n?cur/n*100:0)+'%';$('oprogtx').textContent=cur+'/'+n;
 }

 $('otrack').innerHTML=`<i class="zline"></i><span class="zcur" data-ui="left" style="--ui-left:${n?cur/n*100:0}%"></span>`;
}
const PG={over:null,drawAt:-99};
async function playResign(){if(!game||PG.over||thinking)return;const b=$('presign');if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='Wirklich aufgeben?';setTimeout(()=>{b.dataset.sure='';b.textContent='Aufgeben'},3500);return}
 b.dataset.sure='';b.textContent='Aufgeben';reqId++;thinking=false;const c=curChar();PG.over={res:side=='w'?'0-1':'1-0',why:'resign'};SP.say=fillSay(pickOne(sayList(c,'win')),c,null);msg(`Aufgegeben – ${c.n} gewinnt.`,'bad');draw();try{fxScene('jubel')}catch(e){stErr(e)}try{finishTrainerGame()}catch(e){stErr(e)}}
async function playDraw(){if(!game||PG.over||thinking)return;const h=game.history().length,c=curChar();
 if(h-PG.drawAt<10){SP.say='Schon wieder? Wir spielen weiter.';draw();return}PG.drawAt=h;
 SP.say='Remis? Moment, ich schau mal …';draw();const f=game.fen();let e=null;try{e=await evalPos(f,400)}catch(x){}if(!game||game.fen()!=f||PG.over)return;
 const cp=e?(e.mate!=null&&e.mate!==0?(e.mate>0?10000:-10000):e.cp):0,bot=side=='w'?'b':'w',adv=bot=='w'?cp:-cp,ok=h>=20&&adv<=40;
 if(ok){PG.over={res:'1/2-1/2',why:'agreed'};SP.say=fillSay(pickOne(sayList(c,'draw')),c,null)||'Einverstanden – Remis.';msg('Remis vereinbart.');try{finishTrainerGame()}catch(x){}}
 else SP.say=h<20?'Remis? Wir haben doch gerade erst angefangen!':adv>200?'Remis? Nicht mit mir – ich stehe besser!':'Remis? Nein, ich spiele weiter.';
 draw()}
/* ---------- Modi ---------- */
function setMode(m,keepSide){
 if(OTRAIN){if(OTRAIN.name!==line.name||OTRAIN.side!==side||m!==(OTRAIN.stage==='see'?'learn':'drill'))OTRAIN=null;else{OTRAIN.done=false;OTRAIN.passed=false;OTRAIN.feedback='';OTRAIN.visited=new Set();OTRAIN.solved=new Set();OTRAIN.hinted=new Set();OTRAIN.mistakes={}}}openingHints=0;
 PG.over=null;PG.drawAt=-99;ckReset();
 const prevMode=mode;mode=m;reqId++;$('tacrate').classList.add('hide');thinking=false;busy=false;ply=0;sel=null;errs=0;hintSq=errSq=null;pendingPromo=null;msg('');$('trace').textContent='';$('promo').classList.add('hide');$('confirm').classList.add('hide');
 $('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m==m));
 VW.k=null;
 $('colrow').classList.toggle('hide',m=='learn');$('drillrow').classList.toggle('hide',m!='drill');$('playrow').classList.toggle('hide',m!='play');
 $('rnd').classList.toggle('hide',view!='auto');
 $('col').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c==side));
 $('pgnhint').textContent=m=='play'?'Exportiert die gespielte Partie.':'Exportiert die Hauptvariante'+(line.ch?' mit Erklärung zu jedem Zug.':'.');
 // Eine Drehung gilt nur innerhalb einer Übung: beim Wechsel aus einem anderen Modus steht die eigene Seite unten.
 if(m!='learn'||prevMode!='learn')flip=side=='b';
 game=null;book=true;
 if(m=='drill'){msg(side=='w'?'Du bist Weiß – mach den ersten Zug.':'Du bist Schwarz – Weiß zieht zuerst.');draw();if(side=='b'){busy=true;const id=reqId;setTimeout(()=>{if(reqId!==id)return;busy=false;autoDrill()},600)}return}
 if(m=='play'){
  if(!HAS_CHESS){msg('Spielmodus nicht verfügbar: Schachregeln konnten nicht geladen werden.','bad');setMode('learn');return}
  game=new Chess();if(view=='spiel'){try{coReset()}catch(e){stErr(e)}book=false;SP.said={};SP.react='';(SP.startMoves||[]).forEach(u=>game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}));SP.startMoves=null;const c0=curChar();SP.say=fillSay(pickOne(sayList(c0,'start')),c0,null);
   if(SP.resume){const R=SP.resume;SP.resume=null;try{R.m.forEach(u=>{if(!game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}))throw 0});if(R.ck&&CK.tc==R.tc){CK.t=R.ck;CK.n=game.history().length}SP.say='';/* Fortsetzen: kein erneuter Begrüßungssatz */SP.resumed=1}catch(e){game=new Chess();SP.resumed=0}}else ls.set('ot-spsave','')}msg(view=='spiel'?'':side=='w'?'Du bist Weiß – du ziehst.':'Du bist Schwarz – der Computer beginnt.');try{fxClear()}catch(e){stErr(e)}if(view=='spiel'&&SP.resumed){SP.resumed=0;msg(`Partie fortgesetzt – Zug ${Math.ceil(game.history().length/2)}. Du bist ${side=='w'?'Weiß':'Schwarz'}.`,'ok')}if(view=='spiel'&&!chosen()){SP.say='';msg('Wähle oben deinen Gegner – dann kann es losgehen.')}draw();if(game.turn()!=side&&!(view=='spiel'&&!chosen()))computer();else{try{coPrefetch()}catch(e){stErr(e)}}return}
 draw();
}
function msg(t,c){$('msg').textContent=t;$('msg').className='msg '+(c||'')}

/* ---------- Üben ---------- */
const myDrill=()=>mode=='drill'&&ply<olLimit()&&((ply%2==0)==(side=='w'));
function autoDrill(){if(mode!='drill')return;const o=olActive(),end=olLimit();if(ply<end&&!myDrill()){ply++;draw()}if(ply<end)return;if(o){olFinish();return}if(!autoDrill.k||autoDrill.k!=line.name+ply+errs){autoDrill.k=line.name+ply+errs;coFly(errs==0&&!openingHints?'begeistert':'stolz',(line.uci[ply-1]||'').slice(2,4),{text:errs==0&&!openingHints?L2('Fehlerfrei durch!','Flawless!'):L2('Geschafft!','Done!')})}lineDone(errs==0&&!openingHints);let hs='';try{hs=hjTrainSay('line')}catch(e){stErr(e)}msg((errs==0&&!openingHints?olT('Perfekt – ohne Fehler und Hinweise.','Perfect — without mistakes or hints.'):olT('Geschafft – Fehler: {e}, Hinweise: {h}.','Completed — mistakes: {e}, hints: {h}.').replace('{e}',errs).replace('{h}',openingHints))+(hs?' '+coach().n+': „'+hs+'“':''),'ok')}


/* ---------- Spielen ---------- */
function bookMatches(){const h=game.history({verbose:true});return h.every((m,i)=>i<line.uci.length&&line.uci[i].slice(0,4)==m.from+m.to)}
function spSave(){try{if(view!='spiel'||mode!='play'||!game||!chosen())return;const h=game.history({verbose:true});if(!h.length||game.game_over()||PG.over){ls.set('ot-spsave','');return}
 ls.set('ot-spsave',JSON.stringify({c:SP.c,side,m:h.map(x=>x.from+x.to+(x.promotion||'')),ck:CK.t,tc:CK.tc,say:SP.say||'',rv:(typeof RV!='undefined'&&RV.active==SP.c)?1:0,ts:Date.now()}))}catch(e){stErr(e)}}
window.addEventListener('pagehide',()=>{try{spSave()}catch(e){stErr(e)}});document.addEventListener('visibilitychange',()=>{if(document.hidden)try{spSave()}catch(e){stErr(e)}});
function spLoad(){try{const R=JSON.parse(ls.get('ot-spsave','')||'null');if(!R||!R.m||!R.m.length||Date.now()-R.ts>14*864e5)return null;if(!allOpp().some(c=>c.id==R.c))return null;return R}catch(e){return null}}
function afterMove(){setTimeout(spSave,0);
 const wasBook=book;book=book&&bookMatches();
 if(wasBook&&!book)msg('Hauptvariante verlassen – ab jetzt spielt der Computer frei.');
 if(game.game_over()){thinking=false;try{ls.set('ot-spsave','')}catch(e){stErr(e)}if(view=='spiel')SP.say=endSay(curChar());draw();if(view=='spiel'&&game.in_checkmate())try{fxScene(game.turn()==side?'jubel':'matt')}catch(e){stErr(e)}endMsg();if(view=='spiel')finishTrainerGame();if(view=='spiel'&&SP.c=='schatten')shDebrief();return true}
 return false;
}
function endMsg(){setTimeout(()=>{if(mode=='play'&&game&&game.game_over())$('msg').textContent+=' Tipp: „Analysieren“ zeigt deine Fehler in dieser Eröffnung.'},0);
 if(game.in_checkmate())msg((game.turn()==side?`Matt – ${view=='spiel'?curChar().n:'der Computer'} gewinnt.`:'Matt – du gewinnst!'),game.turn()==side?'bad':'ok');
 else if(game.in_stalemate())msg('Patt – remis.');else if(game.in_threefold_repetition())msg('Dreifache Wiederholung – remis.');
 else if(game.insufficient_material())msg('Zu wenig Material – remis.');else msg('Remis.');
}
function computer(){
 if(!game||game.game_over()||PG.over)return;
 thinking=true;draw();
 if(view=='spiel'){charMove();return}
 const n=game.history().length;
 if(book&&n<line.uci.length){
  const u=line.uci[n],t0=performance.now(),g0=game;
  setTimeout(()=>{if(mode!='play'||game!==g0)return;game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});trace(`Computer: Buchzug aus der Hauptvariante · ${Math.round(performance.now()-t0)} ms`);thinking=false;if(!afterMove())draw()},450);return}
 if(book&&n>=line.uci.length){book=false;msg('Ende der Hauptvariante – ab jetzt spielt der Computer frei.')}
 think(game.fen(),1100,mv=>{
  if(mode!='play'||!game)return;
  game.move({from:mv.from,to:mv.to,promotion:mv.promotion||'q'});thinking=false;if(!afterMove())draw()});
}
/* ---------- Spiel gegen Charaktere ---------- */
const CHARS=[
 {id:'lotte',e:'🐣',n:'Lotte',elo:600,d:'Das schnellste Mädchen von Bauernhain. Holt gern früh die Dame raus und übersieht hängende Figuren.',ow:['Italienisch','Wiener Partie'],ob:['Philidor','Skandinavisch','Englund-Gambit'],bl:.35,ms:150},
 {id:'ben',e:'🗡️',n:'Ben',elo:900,d:'Der Ritter von der Gambit-Brücke. Liebt Gambits und den schnellen Angriff auf den König.',ow:['Königsgambit','Schottisch','Italienisch'],ob:['Albin-Gegengambit','Benko-Gambit','From-Gambit','Skandinavisch'],bl:.2,ms:300},
 {id:'mira',e:'🛡️',n:'Mira',elo:1200,d:'Hüterin der geduldigen Festung. Tauscht gern ab und wartet auf deine Fehler.',ow:['London-System','Damengambit'],ob:['Französisch','Caro-Kann','Slawisch'],bl:.1,ms:600},
 {id:'kai',e:'⚡',n:'Kai',elo:1500,d:'Der Blitz vom Donnerpass. Sucht scharfe Stellungen und schlägt in einem einzigen Moment zu.',ow:['Spanisch','Schottisch','Vierspringerspiel'],ob:['Sizilianisch','Königsindisch','Grünfeld'],bl:.04,ms:1000},
 {id:'vera',e:'♟️',n:'Vera',elo:1900,d:'Die Wanderin auf dem langen Weg. Sammelt kleine Vorteile und spielt sauber zu Ende.',ow:['Damengambit','Katalanisch','Englisch (1.c4)','Réti (1.Sf3)'],ob:['Nimzo-Indisch','Damenindisch','Caro-Kann','Russisch (Petrow)'],sf:6,ms:800},
 {id:'turm',e:'🏰',n:'Turmalin',elo:2400,d:'Der Meister im Turm hinter den Nebelbergen. Spielt fast immer den stärksten Zug.',ow:['Spanisch','Katalanisch'],ob:['Sizilianisch','Nimzo-Indisch','Grünfeld'],sf:20,ms:1500},
 {id:'schatten',e:'👤',n:'Dein Schatten',elo:1300,d:'Spielt wie du an deinem schlechtesten Tag.',ow:['Italienisch','Schottisch'],ob:['Sizilianisch','Französisch'],bl:.08,ms:700,hid:true}];
const SP={c:ls.get('ot-char',''),say:'',said:{},bots:[],res:{},poll:null,site:'lichess'};
/* Lösungsquote: grün = ohne Hilfe, gelb = mit Hilfe, rot = nicht gelöst (Durchschnitt) */
function pzScore(s){if(!s||!s.pz)return null;const done=(s.ok||0)+(s.retry||0)+(s.fail||0);if(done<s.pz)return{done,pz:s.pz,partial:true};
 const avg=(2*(s.ok||0)+(s.retry||0))/s.pz;return{done,pz:s.pz,col:avg>=1.5?ART.success:avg>=0.75?ART.gold:ART.error}}
function chkOverlay(s){const r=pzScore(s);if(!r)return'';if(r.partial)return`<span class="pzp">${r.done}/${r.pz}</span>`;return`<div class="chk"><span data-ui="background" style="--ui-background:${r.col}">${icon('check')}</span></div>`}
function chkDot(s){const r=pzScore(s);if(!r)return`<span class="chkd" data-ui="muted-status" title="noch nicht gelöst">·</span>`;if(r.partial)return`<span class="chkd" data-ui="muted-status" title="${r.done}/${r.pz}">…</span>`;return`<span class="chkd" data-ui="background" style="--ui-background:${r.col}">${icon('check')}</span>`}
const FAVS=new Set((()=>{try{return JSON.parse(ls.get('ot-favs','[]'))}catch(e){return[]}})());
function botChar(b){const p=b.profile||{},fw=(p.fav_w||[]).map(x=>x[0]),fb=(p.fav_b||[]).map(x=>x[0]);
 return{id:'b'+b.id,bot:b.id,e:'👤',n:b.name,elo:p.elo||0,status:b.status,progress:b.progress,msg:b.msg,site:b.site,
  d:p.desc||'',sub:p.elo?`${b.site=='lichess'?'Lichess':'Chess.com'}${p.speed?' '+p.speed:''} · ${p.games} Partien (${p.span||''})`:'',
  fav:[...fw.slice(0,2),...fb.slice(0,2)],ow:[],ob:[]}}
const allOpp=()=>[...SP.bots.map(botChar).map(mergeChar),...customChars().map(mergeChar),...CHARS.map(mergeChar)];
const chosen=()=>!!SP.c&&allOpp().some(c=>c.id==SP.c&&(!c.bot||c.status=='ready')&&!hjLocked(c.id));
const curChar=()=>allOpp().find(c=>c.id==SP.c&&(!c.bot||c.status=='ready')&&!hjLocked(c.id))||mergeChar(CHARS.find(c=>!hjLocked(c.id))||CHARS[0]);
const oppLabel=c=>c.bot?`${c.n}-Bot (≈${c.elo})`:`${c.n} (≈${c.elo})`;
async function loadBots(){
 if(!window.__SERVER||typeof api!='function')return;
 try{const j=await api('/api/bots');if(j&&Array.isArray(j.bots))SP.bots=j.bots;if(j&&j.engines)SP.engines=j.engines}catch(e){$('bmsg').textContent='Bots nicht verfügbar: '+e.message}
 if(view=='spiel')renderChars();
 if(view=='gegner'){const w=ls.get('ot-gegner','');if(w&&(!PR.c||PR.c.id!=w)&&gegnerList().some(c=>c.id==w))openPrep(w);else renderGegner()}
 clearTimeout(SP.poll);if(SP.bots.some(b=>b.status=='queued'||b.status=='running'))SP.poll=setTimeout(loadBots,3000);
}
async function makeBot(site,name){
 $('bmsg').textContent='Starte …';
 try{await api('/api/bots',{method:'POST',body:JSON.stringify({site,name})});$('bmsg').textContent=`${name} wird gebaut – das dauert einige Minuten. Du kannst solange weiterspielen.`;$('bname').value='';log('Bot',`Bau gestartet: ${name} (${site})`);loadBots()}
 catch(e){$('bmsg').textContent=e.message}
}
async function loadOppResults(){
 if(!window.__SERVER||typeof api!='function')return;
 try{const j=await api('/api/games?source=trainer&limit=100');const m={};
  const rec={};j.games.forEach(g=>{const nm=(g.my_color=='w'?g.black:g.white)||'';const k=nm.split(' (≈')[0];(m[k]=m[k]||[]).push(g.summary);
   // Bilanz nur aus gespeicherten Ergebnissen. Unklare Ergebnisse zählen nicht.
   const r=g.result,me=g.my_color,x=rec[k]||(rec[k]={w:0,d:0,l:0});if(r==='1/2-1/2')x.d++;else if(r==='1-0'||r==='0-1')x[(r==='1-0')===(me==='w')?'w':'l']++});SP.res=m;SP.rec=rec;SP.recent=[...new Set(j.games.map(g=>((g.my_color=='w'?g.black:g.white)||'').split(' (≈')[0]).filter(Boolean))];if(view=='spiel')renderChars()}catch(e){stErr(e)}
}
/* ================= Sprüche, eigene Gegner, Vorbereitung ================= */
const PIECE_DE={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
const SAY_KEYS=[['start','Spielbeginn'],['win','Er gewinnt'],['lose','Er verliert'],['draw','Remis'],['check','Er gibt Schach'],['checked','Er bekommt Schach'],['castle','Er rochiert'],['promo','Er wandelt um']];
const SAY_GEN={
 start:['Viel Glück – du wirst es brauchen.','Auf ein gutes Spiel!','Na dann, zeig mal, was du kannst.'],
 win:['Matt! Gut gespielt – aber nicht gut genug.','Das war\'s. Revanche?'],
 lose:['Glückwunsch, das hast du dir verdient.','Okay, du warst heute besser.'],
 draw:['Remis – fair ist fair.','Unentschieden. Nächstes Mal gewinne ich.'],
 check:['Schach!','Pass auf deinen König auf.','Schach – und jetzt?'],
 checked:['Hm, das war frech.','Kein Problem, mein König läuft gern.'],
 castle:['Erst mal in Sicherheit bringen.','Rochade – mein König macht Urlaub.'],
 promo:['Neue Dame! Wer hat die bestellt?','Aus Bauer wird Dame.'],
 capture:{p:['Ein Bauer mehr – kleine Dinge zählen.'],n:['Danke für den Springer!'],b:['Den Läufer nehme ich gern.'],r:['Ein ganzer Turm? Sehr großzügig!'],q:['Deine Dame? Danke, die nehme ich!']},
 lost:{p:['Ach, nur ein Bauer.'],n:['Mein Springer! Das tut weh.'],b:['Mein schöner Läufer …'],r:['Autsch, mein Turm!'],q:['Meine Dame?! Das hab ich nicht kommen sehen.']},
 piece:{n:['Springer springen, wo andere nicht hinkommen.'],q:['Die Dame regelt das.'],k:['Mein König macht einen kleinen Spaziergang.']},
 move:{'Dh5':['Die Dame so früh? Mutig!'],'e4':['Der Klassiker.'],'d4':['Damenbauer – solide.'],'f4':['Oha, gleich auf Angriff?']}
};
const SAY_CHAR={
 lotte:{start:['Juhu, Schach! Ich hab gestern erst gelernt, wie das Pferdchen hüpft.','Ich spiele heute mit der Dame. Die kann ja alles!'],
  win:['Ich hab gewonnen?! Echt jetzt? JUHU!'],lose:['Oh, schon vorbei? Nochmal, nochmal!'],
  check:['Schach! Das wollte ich schon immer mal sagen.'],checked:['Huch! Wo kommt der denn her?'],
  piece:{q:['Die Dame darf alles, oder?','Los, Dame, hol sie dir!'],n:['Hopp, hopp, Pferdchen!']},
  lost:{q:['Oh nein, meine Königin!'],n:['Mein Pferdchen!'],r:['Der Turm war doch so schön.']},
  capture:{q:['Ich hab deine Dame! Ich hab deine Dame!'],p:['Mampf!']}},
 ben:{start:['Ich greife an. Immer.','Verteidigung ist was für Leute ohne Mut.'],
  win:['Angriff gewinnt Partien. Merk dir das.'],lose:['Mist. Nächstes Mal opfere ich zwei Figuren mehr.'],
  check:['Schach! Und gleich noch eins.','Dein König zittert schon.'],checked:['Ha, das kitzelt nur.'],
  capture:{p:['Weg damit!'],n:['Pferd weg, Weg frei!'],q:['Die Dame ist gefallen – Angriff!']},
  lost:{p:['Ein Opfer! Mit Absicht. Glaub ich.'],n:['Ein Springeropfer – für die Initiative!']},
  move:{'f4':['Königsgambit-Feeling!'],'Lc4':['Der Läufer zielt auf f7. Schon gemerkt?']}},
 mira:{start:['Ganz ruhig. Fehler machst du schon selbst.','Ich warte. Ich habe Zeit.'],
  win:['Geduld zahlt sich aus.'],lose:['Sauber gespielt. Kein Fehler, den ich nutzen konnte.'],
  castle:['König in Sicherheit, alles nach Plan.'],capture:{n:['Tauschen vereinfacht.'],b:['Ein Tausch weniger, ein Problem weniger.']},
  checked:['Das ändert nichts.']},
 kai:{start:['Riechst du das? Taktik liegt in der Luft.','Ich liebe Chaos auf dem Brett.'],
  win:['Kombination! So macht Schach Spaß.'],lose:['Respekt, du hast meine Fallen gesehen.'],
  check:['Schach – und da kommt noch was.'],capture:{q:['Dame weg! Hast du die Gabel gesehen?'],r:['Turm eingesammelt.']},
  piece:{n:['Mein Springer sucht eine Gabel …']}},
 vera:{start:['Ein kleiner Vorteil reicht mir.','Wir spielen langsam. Ich mag das.'],
  win:['Kleine Vorteile summieren sich.'],lose:['Gut positioniert. Das gefällt mir.'],
  piece:{p:['Bauern sind die Seele des Schachs.']},castle:['Erst die Struktur, dann der Plan.']},
 turm:{start:['Interessant. Fangen wir an.'],win:['Erwartbar.'],lose:['Beeindruckend. Wirklich.'],draw:['Remis. Akzeptabel.'],
  check:['Schach.'],checked:['Notiert.'],capture:{q:['Danke.']},lost:{q:['Hm. Gut gesehen.']}}
};
let CUST={};try{CUST=JSON.parse(ls.get('ot-chars','{}'))||{}}catch(e){CUST={}}
let custSaveT=null;
function saveCust(){ls.set('ot-chars',JSON.stringify(CUST));if(window.__SERVER&&typeof api=='function'){clearTimeout(custSaveT);custSaveT=setTimeout(()=>api('/api/chars',{method:'PUT',body:JSON.stringify(CUST)}).catch(e=>log('Gegner','Speichern fehlgeschlagen: '+e.message)),500)}}
async function loadCust(){if(!window.__SERVER||typeof api!='function')return;try{const j=await api('/api/chars');if(j&&Object.keys(j).length){CUST=j;ls.set('ot-chars',JSON.stringify(CUST))}else if(Object.keys(CUST).length)saveCust()}catch(e){stErr(e)}if(view=='spiel'){renderChars();draw()}}
function mergeChar(base){const m=mergeChar0(base);try{const b=hjBoost(base.id);if(b&&!base.bot){m.elo=(m.elo||base.elo)+b;m.bl=undefined;m.ms=undefined;m.sf=m.elo>=1800?Math.max(0,Math.min(20,Math.round((m.elo-1500)/45))):undefined}}catch(e){stErr(e)}return m}
function mergeChar0(base){
 const o=CUST[base.id];if(!o)return Object.assign({},base,{say:SAY_CHAR[base.id]||null});
 const m=Object.assign({},base,o);
 if(o.elo&&o.elo!=base.elo&&!base.bot){m.bl=undefined;m.ms=undefined;m.sf=o.elo>=1800?Math.max(0,Math.min(20,Math.round((o.elo-1500)/45))):undefined}
 if(!o.say)m.say=SAY_CHAR[base.id]||null;
 return m;
}
function customChars(){return Object.entries(CUST).filter(([id,o])=>o&&o.custom).map(([id,o])=>Object.assign({id,e:'🙂',n:'Eigener Gegner',elo:1200,d:'',ow:[],ob:[]},o))}
function sayList(c,k,sub){try{const v=hjSay(c,k,sub);if(v&&v.length)return v}catch(e){stErr(e)}return sayList0(c,k,sub)}
function sayList0(c,k,sub){const s=c.say||{};let v=sub?(s[k]&&s[k][sub]):s[k];if(v&&v.length)return v;v=sub?(SAY_GEN[k]&&SAY_GEN[k][sub]):SAY_GEN[k];return v||[]}
function pickOne(list){if(!list||!list.length)return'';const c=list.filter(x=>x!=SP.lastSay);const l=c.length?c:list;return l[Math.floor(Math.random()*l.length)]}
function fillSay(t,c,ev){return t.replace(/\{name\}/g,c.n).replace(/\{zug\}/g,ev&&ev.san?de(ev.san):'').replace(/\{figur\}/g,ev&&ev.fig?PIECE_DE[ev.fig]:'')}
/* ev: Ergebnis von game.move(); by: 'bot' | 'me' */
function pickSay(c,r,by){
 if(!r)return'';const san=r.san.replace(/[+#]/g,''),mv=(c.say&&c.say.move)||{},gen=SAY_GEN.move,R=Math.random();
 const sp=mv[de(san)]||mv[san]||(!(c.say&&c.say.move)&&(gen[de(san)]||gen[san]));
 let t='',fig=null;
 if(sp&&sp.length&&(c.say&&c.say.move||R<.5))t=pickOne(sp);
 else if(by=='bot'){
  if(r.flags.includes('p')&&R<.9)t=pickOne(sayList(c,'promo'));
  else if(r.captured&&R<(r.captured=='q'||r.captured=='r'?.9:.45)){fig=r.captured;t=pickOne(sayList(c,'capture',r.captured))}
  else if(r.san.includes('+')&&R<.5)t=pickOne(sayList(c,'check'));
  else if((r.flags.includes('k')||r.flags.includes('q'))&&R<.45)t=pickOne(sayList(c,'castle'));
  else if(R<.18){fig=r.piece;t=pickOne(sayList(c,'piece',r.piece))}
 }else{
  if(r.captured&&R<(r.captured=='q'||r.captured=='r'?.9:.45)){fig=r.captured;t=pickOne(sayList(c,'lost',r.captured))}
  else if(r.san.includes('+')&&R<.5)t=pickOne(sayList(c,'checked'));
 }
 if(t)SP.lastSay=t;return t?fillSay(t,c,{san:r.san,fig:fig||r.piece}):'';
}
function endSay(c){if(!game||!game.game_over())return'';const t=game.in_checkmate()?(game.turn()==side?pickOne(sayList(c,'win')):pickOne(sayList(c,'lose'))):pickOne(sayList(c,'draw'));return fillSay(t,c,null)}

/* ---------- Editor ---------- */
function sayToText(list){return(list||[]).join('\n')}
function textToSay(t){return t.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30).map(x=>x.slice(0,200))}
function openEditor(id){
 const isNew=!id,base=isNew?null:allOpp().find(c=>c.id==id);
 const c=isNew?{id:'c'+Date.now().toString(36),e:'🙂',n:'',elo:1200,d:'',ow:[],ob:[],custom:true}:base;
 SP.edit=c.id;$('cedtitle').textContent=isNew?'Eigenen Gegner anlegen':`${c.n} bearbeiten`;
 $('cede').value=c.e||'';$('cedn').value=c.n||'';$('cedelo').value=c.elo||1200;$('cedd').value=c.d||'';
 renderPrefChips('cedow','w',c.ow||[]);renderPrefChips('cedob','b',c.ob||[]);$('cedops').classList.toggle('hide',!!c.bot);
 $('cedbotinfo').classList.toggle('hide',!c.bot);if(c.bot)$('cedbotinfo').textContent=`Nachgebaut aus ${c.site=='lichess'?'Lichess':'Chess.com'} (${c.n}). Eröffnungen kommen aus seinen echten Partien. Änderst du die Elo, spielt er nach dieser Stärke.`;
 const s=c.say||{},g=k=>s[k]&&s[k].length?s[k]:null;
 let h='';
 SAY_KEYS.forEach(([k,lab])=>{h+=`<label>${lab}<textarea data-sk="${k}" rows="2" placeholder="${esc((SAY_GEN[k]||[])[0]||'')}">${esc(sayToText(g(k)))}</textarea></label>`});
 const grp=(k,lab,keys)=>{h+=`<details><summary>${lab}</summary>`+keys.map(p=>`<label>${PIECE_DE[p]}<textarea data-sk="${k}.${p}" rows="2" placeholder="${esc(((SAY_GEN[k]||{})[p]||[])[0]||'')}">${esc(sayToText(s[k]&&s[k][p]))}</textarea></label>`).join('')+'</details>'};
 grp('capture','Er schlägt …',['p','n','b','r','q']);grp('lost','Er verliert …',['p','n','b','r','q']);grp('piece','Er zieht mit …',['p','n','b','r','q','k']);
 const mv=s.move||{};h+=`<details open><summary>Bestimmte Züge</summary><p class="hint">Eine Zeile pro Spruch: <b>Zug: Spruch</b>, z. B. „Dh5: Die Dame so früh?“ (deutsche Notation, gilt für beide Seiten).</p><textarea data-sk="move" rows="4" placeholder="Dh5: Die Dame so früh? Mutig!">${esc(Object.entries(mv).flatMap(([z,l])=>l.map(x=>z+': '+x)).join('\n'))}</textarea></details>`;
 $('cedsay').innerHTML=h;
 $('ceddel').textContent=c.custom?'Löschen':'Zurücksetzen';$('ceddel').classList.toggle('hide',isNew||(!c.custom&&!CUST[c.id]));$('cedmsg').textContent='';
 $('ced').classList.remove('hide');document.body.classList.add('modal-on');$('cedn').focus();
}
function closeEditor(){$('ced').classList.add('hide');document.body.classList.remove('modal-on');SP.edit=null}
function saveEditor(){
 const id=SP.edit,base=allOpp().find(c=>c.id==id),isCustom=!base||base.custom;
 const n=$('cedn').value.trim().slice(0,30),elo=Math.round(+$('cedelo').value);
 if(!n){$('cedmsg').textContent='Bitte einen Namen eingeben.';return}
 if(!(elo>=400&&elo<=2800)){$('cedmsg').textContent='Elo bitte zwischen 400 und 2800.';return}
 const say={};$('cedsay').querySelectorAll('[data-sk]').forEach(t=>{const k=t.dataset.sk;
  if(k=='move'){const m={};t.value.split('\n').forEach(l=>{const i=l.indexOf(':');if(i<1)return;const z=l.slice(0,i).trim().replace(/[+#]/g,''),x=l.slice(i+1).trim();if(z&&x)(m[z]=m[z]||[]).push(x.slice(0,200))});if(Object.keys(m).length)say.move=m;return}
  const v=textToSay(t.value);if(!v.length)return;if(k.includes('.')){const[a,b]=k.split('.');(say[a]=say[a]||{})[b]=v}else say[k]=v});
 const o={e:($('cede').value.trim()||'🙂').slice(0,4),n,elo,d:$('cedd').value.trim().slice(0,300),say};
 if(!base||!base.bot){o.ow=prefChipsVal('cedow').slice(0,10);o.ob=prefChipsVal('cedob').slice(0,10)}
 if(isCustom)o.custom=true;
 CUST[id]=o;saveCust();closeEditor();renderChars();if(view=='gegner'){if(PR.c&&PR.c.id==id)openPrep(id);else renderGegner()}if(SP.c==id){draw()}
 log('Gegner',`${n} gespeichert`);
}
function resetEditor(){const id=SP.edit;if(!id)return;const b=$('ceddel');if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent=CUST[id]&&CUST[id].custom?'Wirklich löschen?':'Wirklich zurücksetzen?';return}
 b.dataset.sure='';delete CUST[id];saveCust();if(SP.c==id){SP.c='';ls.set('ot-char','')}FAVS.delete(id);ls.set('ot-favs',JSON.stringify([...FAVS]));closeEditor();renderChars()}

/* ================= Eröffnungs-Auswahl (Katalog → Weiß-Eröffnungen / Schwarz-Verteidigungen) ================= */
const LINES=DATA.flatMap(d=>d.lines.map(l=>({l,g:d.label})));
const nmF=x=>(l)=>l.name.includes(x),grpF=k=>(l,g)=>g==k;
const PREFS={w:[['Italienisch',nmF('Italienisch')],['Spanisch',nmF('Spanisch')],['Schottisch',nmF('Schottisch')],['Vierspringerspiel',nmF('Vierspringer')],['Königsgambit',nmF('Königsgambit')],['Wiener Partie',nmF('Wiener')],
  ['Damengambit',(l,g)=>g=='1.d4'&&l.uci[1]&&l.uci[1].startsWith('d7d5')&&l.uci[2]&&l.uci[2].startsWith('c2c4')],['Katalanisch',nmF('Katalanisch')],['London-System',nmF('London')],['Trompowsky',nmF('Trompowsky')],
  ['Königsbauer (1.e4) allgemein',grpF('1.e4')],['Damenbauer (1.d4) allgemein',grpF('1.d4')],['Réti (1.Sf3)',grpF('1.Sf3')],['Englisch (1.c4)',grpF('1.c4')],['Königsfianchetto (1.g3)',grpF('1.g3')],
  ['Larsen (1.b3)',grpF('1.b3')],['Bird (1.f4)',grpF('1.f4')],['Van-Geet (1.Sc3)',grpF('1.Sc3')],['Polnisch (1.b4)',grpF('1.b4')],['Grob (1.g4)',grpF('1.g4')]],
 b:[['Sizilianisch',nmF('Sizilianisch (')],['Französisch',nmF('Französisch (')],['Caro-Kann',nmF('Caro-Kann')],['Skandinavisch',nmF('Skandinavisch')],['Pirc',nmF('Pirc')],['Modern',l=>l.name=='Modern'||l.name=='Modern gegen d4'],
  ['Aljechin',nmF('Aljechin')],['Nimzowitsch-Verteidigung',nmF('Nimzowitsch')],['Owen-Verteidigung',nmF('Owen')],['Philidor',nmF('Philidor')],['Russisch (Petrow)',nmF('Russisch')],['Offene Spiele (1…e5)',(l,g)=>g=='1.e4'&&l.uci[1].startsWith('e7e5')],
  ['Nimzo-Indisch',nmF('Nimzo-Indisch')],['Damenindisch',nmF('Damenindisch')],['Königsindisch',l=>l.name=='Königsindisch'],['Grünfeld',nmF('Grünfeld')],['Benoni',l=>l.name=='Benoni'||l.name=='Altbenoni'],['Benko-Gambit',nmF('Benko')],
  ['Damengambit abgelehnt',nmF('Damengambit abgelehnt')],['Damengambit angenommen',nmF('Damengambit angenommen')],['Slawisch',nmF('Slawisch')],['Albin-Gegengambit',nmF('Albin')],['Tschigorin',nmF('Tschigorin')],
  ['Holländisch',nmF('Holländisch (')],['Altindisch',nmF('Altindisch')],['Englund-Gambit',nmF('Englund')],['From-Gambit',nmF('From-Gambit')]]};
const PREF_ALL=[...PREFS.w,...PREFS.b];
function normPref(p){if(PREF_ALL.some(([k])=>k==p))return p;const k=PREF_ALL.find(([k])=>k.startsWith(p)||p.startsWith(k.split(' ')[0]));return k?k[0]:p}
function prefLines(prefs){const out=new Set();(prefs||[]).forEach(p=>{const e=PREF_ALL.find(([k])=>k==normPref(p));LINES.forEach(({l,g})=>{if(e?e[1](l,g):l.name.includes(p))out.add(l)})});return[...out]}
function renderPrefChips(id,col,sel){const set=new Set((sel||[]).map(normPref)),list=PREFS[col].map(([k])=>k);const extra=[...set].filter(x=>!list.includes(x));
 $(id).innerHTML=[...list,...extra].map(k=>`<button type="button" class="chip pch${set.has(k)?' on':''}" data-p="${esc(k)}">${esc(k)}</button>`).join('');
 $(id).querySelectorAll('.pch').forEach(b=>b.onclick=()=>b.classList.toggle('on'))}
function prefChipsVal(id){return[...$(id).querySelectorAll('.pch.on')].map(b=>b.dataset.p)}
/* Lieblingsvarianten der eingebauten Gegner auf die Auswahlnamen umstellen */
CHARS.forEach(c=>{c.ow=(c.ow||[]).map(normPref);c.ob=(c.ob||[]).map(normPref)});
function charBook(c){
 const h=game.history({verbose:true}).map(m=>m.from+m.to),prefs=side=='w'?c.ob:c.ow,cands=[];
 prefLines(prefs).forEach(l=>{if(l.uci.length<=h.length)return;if(h.every((u,i)=>l.uci[i].slice(0,4)==u))cands.push(l)});
 if(!cands.length)return null;const l=cands[Math.floor(Math.random()*cands.length)];return{u:l.uci[h.length],l};
}

/* ================= Hauptreiter: Lernen | Üben | Spielen ================= */
/* Fünf Bereiche: Heute · Trainieren (Eröffnungen, Taktik, Endspiele, eigene Partien, Gegner) · Spielen · Reise · Profil */
const TABS={heute:['heute'],train:['study','training','auto','man','taktik','endspiel','game','gegner'],spielen:['spiel'],held:['held','mini'],trainer:['coach']};
const LVIEWS=['auto','man','taktik','endspiel'],UVIEWS=['game','gegner'];
const tabOf=v=>Object.keys(TABS).find(t=>TABS[t].includes(v))||'train';
const EXTM=['study','prep','tactic','endg','match'];
function extG(){return mode==='study'?STUDY.g:mode=='prep'?PR.g:mode=='tactic'?(TC.vg||TC.g):mode=='endg'?EG.g:mode=='match'?MT.g:null}
function subSel(){
 const k=view=='auto'||view=='man'?'open':view;
 document.querySelectorAll('.tsub button').forEach(b=>b.classList.toggle('on',(b.dataset.l||b.dataset.u)==k));
}
function goTab(t){let v;if(t=='train')v='training';else if(t=='heute')v='heute';else if(t=='trainer')v='coach';else if(t=='held')v='held';else if(t=='lernen'){v=ls.get('ot-lsub','open');if(v=='open')v=ls.get('ot-openmode','auto')=='man'?'man':'auto'}else if(t=='ueben')v=ls.get('ot-usub','game');else v='spiel';if(v!=view)guard(()=>setView(v))}
document.querySelectorAll('.tsub button').forEach(b=>b.onclick=()=>{
 if(b.dataset.u){const v=b.dataset.u;ls.set('ot-usub',v);if(v!=view)guard(()=>setView(v));return}
 let v=b.dataset.l;if(v=='taktik'){try{TC.own=null}catch(e){stErr(e)}}ls.set('ot-lsub',v);if(v=='open')v=ls.get('ot-openmode','auto')=='man'?'man':'auto';if(v!=view)guard(()=>setView(v))});
function infoBlocks(v){[...$('info').children].forEach(el=>{const vw=(el.dataset.vw||'auto man').split(' ');el.classList.toggle('hide',!vw.includes(v))})}
function extRow(a,b,primary='b'){
 $('prepb').classList.remove('hide');$('prepa').classList.remove('hide')
 $('prepa').classList.toggle('pri',primary==='a')
 $('prepb').classList.toggle('pri',primary==='b')
 $('preprow').classList.remove('hide');$('prepa').textContent=a;$('prepb').textContent=b;const sh=$('prepshare');if(sh){sh.classList.toggle('hide',!(mode=='tactic'&&window.__SERVER));sh.onclick=()=>{try{soShareOpen()}catch(e){stErr(e)}}}}
$('prepa').onclick=()=>{if(mode==='study')return studyA();if(mode=='match')mtResign();else if(mode=='prep')prepA();else if(mode=='tactic')tacA();else if(mode=='endg')endA()};
$('prepb').onclick=()=>{if(mode==='study')return studyNext();if(mode=='match')mtCopy();else if(mode=='prep')prepB();else if(mode=='tactic')tacB();else if(mode=='endg')endB()};
function extEnter(m){if(m!='tactic')$('tacrate').classList.add('hide');mode=m;reqId++;thinking=false;busy=false;game=null;sel=null;hintSq=errSq=null;
 ['colrow','drillrow','playrow','promo','nav'].forEach(x=>$(x).classList.add('hide'));$('confirm').classList.add('hide');msg('');trace('')}
function extArrows(){return mode=='prep'?prepArrows():mode=='tactic'?tacArrows():mode=='endg'?endArrows():[]}
function extTap(n){if(mode==='study')return studyTap(n);if(mode=='match')return mtTap(n);if(mode=='prep')prepTap(n);else if(mode=='tactic')tacTap(n);else if(mode=='endg')endTap(n)}
function extCard(){if(mode==='study')return studyCard();if(mode!='tactic')$('tacrate').classList.add('hide');if(mode=='match')return mtCard();if(mode=='prep')prepCard();else if(mode=='tactic')tacCard();else if(mode=='endg')endCard()}
function extSel(n){const g=extG(),p=g.get(n);if(p&&p.color==g.turn()){sel=sel==n?null:n;draw();return null}if(!sel)return null;const mv=g.moves({square:sel,verbose:true}).find(m=>m.to==n);if(!mv){sel=null;draw();return null}const u=sel+n+(mv.promotion?'q':'');sel=null;return{u,mv}}
function weighted(list){const tot=list.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot;for(const[u,w]of list){r-=w;if(r<=0)return u}return list[0][0]}
function mvUci(g,u){return g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})}
function uciSan(g,u){const t=new Chess(g.fen());const m=mvUci(t,u);return m?m.san:u}

/* ================= Üben → Gegner: Vorbereitung und Trainings ================= */
const PR={c:null,data:null,g:new Chess(),redo:[],mode:'explore',drill:null,q:null};
function prepKey(g){const f=g.fen().split(' ');if(f[3]!='-'&&!g.moves({verbose:true}).some(m=>m.flags.includes('e')))f[3]='-';return f.slice(0,4).join(' ')}
function pseudoBook(c){const me={},opp={};
 [['w',c.ow],['b',c.ob]].forEach(([col,prefs])=>prefLines(prefs||[]).forEach(l=>{const g=new Chess();
  for(const u of l.uci){const k=prepKey(g);if(g.turn()==col){(me[k]=me[k]||{})[u]=(me[k][u]||0)+1}else{const o=(opp[k]=opp[k]||{});o[u]=o[u]||[0,0];o[u][0]++;o[u][1]+=.5}if(!mvUci(g,u))break}}));
 return{me,opp}}
function gegnerList(){return allOpp().filter(c=>!c.bot||c.status=='ready')}
function renderGegner(){
 const all=allOpp(),bots=all.filter(c=>c.bot),cust=all.filter(c=>c.custom),built=all.filter(c=>!c.bot&&!c.custom),fav=all.filter(c=>FAVS.has(c.id)&&(!c.bot||c.status=='ready'));
 const opt=c=>`<option value="${c.id}"${c.bot&&c.status!='ready'?' disabled':''}${PR.c&&PR.c.id==c.id?' selected':''}>${esc(c.e)} ${esc(c.n)}${c.elo?' (≈'+c.elo+')':''}${c.bot&&c.status!='ready'?(c.status=='error'?' – Fehler':` – wird gebaut ${c.progress||0} %`):''}</option>`;
 $('gsel').innerHTML=(fav.length?`<optgroup label="Favoriten">${fav.map(opt).join('')}</optgroup>`:'')+(bots.length?`<optgroup label="Nachgebaute Spieler">${bots.map(opt).join('')}</optgroup>`:'')+(cust.length?`<optgroup label="Eigene Gegner">${cust.map(opt).join('')}</optgroup>`:'')+`<optgroup label="Eingebaute Gegner">${built.map(opt).join('')}</optgroup>`;
 if(PR.c)$('gsel').value=PR.c.id;
 renderTrainList();
}
function gstat(){try{return JSON.parse(ls.get('ot-gt-'+(PR.c&&PR.c.id),'{}'))||{}}catch(e){return{}}}
function gstatAdd(k,ok){const s=gstat(),e=s[k]||{ok:0,n:0};e.n++;if(ok)e.ok++;s[k]=e;ls.set('ot-gt-'+PR.c.id,JSON.stringify(s))}
function hasCol(col){if(!PR.data)return false;const me=PR.data.book.me||{};return Object.keys(me).some(k=>k.split(' ')[1]==col)}
function renderTrainList(){
 if(!PR.c){$('gtrain').innerHTML='';return}
 const c=PR.c,s=gstat(),st=k=>s[k]&&s[k].n?`<small>${s[k].ok}/${s[k].n} richtig</small>`:'',ms=(PR.data&&PR.data.profile&&PR.data.profile.analysis&&PR.data.profile.analysis.mistakes)||[];
 const cur=PR.drill?'drill':PR.mode=='quiz'?'quiz:'+PR.q.col:PR.mode=='rep'?'rep:'+PR.q.my:PR.mode;
 const sx=(a,b)=>[s[a]&&s[a].n?`Lernen ${s[a].ok}/${s[a].n}`:'',s[b]&&s[b].n?`Üben ${s[b].ok}/${s[b].n}`:''].filter(Boolean).join(' · ');
 const bt=(k,t)=>`<button class="btn tl sm${k==cur?' on':''}" data-t="${k}">${t}</button>`;
 const grp=(t,sub,btns,ex)=>`<div class="trow"><div class="tgh"><b>${t}</b><small>${esc(sub)}${ex?' · '+ex:''}</small></div><div class="tgb">${btns}</div></div>`;
 $('gtrain').innerHTML=
  '<div class="tbox">'+(hasCol('w')?grp('Seine Eröffnungen','er Weiß',bt('quiz:w','Lernen')+bt('rep:b','Üben'),sx('quiz:w','rep:b')):'')+
  (hasCol('b')?grp('Seine Verteidigungen','er Schwarz',bt('quiz:b','Lernen')+bt('rep:w','Üben'),sx('quiz:b','rep:w')):'')+
  (c.bot?grp('Seine Fehler',ms.length?`${ms.length} Stellungen`:'Bot neu bauen',bt('drill','Bestrafen')):'')+'</div>'+
  `<p class="hint tgx">Lernen: Du tippst, was ${esc(c.n)} spielt. · Üben: Du spielst gegen sein Repertoire.</p>`;
 $('gtrain').querySelectorAll('.tl').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(k=='trainer'){openTrainer();return}if(k=='explore')prepExplore();else if(k.startsWith('quiz'))startQuiz(k.split(':')[1]);else if(k.startsWith('rep'))startRep(k.split(':')[1]);else if(k=='drill')startPdrill();renderGegner();window.scrollTo({top:0,behavior:'smooth'})});
}
async function openPrep(id){
 const c=gegnerList().find(x=>x.id==id)||gegnerList()[0];if(!c)return;
 PR.c=c;PR.greet=1;PR.data=null;PR.g=new Chess();PR.redo=[];PR.mode='explore';PR.drill=null;PR.q=null;if(c.id==id)ls.set('ot-gegner',c.id);
 extEnter('prep');flip=side=='b';extRow('Trainer fragen','Spielen ab hier');$('nav').classList.remove('hide');
 draw();renderGegner();renderPrepInfo();
 if(c.bot){try{PR.data=await api(`/api/bots/${c.bot}/prep`)}catch(e){$('prepinfo').innerHTML=`<p class="hint">Vorbereitung nicht verfügbar: ${esc(e.message)}</p>`;return}}
 else PR.data={profile:null,book:pseudoBook(c)};
 if(mode!='prep'||PR.c!==c)return;draw();renderGegner();renderPrepInfo();log('Vorbereitung',`gegen ${c.n} geöffnet`);
}
function prepExplore(){PR.greet=1;PR.mode='explore';PR.drill=null;PR.q=null;PR.g=new Chess();PR.redo=[];hintSq=null;sel=null;flip=side=='b';extRow('Trainer fragen','Spielen ab hier');$('nav').classList.remove('hide');draw()}
function hisCol(){return PR.mode=='quiz'?PR.q.col:PR.mode=='rep'?PR.q.his:(side=='w'?'b':'w')}
function bookStats(g,his){
 if(!PR.data)return null;const k=prepKey(g),b=PR.data.book;
 if(his){const c=(b.me||{})[k];if(!c)return null;const tot=Object.values(c).reduce((a,x)=>a+x,0);return{his:true,tot,list:Object.entries(c).map(([u,n])=>({u,n,p:n/tot})).sort((a,b)=>b.n-a.n)}}
 const c=(b.opp||{})[k];if(!c)return null;const tot=Object.values(c).reduce((a,x)=>a+x[0],0);
 return{his:false,tot,list:Object.entries(c).map(([u,x])=>({u,n:x[0],p:x[0]/tot,score:x[0]?x[1]/x[0]:null})).sort((a,b)=>b.n-a.n)};
}
function prepStats(){return bookStats(PR.g,PR.g.turn()==hisCol())}
function prepArrows(){
 if(PR.drill){const d=PR.drill,x=d.list[d.i];if(!x)return[];return d.state=='show'||d.state=='ok'?[['b',x.refute.slice(0,4)]]:[]}
 if(PR.mode=='quiz'||PR.mode=='rep'){const q=PR.q;return q.arrow?[[q.arrowK||'b',q.arrow.slice(0,4)]]:[]}
 const st=prepStats();if(!st)return[];return st.list.slice(0,4).map(m=>[st.his?'x':'b',m.u.slice(0,4),Math.max(.06,.22*m.p)])}
function prepCard(){
 const c=PR.c,g=PR.g,h=g.history();if(!c)return;
 if(CO.chat&&(PR.mode!='explore'||PR.drill||CO.cfen!=g.fen()))coSay('');
 $('otitle').textContent=`${c.e} ${c.n}`;$('oprogtx').textContent=h.length?`Zug ${Math.ceil(h.length/2)}`:'';$('otrack').innerHTML='';
 let num='',lb='',sd='',tx='';
 if(h.length){const i=h.length-1;num=`${Math.floor(i/2)+1}${i%2?'…':'.'}`;lb=de(h[i])}else lb='Startstellung';
 if(PR.drill){drillCard();return}
 if(PR.mode=='quiz'||PR.mode=='rep'){const q=PR.q;sd=q.n?(PR.mode=='quiz'?`Runde: ${q.ok}/${q.n}`:`Richtig: ${q.ok}/${q.n}`):'';
  if(CO.on){const co=coach();let t=q.msg||'';
   if(q.k=='ask')t=PR.mode=='quiz'?esc(co.qz.replace('{n}',c.n)):t.replace('Dein Zug.',esc(co.rp));
   if(q.k=='ok')t=esc(coPick(co.pr))+' '+t;
   if(PR.mode=='rep'&&!q.n&&q.title)t=esc(q.title)+'<br>'+t;
   tx=t?coBubHTML(t,q.k=='ok'?'praise':q.k=='bad'?'crit':''):''}
  else tx=(q.title?`<b>${esc(q.title)}</b><br>`:'')+(q.k=='ok'&&PR.mode=='quiz'?'Richtig! ':'')+(q.msg||'');
  $('onum').textContent=num;$('olabel').textContent=lb;$('oside').textContent=sd;$('otext').innerHTML=tx;
  extRow(q.state=='end'?'—':q.state=='show'||q.state=='ok'?'Tipp':q.hinted?'Lösung':'Tipp',q.state=='end'?'Neue Runde':q.state=='show'?'Weiter':'Neue Runde');$('prepa').disabled=q.state!='try';return}
 $('prepa').disabled=false;
 if(h.length)PR.greet=0;
 if(!PR.data)tx='Lade Daten …';
 else{const st=prepStats(),his=g.turn()==hisCol();sd=his?c.n:'Du';
  if(!st)tx=his?`Hier hat ${esc(c.n)} keine Partien mehr – ab hier spielt sein Bot nach Gefühl.`:'Dazu gibt es in seinen Partien keine Daten. Zieh selbst auf dem Brett.';
  else if(st.his)tx=`${esc(c.n)} spielt hier${c.bot?` (${st.tot} Partien)`:''}: `+st.list.slice(0,5).map(m=>`<button class="pmv" data-u="${m.u}">${esc(de(uciSan(g,m.u)))} <small>${Math.round(m.p*100)} %</small></button>`).join(' ');
  else tx=coPrepHTML(c,`${c.bot?` (${st.tot} Partien)`:''}: `+st.list.slice(0,5).map(m=>`<button class="pmv" data-u="${m.u}">${esc(de(uciSan(g,m.u)))} <small>${c.bot?`${m.n}× · er holte ${Math.round((m.score||0)*100)} %`:''}</small></button>`).join(' '),'<br><small>Oder zieh selbst auf dem Brett.</small>')}
 if(PR.greet&&PR.data)tx=prepGreet()+(CO.on&&tx&&!/^<p/.test(tx)?`<p class="pmoves">${tx}</p>`:tx);
 else if(CO.on&&tx&&!/^<p/.test(tx))tx=`<p class="pmoves">${tx}</p>`;
 if(CO.on&&tx){const co=coach(),ask=SAMPLE&&PR.data?`<div class="coask pq"><input id="pqin" placeholder="Frag ${esc(co.n)} …" autocomplete="off"><button class="btn" id="pqgo">Fragen</button></div><button type="button" class="pqx" id="pqx">Erklär mir die Züge</button>`:'';
  const here=h.length?`<button type="button" class="btn pri pqplay" id="pqplay">Ab hier gegen ${esc(c.n)} spielen</button>`:'';
  tx=`<div class="cobub one" data-ui="flush-left"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b>${tx}${here}${ask}</div></div>`}
 $('onum').textContent=num;$('olabel').textContent=lb;$('oside').textContent=sd;$('otext').innerHTML=tx;
 bindGreet();
 $('otext').querySelectorAll('.pmv').forEach(b=>b.onclick=e=>{e.stopPropagation();prepPush(b.dataset.u)});
 {const qi=$('pqin'),go=()=>{const q=(qi.value||'').trim();if(q)coChat(q)};if(qi){qi.onkeydown=e=>{if(e.key=='Enter')go()};$('pqgo').onclick=go;
  $('pqx').onclick=()=>coChat(`Erklär mir kurz die Idee hinter den Zügen, die gegen ${PR.c.n} hier gespielt werden, und worauf ich achten muss.`)}}
 extRow('Trainer fragen','Spielen ab hier');
 if(CO.on&&PR.data){$('preprow').classList.add('hide');if($('pqplay'))$('pqplay').onclick=e=>{e.stopPropagation();prepB()}}
}
function prepPush(u){if(mvUci(PR.g,u)){PR.redo=[];sel=null;draw()}}
function prepTap(n){
 if(PR.drill){pdrillTap(n);return}
 if(PR.mode=='quiz'){quizTap(n);return}if(PR.mode=='rep'){repTap(n);return}
 const r=extSel(n);if(r)prepPush(r.u);
}
function prepNav(d){if(PR.mode!='explore')return true;if(d<0){const m=PR.g.undo();if(m)PR.redo.push(m)}else{const m=PR.redo.pop();if(m)PR.g.move(m)}sel=null;draw();return true}
function prepA(){if(PR.drill){drillA();return}if(PR.mode=='quiz')quizA();else if(PR.mode=='rep')repA();else coChat()}
function prepB(){
 if(PR.drill){drillB();return}
 if(PR.mode=='quiz'){if(PR.q.state=='show'){PR.q.state='wait';quizAdvance(PR.q.shown);return}startQuiz(PR.q.col);return}
 if(PR.mode=='rep'){startRep(PR.q.my);return}
 const moves=PR.g.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
 spGuard(()=>{SP.c=PR.c.id;ls.set('ot-char',SP.c);SP.startMoves=moves;setView('spiel')});
}
/* --- Seine Züge lernen (Quiz) --- */
function startQuiz(col){PR.drill=null;PR.mode='quiz';PR.g=new Chess();PR.redo=[];PR.q={col,state:'wait',hinted:false,msg:'',ok:0,n:0,title:`Was spielt ${PR.c.n} hier?`};flip=col=='b';hintSq=null;$('nav').classList.add('hide');draw();setTimeout(quizStep,300)}
function quizStep(){
 const q=PR.q,g=PR.g;if(PR.mode!='quiz'||PR.q!==q)return;q.arrow=null;
 if(g.turn()!=q.col){const o=bookStats(g,false);if(!o||!o.list.length){quizEnd('Hier enden die Partien gegen ihn.');return}
  const u=weighted(o.list.map(m=>[m.u,m.n]));setTimeout(()=>{if(PR.q!==q)return;mvUci(g,u);draw();quizStep()},450);return}
 const st=bookStats(g,true);if(!st||st.tot<(PR.c.bot?2:1)){quizEnd(`Ab hier hat ${PR.c.n} zu wenige Partien – Runde geschafft.`);return}
 q.state='try';q.k='ask';q.hinted=false;q.counted=false;q.msg=`${g.turn()=='w'?'Weiß':'Schwarz'} (${esc(PR.c.n)}) ist am Zug. Tippe seinen Lieblingszug.`;hintSq=null;draw();
}
function quizEnd(t){const q=PR.q;q.state='end';q.k='end';q.arrow=null;q.msg=`${esc(t)}<br><b>${q.ok} von ${q.n}</b> richtig erkannt.`;gstatAdd('quiz:'+q.col,q.n&&q.ok/q.n>=.7);renderTrainList();draw()}
function quizTap(n){
 const q=PR.q;if(q.state!='try')return;const r=extSel(n);if(!r)return;
 const st=bookStats(PR.g,true),f=st.list.find(m=>m.u.slice(0,4)==r.u.slice(0,4)),top=st.list[0],san=de(r.mv.san);
 if(!q.counted){q.n++;q.counted=true}
 if(f&&(f.p>=.2||f===top)){q.ok+=q.hinted?0:1;q.state='ok';q.k='ok';hintSq=null;q.msg=`<b>${esc(san)}</b> spielt er in ${Math.round(f.p*100)} %${f!==top?` – noch häufiger: ${esc(de(uciSan(PR.g,top.u)))} (${Math.round(top.p*100)} %)`:''}.`;mvUci(PR.g,r.u);draw();setTimeout(()=>{if(PR.q===q){q.state='wait';quizStep()}},900);return}
 q.k='bad';q.msg=`${esc(san)} spielt er ${f?`nur in ${Math.round(f.p*100)} %`:'hier nie'}. Versuch es nochmal oder nimm einen Tipp.`;draw();coFly('nachdenklich',r.u.slice(2,4),{text:f?L2('Spielt er selten – nochmal?','He rarely plays that – again?'):L2('Spielt er nie – nochmal?','He never plays that – again?')});
}
function quizA(){const q=PR.q;if(q.state!='try')return;const top=bookStats(PR.g,true).list[0];
 if(!q.hinted){q.hinted=true;q.k='hint';hintSq=top.u.slice(0,2);q.msg='Tipp: Diese Figur zieht er am häufigsten.';draw();return}
 if(!q.counted){q.n++;q.counted=true}q.state='show';q.k='show';hintSq=null;q.arrow=top.u;q.arrowK='x';q.shown=top.u;q.msg=`Er spielt hier meist <b>${esc(de(uciSan(PR.g,top.u)))}</b> (${Math.round(top.p*100)} %).`;draw()}
function quizAdvance(u){hintSq=null;PR.q.arrow=null;mvUci(PR.g,u);draw();setTimeout(quizStep,300)}
/* --- Eigene Eröffnung/Verteidigung gegen seine Züge üben --- */
function startRep(my){PR.drill=null;PR.mode='rep';PR.g=new Chess();PR.redo=[];PR.q={my,his:my=='w'?'b':'w',state:'wait',hinted:false,msg:'',ok:0,n:0,title:my=='w'?`Du eröffnest – ${PR.c.n} verteidigt wie in seinen Partien.`:`${PR.c.n} eröffnet wie in seinen Partien – du antwortest.`};flip=my=='b';hintSq=null;$('nav').classList.add('hide');draw();setTimeout(repStep,300)}
function repStep(){
 const q=PR.q,g=PR.g;if(PR.mode!='rep'||PR.q!==q)return;q.arrow=null;
 if(g.history().length>=24){repEnd('Stark – 12 Züge gegen seine Lieblingswege geschafft.');return}
 if(g.turn()==q.his){const st=bookStats(g,true);if(!st||!st.list.length){repEnd(`Ab hier hat ${PR.c.n} keine Partien mehr – Runde geschafft.`);return}
  const u=weighted(st.list.map(m=>[m.u,m.n]));setTimeout(()=>{if(PR.q!==q)return;const m=mvUci(g,u);q.lastHis=m&&m.san;draw();repStep()},500);return}
 q.state='try';q.k='ask';q.hinted=false;q.counted=false;q.msg=(q.lastHis?`${esc(PR.c.n)} spielt <b>${esc(de(q.lastHis))}</b>. `:'')+'Dein Zug.';hintSq=null;draw();
}
function repEnd(t){const q=PR.q;q.state='end';q.k='end';q.msg=`${esc(t)}<br><b>${q.ok} von ${q.n}</b> Zügen ohne Hilfe richtig.`;gstatAdd('rep:'+q.my,q.n&&q.ok/q.n>=.8);renderTrainList();draw()}
function repExpected(){
 const q=PR.q,h=PR.g.history({verbose:true}).map(m=>m.from+m.to),pre=u=>h.every((x,i)=>u[i]&&u[i].slice(0,4)==x);
 const rl=REP.filter(r=>r.side==q.my&&pre(r.line.uci)&&r.line.uci.length>h.length);
 if(rl.length)return{src:'rep',all:rl.map(r=>r.line.uci[h.length].slice(0,4)),u:rl[0].line.uci[h.length],name:rl[0].line.name};
 const th=LINES.filter(({l})=>pre(l.uci)&&l.uci.length>h.length);
 if(th.length)return{src:'theory',all:[...new Set(th.map(x=>x.l.uci[h.length].slice(0,4)))],u:th[0].l.uci[h.length],lines:th};
 return{src:'sf'};
}
async function repTap(n){
 const q=PR.q;if(q.state!='try'||q.busy)return;const r=extSel(n);if(!r)return;
 if(!q.counted){q.n++;q.counted=true}
 const ex=repExpected(),u4=r.u.slice(0,4),san=de(r.mv.san);
 const ok=t=>{q.ok+=q.hinted?0:1;q.state='ok';q.k='ok';hintSq=null;q.arrow=null;q.msg=t;mvUci(PR.g,r.u);draw();setTimeout(()=>{if(PR.q===q){q.state='wait';repStep()}},800)};
 if(ex.src=='rep'){if(ex.all.includes(u4))return ok(`✓ <b>${esc(san)}</b> – so steht es in deinem Repertoire (${esc(ex.name)}).`);
  q.k='bad';q.msg=`In deinem Repertoire (${esc(ex.name)}) spielst du hier etwas anderes. Nochmal?`;draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2('Nicht dein Repertoire – nochmal?','Not your repertoire – again?')});return}
 if(ex.src=='theory'&&ex.all.includes(u4)){const l=ex.lines.find(x=>x.l.uci[PR.g.history().length].slice(0,4)==u4);return ok(`✓ <b>${esc(san)}</b> – Theorie (${esc(l?l.l.name:'Katalog')}).`)}
 q.busy=true;q.k='';q.msg='Ich prüfe deinen Zug …';draw();
 const t=new Chess(PR.g.fen());mvUci(t,r.u);const me=PR.g.turn(),a=await evalPos(PR.g.fen(),400),e=await evalPos(t.fen(),400);q.busy=false;
 if(!e||e.src=='keine'){q.msg='Konnte den Zug nicht prüfen – bitte nochmal.';draw();return}
 if(pov(a,me)-pov(e,me)<0.08)return ok(`✓ <b>${esc(san)}</b> – kein Katalogzug, aber laut Stockfish gut (${fmtEval(e)}).`);
 q.k='bad';q.msg=`${esc(san)} ist schwächer (${fmtEval(e)}). Nochmal oder Tipp?`;draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${san} ist schwächer – nochmal?`,`${r.mv.san} is weaker – again?`)});
}
async function repA(){const q=PR.q;if(q.state!='try')return;const ex=repExpected();let u=ex.u;
 if(!u){q.msg='Frage Stockfish …';draw();const a=await evalPos(PR.g.fen(),500);u=a&&a.best}
 if(!u)return;if(!q.hinted){q.hinted=true;q.k='hint';hintSq=u.slice(0,2);q.msg='Tipp: Diese Figur ziehen.';draw();return}
 q.state='show';q.k='show';hintSq=null;q.arrow=u;q.arrowK='b';q.msg=`Lösung: <b>${esc(de(uciSan(PR.g,u)))}</b>${ex.src=='rep'?' (dein Repertoire)':ex.src=='theory'?' (Theorie)':' (Stockfish)'}. Zieh ihn auf dem Brett.`;q.state='try';q.counted=true;draw()}
/* --- Seine Fehler bestrafen --- */
function startPdrill(){const ms=(PR.data&&PR.data.profile&&PR.data.profile.analysis&&PR.data.profile.analysis.mistakes)||[];PR.mode='drill';PR.drill={list:ms,i:0,state:'try',hinted:false,msg:'',ok:0};$('nav').classList.add('hide');pdLoad()}
function pdLoad(){const d=PR.drill,x=d.list[d.i];d.state='try';d.hinted=false;d.msg='';hintSq=null;sel=null;if(x){PR.g=new Chess(x.fen);flip=PR.g.turn()=='b'}draw()}
function drillCard(){const c=PR.c,d=PR.drill,x=d.list[d.i];let num='',lb,sd='',tx;
 if(!x){lb='Keine Fehlerstellungen';tx='Für diesen Gegner sind noch keine Fehlerstellungen gespeichert. Baue ihn unten neu, dann sammelt der Server sie bei der Analyse.'}
 else{num=`${d.i+1}/${d.list.length}`;lb=d.state=='ok'?'Richtig!':d.state=='show'?'Lösung':'Bestrafe seinen Fehler';sd={eroeffnung:'Eröffnung',mittelspiel:'Mittelspiel',endspiel:'Endspiel'}[x.ph]||'';
  tx=`In einer echten Partie spielte ${esc(c.n)} hier <b>${esc(de(x.san||'?'))}</b> (Verlust ≈ ${x.loss} % Gewinnchance)${x.best?`; besser war ${esc(de(x.best))}`:''}. `+
   (d.state=='ok'?`Genau: <b>${esc(de(uciSan(new Chess(x.fen),x.refute)))}</b> nutzt das aus.`:d.state=='show'?`Die Strafe wäre <b>${esc(de(uciSan(new Chess(x.fen),x.refute)))}</b>.`:'Finde den Zug, der das ausnutzt.')+(d.msg?`<br><small>${esc(d.msg)}</small>`:'')}
 $('onum').textContent=num;$('olabel').textContent=lb;$('oside').textContent=sd;$('otext').innerHTML=CO.on?coBubHTML(tx,d.state=='ok'?'praise':''):tx;
 extRow(d.state=='try'?(d.hinted?'Lösung':'Tipp'):'Nochmal',x&&d.i+1<d.list.length?'Weiter':'Fertig');$('prepa').disabled=!x}
async function pdrillTap(n){
 const d=PR.drill,x=d.list[d.i];if(!x||d.state!='try'||d.busy)return;const r=extSel(n);if(!r)return;
 if(r.u.slice(0,4)==x.refute.slice(0,4)){d.state='ok';if(!d.hinted)gstatAdd('drill',true);PR.g=new Chess(x.fen);mvUci(PR.g,r.u);draw();coFly(d.hinted?'stolz':'begeistert',r.u.slice(2,4),{text:L2('Bestraft!','Punished!')});return}
 d.busy=true;d.msg='Prüfe deinen Zug …';draw();
 const me=PR.g.turn(),t=new Chess(x.fen);mvUci(t,r.u);const a=await evalPos(x.fen,400),e=await evalPos(t.fen(),400);d.busy=false;
 if(!e||e.src=='keine'){d.msg='Konnte den Zug nicht prüfen – bitte nochmal.';draw();return}
 if(pov(a,me)-pov(e,me)<0.08){d.state='ok';if(!d.hinted)gstatAdd('drill',true);d.msg=`Auch gut (${fmtEval(e)}).`;PR.g=t;draw();return}
 d.msg=`${de(r.mv.san)} reicht nicht (${fmtEval(e)}). Nochmal?`;draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${de(r.mv.san)} reicht nicht – nochmal?`,`${r.mv.san} isn't enough – again?`)});
}
function drillA(){const d=PR.drill,x=d.list[d.i];if(!x)return;if(d.state!='try'){pdLoad();return}
 if(!d.hinted){d.hinted=true;hintSq=x.refute.slice(0,2);d.msg='Tipp: Diese Figur zieht.';draw();return}
 d.state='show';d.msg='';hintSq=null;gstatAdd('drill',false);renderTrainList();draw()}
function drillB(){const d=PR.drill;if(d.i+1<d.list.length){d.i++;pdLoad();return}prepExplore();renderTrainList()}
/* --- Profil-Infos --- */
function renderPrepInfo(){
 const c=PR.c;if(!c){$('prepinfo').innerHTML='';return}const P=PR.data&&PR.data.profile;
 let h='';
 if(!PR.data){$('prepinfo').innerHTML=h+'<p class="hint">Lade Profil …</p>';return}
 if(P){const A=P.analysis||{},R=A.rates||{},ph=A.phases||{},pct=x=>(Math.round((x||0)*1000)/10).toLocaleString('de-DE')+' %';
  h+=`<p>${esc(P.desc||'')}</p>`;
  const fav=(l,t)=>l&&l.length?`<p><b>${t}:</b> ${l.map(([n,p])=>`${esc(n)} (${p} %)`).join(', ')}</p>`:'';
  h+=fav(P.fav_w,'Als Weiß')+fav(P.fav_b,'Als Schwarz');
  if(A.moves){h+=`<h4>Fehlerprofil</h4><p class="hint">${A.analysed} Partien, ${A.moves} seiner Züge mit Stockfish geprüft</p><table class="ptab"><tr><th></th><th>Ungenau</th><th>Fehler</th><th>Patzer</th></tr>`+
   [['eroeffnung','Eröffnung'],['mittelspiel','Mittelspiel'],['endspiel','Endspiel']].filter(([k])=>ph[k]&&ph[k].n).map(([k,l])=>`<tr><td>${l}</td><td>${pct(ph[k].inacc)}</td><td>${pct(ph[k].mist)}</td><td>${pct(ph[k].blun)}</td></tr>`).join('')+
   `<tr class="tot"><td>Gesamt</td><td>${pct(R.inacc)}</td><td>${pct(R.mist)}</td><td>${pct(R.blun)}</td></tr></table>`;
   const S=A.style||{},bits=[];if(S.captures!=null)bits.push(`schlägt bei ${pct(S.captures)} seiner Züge`);if(S.checks!=null)bits.push(`gibt bei ${pct(S.checks)} Schach`);if(S.castle_ply)bits.push(`rochiert im Schnitt bei Halbzug ${S.castle_ply}`);
   if(bits.length)h+=`<h4>Stil</h4><p>${bits.join(' · ')}</p>`}}
 else{h+=`<p>${esc(c.d||'')}</p><p><b>Als Weiß:</b> ${esc((c.ow||[]).join(', ')||'–')}</p><p><b>Als Schwarz:</b> ${esc((c.ob||[]).join(', ')||'–')}</p><p class="hint">Eingebaute und eigene Gegner haben keine echten Partien – ihr Baum kommt aus ihren Lieblingseröffnungen im Katalog.</p>`}
 h+=`<h4>Gegen dein Repertoire</h4>${repVsHim()}`;
 $('prepinfo').innerHTML=h;
 bindRep($('prepinfo'));
}
function bindRep(el){el.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{PR.greet=0;const r=REP[+b.dataset.rep],n=+b.dataset.n;prepExplore();for(let i=0;i<n;i++)mvUci(PR.g,r.line.uci[i]);if(side!=r.side){side=r.side;flip=side=='b'}draw();renderTrainList();window.scrollTo({top:0,behavior:'smooth'})});
}
function prepSummary(){
 const c=PR.c,P=PR.data&&PR.data.profile,out=[],pc=x=>Math.round((x||0)*100);
 const fav=(l,o)=>l&&l.length?l.slice(0,2).map(([n,p])=>`${n} (${p} %)`).join(' oder '):(o||[]).slice(0,2).join(' oder ');
 const fw=P?fav(P.fav_w):fav(null,c.ow),fb=P?fav(P.fav_b):fav(null,c.ob);
 if(P&&P.desc)out.push(P.desc.replace(/\s+$/,'').replace(/([^.!?])$/,'$1.'));else if(c.d)out.push(c.d);
 if(fw)out.push(`Mit Weiß spielt er am liebsten ${fw}.`);if(fb)out.push(`Mit Schwarz greift er gern zu ${fb}.`);
 const A=P&&P.analysis;if(A&&A.moves){const ph=A.phases||{},L={eroeffnung:'in der Eröffnung',mittelspiel:'im Mittelspiel',endspiel:'im Endspiel'};
  const w=Object.keys(L).filter(k=>ph[k]&&ph[k].n).sort((a,b)=>(ph[b].mist+ph[b].blun)-(ph[a].mist+ph[a].blun))[0];
  if(w)out.push(`Die meisten Fehler macht er ${L[w]} – etwa ${pc(ph[w].mist+ph[w].blun)} % seiner Züge dort sind Fehler oder Patzer.`)}
 const dv=(document.createElement('div'));dv.innerHTML=repVsHim();const n=dv.querySelectorAll('[data-rep]').length;
 if(n)out.push(`In ${n==1?'einer deiner Linien':n+' deiner Linien'} weicht er von deinem Repertoire ab.`);
 return out.map(esc).join(' ');
}
function prepGreet(){
 renderPrepInfo();const c=PR.c,co=coach(),st=PR.greet,both=hasCol('w')&&hasCol('b');
 let q,btns;
 if(st==1){q=`Möchtest du seine Züge lernen oder gegen ihn üben?`;btns=[['l','Lernen',1],['u','Üben',0]]}
 else{q=`Wenn ${esc(c.n)} Weiß hat oder wenn er Schwarz hat?`;btns=[...(hasCol('w')?[['w',`${esc(c.n)} hat Weiß`,1]]:[]),...(hasCol('b')?[['b',`${esc(c.n)} hat Schwarz`,0]]:[]),['x','← Zurück',0]]}
 const body=`<p class="clamp">${st==1?esc(co.intro.replace('{n}',c.n))+' ':''}${st==1?prepSummary():''}</p>`.replace('<p class="clamp"></p>','')+
  `<p>${q}</p><div class="cobtns">${btns.map(([k,t,pri])=>`<button class="btn${pri?' pri':''}" data-cta="${k}">${t}</button>`).join('')}</div>`+
  (st==1?`<details class="cdet"><summary>Alle Zahlen</summary>${$('prepinfo').innerHTML}</details>`:'');
 return CO.on?body:`<div class="pgreet">${body}</div>`;
}
function bindGreet(){
 const el=$('otext');bindRep(el);
 el.querySelectorAll('[data-cta]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.cta;
  if(k=='l'||k=='u'){PR.gact=k;const cols=['w','b'].filter(hasCol);if(cols.length==1){go(cols[0]);return}PR.greet=2;draw();return}
  if(k=='x'){PR.greet=1;draw();return}go(k)});
 function go(his){PR.greet=0;if(PR.gact=='l')startQuiz(his);else startRep(his=='w'?'b':'w');renderGegner();window.scrollTo({top:0,behavior:'smooth'})}
}
function repVsHim(){
 if(!PR.data)return'';const me=PR.data.book.me||{};const out=[];
 REP.forEach((r,ri)=>{const g=new Chess(),his=r.side=='w'?'b':'w';let dev=null,seen=0;
  for(let i=0;i<r.line.uci.length;i++){if(g.turn()==his){const c=me[prepKey(g)];if(!c)break;seen++;const tot=Object.values(c).reduce((a,x)=>a+x,0),top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
    if(top[0].slice(0,4)!=r.line.uci[i].slice(0,4)){dev={i,u:top[0],p:Math.round(top[1]/tot*100),san:uciSan(g,top[0])};break}}
   mvUci(g,r.line.uci[i])}
  if(!seen&&!dev){out.push(`<li><b>${esc(r.line.name)}</b> (${r.side=='w'?'du Weiß':'du Schwarz'}): dazu gibt es keine Daten.</li>`);return}
  if(dev)out.push(`<li><b>${esc(r.line.name)}</b>: weicht ab – spielt meist <b>${Math.floor(dev.i/2)+1}${dev.i%2?'…':'.'}${esc(de(dev.san))}</b> (${dev.p} %). <button class="btn sm" data-rep="${ri}" data-n="${dev.i}">Ansehen</button></li>`);
  else out.push(`<li><b>${esc(r.line.name)}</b>: folgt der Hauptvariante, soweit die Daten reichen.</li>`)});
 return`<ul class="replist">${out.join('')}</ul>`;
}
/* --- Trainer-Chat --- */
const TS={msgs:[],busy:false,mode:'prep'};
const tGame=()=>TS.mode=='play'?game:PR.g;
const tKey=()=>TS.mode=='play'?'play:'+(game?game.fen():''):prepKey(PR.g);
function openTrainer(m){TS.mode=m=='play'?'play':'prep';$('tsheet').classList.remove('hide');renderTrainer();if(!SAMPLE)return;setTimeout(()=>$('tq').focus(),50)}
function closeTrainer(){$('tsheet').classList.add('hide')}
function playCtx(){
 const c=curChar(),g=game,mv=g&&g.history().length?g.pgn().replace(/\[.*\]\n?/g,'').trim():'(Startstellung)';
 return `Der Schüler spielt gerade eine Übungspartie gegen ${c.n} (Elo ≈ ${c.elo}). ${c.d||''}\nDer Schüler hat ${side=='w'?'Weiß':'Schwarz'}.\nZugfolge: ${mv}\nStellung (FEN): ${g.fen()}\n${asciiBoard(g.fen())}\nAm Zug: ${g.turn()=='w'?'Weiß':'Schwarz'} (${g.turn()==side?'der Schüler':c.n}).\n`;
}
function trainerCtx(){
 if(TS.mode=='play')return playCtx();
 const c=PR.c,g=PR.g,his=g.turn()==hisCol(),st=bookStats(g,his),P=PR.data&&PR.data.profile,R=P&&P.analysis&&P.analysis.rates;
 const mv=g.history().length?g.pgn().replace(/\[.*\]\n?/g,'').trim():'(Startstellung)';
 let s=`Gegner: ${c.n} (Elo ≈ ${c.elo}). ${P?P.desc:c.d||''}\n`;
 if(P&&P.fav_w)s+=`Seine Eröffnungen als Weiß: ${P.fav_w.map(x=>x[0]+' '+x[1]+'%').join(', ')}. Als Schwarz: ${(P.fav_b||[]).map(x=>x[0]+' '+x[1]+'%').join(', ')}.\n`;
 else s+=`Lieblingseröffnungen: Weiß ${(c.ow||[]).join(', ')}; Schwarz ${(c.ob||[]).join(', ')}.\n`;
 if(R)s+=`Fehlerquote: Ungenau ${Math.round(R.inacc*100)} %, Fehler ${Math.round(R.mist*100)} %, Patzer ${Math.round(R.blun*100)} % seiner Züge.\n`;
 s+=`Der Schüler spielt ${hisCol()=='w'?'Schwarz':'Weiß'}.\nZugfolge: ${mv||'(Startstellung)'}\nStellung (FEN): ${g.fen()}\n${asciiBoard(g.fen())}\nAm Zug: ${g.turn()=='w'?'Weiß':'Schwarz'} (${his?c.n:'der Schüler'}).\n`;
 if(st)s+=his?`Was ${c.n} hier spielt: ${st.list.slice(0,5).map(m=>uciSan(g,m.u)+' '+Math.round(m.p*100)+'%').join(', ')}.\n`:`Was gegen ihn hier gespielt wurde: ${st.list.slice(0,5).map(m=>uciSan(g,m.u)+' '+m.n+'× (er holte '+Math.round((m.score||0)*100)+'%)').join(', ')}.\n`;
 else s+='Für diese Stellung gibt es keine Daten aus seinen Partien.\n';
 return s;
}
const coPersona=()=>{try{const c=coach();return ` Sprich dabei in der Rolle von „${c.n}“ (${c.lv}): ${c.d} Typischer Ton: ${c.q}`}catch(e){return''}};
const TSYS_PLAY=aiLang('Du bist ein freundlicher Schachtrainer. Der Schüler spielt gerade eine Übungspartie und fragt dich zur aktuellen Stellung. Antworte auf Deutsch in höchstens 3 kurzen Sätzen. Erkläre Ideen und Pläne; nenne konkrete Züge nur, wenn du sie vorher mit engine_analyse geprüft hast; erfinde keine Züge und keine Zahlen. Verwende deutsche Figurennamen (König, Dame, Turm, Läufer, Springer, Bauer) und deutsche Zugnotation.');
const TSYS=aiLang('Du bist ein freundlicher Schachtrainer und bereitest den Schüler auf einen bestimmten Gegner vor. Antworte auf Deutsch in höchstens 3 kurzen Sätzen. Nutze die Statistik des Gegners. Nenne konkrete Züge nur, wenn du sie vorher mit engine_analyse geprüft hast; erfinde keine Züge und keine Zahlen. Schreib Züge in deutscher Notation (S, L, T, D, K). Verwende deutsche Figurennamen (König, Dame, Turm, Läufer, Springer, Bauer).');
async function tAsk(q){
 q=(q||'').trim().slice(0,500);if(!q||!SAMPLE||TS.busy)return;
 if(TS.mode=='play'&&!game)return;
 const key=tKey(),hist=TS.msgs.filter(m=>m.key==key);if(hist.filter(m=>m.role=='user'&&!m.failed).length>=5){TS.note='Genug gefragt für diese Stellung – zieh erst weiter.';tRender();return}
 const um={role:'user',content:q,key};TS.msgs.push(um);const ans={role:'assistant',content:'Denke nach …',key,pending:true};TS.msgs.push(ans);TS.busy=true;tRender();
 const h=TS.msgs.filter(m=>m.key==key&&!m.pending).slice(-6);
 const msgs=h.map((m,i)=>({role:m.role,content:m.role=='user'&&i==h.length-1?`${TS.mode=='play'?TSYS_PLAY:TSYS}${coPersona()}\n\n--- Kontext ---\n${trainerCtx()}${(()=>{try{return hjAiCtx()}catch(e){return''}})()}\n--- Frage ---\n${m.content}`:m.content}));
 GV.toolCalls=0;GV.toolLog=[];const t0=performance.now();
 try{const r=await SAMPLE(msgs,{cache:false,tools:chatTools,modelTier:'default',onText:({text})=>{ans.content=text;tRender()}});
  ans.content=clip(((r.text.replace(/\s+/g,' ').match(/[^.!?]+[.!?]+/g)||[r.text]).slice(0,3).join('')),420);ans.meta=`${((performance.now()-t0)/1000).toFixed(1).replace('.',',')} s · ${GV.toolCalls} Engine-Abfrage${GV.toolCalls==1?'':'n'}`;log('Trainer',`Antwort · ${ans.meta}`)}
 catch(e){um.failed=true;ans.failed=true;ans.content=e&&e.code=='rate_limited'?'Für heute ist Schluss mit Fragen – morgen geht es weiter.':coach().off;log('Trainer','Fehler: '+(e&&e.message||e))}
 ans.pending=false;TS.busy=false;tRender();
}
function renderTrainer(){
 const key=tKey(),list=TS.msgs.filter(m=>m.key==key);
 $('tbody').innerHTML=!SAMPLE?'<p class="hint">Der Trainer braucht eine KI – in der Nextcloud eingerichtet (Verwaltung → Künstliche Intelligenz) oder auf deinem Server mit API-Schlüssel. Alles andere funktioniert ohne.</p>':
  (list.length?list.map(m=>m.role=='user'?`<p class="cqu">Du: ${esc(m.content)}</p>`:coBubHTML(esc(m.content),m.pending?'think':'')).join(''):(TS.mode=='play'?`<p class="hint">Frag zum Beispiel: „Was ist hier mein Plan?“, „Warum war sein letzter Zug gut?“ oder „Worauf muss ich aufpassen?“</p>`:`<p class="hint">Frag zum Beispiel: „Wie bestrafe ich seine Lieblingsvariante?“ oder „Was ist hier sein typischer Plan?“</p>`))+(TS.note?`<p class="hint">${esc(TS.note)}</p>`:'');
 $('ttitle').textContent=`${coach().e} ${coach().n}`;TS.note='';$('tq').disabled=$('tsend').disabled=!SAMPLE||TS.busy;$('tbody').scrollTop=1e6;
}
$('tclose').onclick=closeTrainer;$('tsend').onclick=()=>{const v=$('tq').value;$('tq').value='';tAsk(v)};$('tq').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('tsend').click()}};


/* ================= Lernen → Taktik ================= */
const TC={p:null,g:new Chess(),sol:[],step:0,state:'idle',hinted:false,help:false,msg:'',theme:ls.get('ot-tth',''),level:ls.get('ot-tlv','auto'),info:null,arrow:null};
async function tacOpen(){
 extEnter('tactic');extRow('Tipp','Nächste Aufgabe');flip=TC.me=='b';draw();
 if(!window.__SERVER||typeof api!='function'){TC.state='off';draw();renderTac();return}
 if(TC.own){renderTac();tacNext();tacStatus();return}
 if(TC.busy)TC.state='idle'
 await tacStatus();if(TC.info&&TC.info.count&&TC.state!='try')tacNext();
}
async function tacStatus(){try{TC.info=await api('/api/tactics/status')}catch(e){TC.info=null}renderTac();
 if(TC.info&&TC.info.job.running){clearTimeout(TC.poll);TC.poll=setTimeout(async()=>{await tacStatus();if(mode==='tactic'&&!TC.own&&TC.info&&TC.info.count&&!TC.info.job.running&&TC.state!='try')tacNext()},2500)}}
function renderTac(){
 if(TC.own){const o=TC.own,lab=T('tv.l.mot.'+o.t);
  $('tacbody').innerHTML=`<p class="tstat"><b>${T('own.title')}</b> · ${esc(o.list?T('own.panel',{n:o.list.length,t:lab}):lab)}</p><div class="chips pchips" id="town">${['hang','mated','mate','other'].map(k=>`<button type="button" class="chip pch${k==o.t?' on':''}" data-o="${k}">${esc(T('tv.l.mot.'+k))}</button>`).join('')}</div><p><button class="btn" id="townx">${T('own.exit')}</button></p>`;
  $('town').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{TC.own={t:b.dataset.o,list:null,i:0};renderTac();tacNext()});
  $('townx').onclick=()=>{TC.own=null;renderTac();tacStatus();tacNext()};return}
 const I=TC.info;let h='';
 if(!window.__SERVER){h='<p class="hint">Taktik-Aufgaben gibt es auf deinem Server: dort lädt die App die freie Puzzle-Datenbank von Lichess.</p>'}
 else if(!I){h='<p class="hint">Taktik-Server nicht erreichbar.</p>'}
 else{
  if(!I.count){h+=`<p>Noch keine Aufgaben auf dem Server. Die freie Lichess-Datenbank (ca. 250 MB) wird einmal geladen; behalten werden einige tausend gute Aufgaben, sortiert nach Thema und Stufe.</p>`+
   (I.job.running?`<div class="bprog"><i data-ui="width" style="--ui-width:${I.job.progress}%"></i></div><p class="hint">${esc(I.job.msg)}</p>`:`<button class="btn pri" id="tload">Aufgaben laden</button>`+(I.job.error?`<p class="msg bad">${esc(I.job.msg)}: ${esc(I.job.error)}</p>`:''))}
  else{
   h+=`<div class="seg" id="tlv">${['auto',...I.levels].map(l=>`<button data-l="${l}" class="${l==TC.level?'on':''}">${l=='auto'?'Passend':l[0].toUpperCase()+l.slice(1)}</button>`).join('')}</div>`;
   {const tl=[['','Alle Themen'],...Object.entries(I.themes)],cur=(tl.find(x=>x[0]==TC.theme)||tl[0])[1];
   h+=`<details class="tthd"><summary>Thema <b id="tthcur">${esc(cur)}</b><span>ändern</span></summary><div class="chips pchips" id="tth">${tl.map(([k,v])=>`<button type="button" class="chip pch${k==TC.theme?' on':''}" data-t="${k}">${esc(v)}</button>`).join('')}</div></details>`}
   h+=`<p class="hint">„Passend“ wählt Aufgaben nahe deiner Taktik-Wertung. Gelöst ohne Tipp hebt die Wertung. Mit Tipp, Fehlversuch oder angesehener Lösung sinkt sie etwas. Überspringen wird nicht gewertet.</p>`}}
 $('tacbody').innerHTML=h;
 if($('tload'))$('tload').onclick=async()=>{try{await api('/api/tactics/load',{method:'POST'})}catch(e){stErr(e)}tacStatus()};
 if($('tth'))$('tth').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{TC.theme=b.dataset.t;ls.set('ot-tth',TC.theme);$('tth').querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x==b));$('tthcur').textContent=b.textContent;b.closest('details').open=false;tacNext()});
 if($('tlv'))$('tlv').querySelectorAll('button').forEach(b=>b.onclick=()=>{TC.level=b.dataset.l;ls.set('ot-tlv',TC.level);renderTac();tacNext()});
}
async function tacNext(){
 try{cofCancel()}catch(e){stErr(e)}
 if(!window.__SERVER)return;const serial=TC.request=(TC.request||0)+1;TC.state='load';TC.busy=false;TC.alt=false;if(TC.own){TC.done=false;TC.p=null;TC.g=new Chess()}TC.msg='Lade Aufgabe …';TC.arrow=null;tacVClear();hintSq=null;sel=null;draw();
 TC.focus=null
 if(TC.inject){TC.p=TC.inject;TC.inject=null}else if(TC.own){const o=TC.own;
  if(!o.list){
   const active=()=>serial===TC.request&&mode==='tactic'&&TC.own===o
   let list
   try{list=await api('/api/mistakes?type='+o.t+'&limit=60')}catch(e){list=null}
   if(!active())return
   if(!Array.isArray(list)){TC.p=null;TC.state='ownError';TC.msg=T('own.unavailable');draw();return}
   o.list=list
   renderTac()
  }
  const x=o.list[o.i]
  if(!x){
   TC.p=null
   TC.state=o.list.length?'ownDone':'ownEmpty'
   TC.msg=o.list.length?T('own.done',{n:o.list.length}):T('own.empty')
   draw();return
  }
  o.i++;TC.p={id:null,fen:x.fen,moves:x.pre+' '+x.best,rating:'',themes_de:[T('tv.l.mot.'+o.t)],own:x};
 }else{
 let mt=null;try{mt=hjMisTheme()}catch(e){stErr(e)}TC.mt=mt;TC.focus=mt||TC.theme;
 try{const p=await api(`/api/tactics/next?theme=${encodeURIComponent(mt||TC.theme)}&level=${mt?'auto':TC.level}`);if(serial!==TC.request||mode!=='tactic')return;TC.p=p}catch(e){if(serial!==TC.request||mode!=='tactic')return;if(mt){try{TC.mt=null;TC.focus=null;TC.p=await api(`/api/tactics/next?theme=&level=auto`)}catch(e2){TC.state='err';TC.msg=e2.message;draw();return}}else{TC.state='err';TC.msg=e.message;draw();return}}
 }
 TC.g=new Chess(TC.p.fen);TC.sol=TC.p.moves.split(' ');TC.step=0;TC.hintStage=0;TC.hinted=false;TC.help=false;TC.done=false;
 TC.me=TC.g.turn()=='w'?'b':'w';flip=TC.me=='b';TC.state='intro';TC.msg='';draw();
 setTimeout(()=>{if(mode!='tactic'||TC.request!==serial)return;mvUci(TC.g,TC.sol[0]);TC.startFen=TC.g.fen();TC.step=1;TC.state='try';TC.t0=Date.now();TC.msg=tacPrompt();if(TC.mt){try{const w=hjMisWho(),h=hjMisHint(TC.mt);if(h)TC.msg+=` ${w?w+': ':''}„${h}“`}catch(e){stErr(e)}}draw()},700);
}
function tacPrompt(){
 const c=T(TC.g.turn()==='w'?'own.white':'own.black')
 if(TC.p?.own)return T('own.find',{c})
 const k=thinkPick(TC.g)
 if(thinkState().off)return ''
 if(k===6||k===7)return T('think.q'+k)
 if(coOnL()&&!TC.mt)return T(coach().id==='fridolin'&&TC.g.in_check()?'lesson.fridolin.check':'lesson.'+coach().id)
 return (TC.g.turn()==='w'?'Weiß':'Schwarz')+' am Zug – finde den besten Zug.'
}
// Den Lösungszug nur auf einer Kopie prüfen. Die Aufgabe bleibt unverändert.
function tacClue(want){
 if(!coOnL())return ''
 const id=coach().id
 if(id==='erna')return ''
 if(id==='gustav')return T('lesson.file',{file:want[2]})
 const copy=new Chess(TC.g.fen()),move=mvUci(copy,want)
 if(!move)return ''
 if(id==='theo')return T(copy.in_check()?'lesson.check':move.captured?'lesson.take':'lesson.quiet')
 if(id==='fridolin'){
  const alternatives=TC.g.moves({verbose:true}).filter(m=>m.from===move.from)
  return T(alternatives.length===1?'lesson.options1':'lesson.options',{n:alternatives.length})
 }
 if(id==='irina'){const n=copy.moves().length;return T(n===0?'lesson.answers0':n===1?'lesson.answers1':'lesson.answers',{n})}
 return ''
}
function tacChips(){let h=[],mc='';try{h=JSON.parse(ls.get('ot-tdh','[]'))||[]}catch(e){stErr(e)}try{mc=hjMisChip(TC.own?'own':'tac')}catch(e){}
 return`<span class="tdh">${mc?`<span class="tdc mis">${icon('book')} ${esc(mc)}</span>`:''}${h.slice().reverse().map(d=>`<span class="tdc ${d>0?'up':d<0?'dn':''}">${d>0?'+':''}${d}</span>`).join('')}</span>`}
function tacArrows(){return TC.arrow?[['b',TC.arrow.slice(0,4)]]:[]}
function tacCard(){
 const p=TC.p;$('otitle').textContent=TC.own?T('own.title'):'Taktik';$('oprogtx').textContent=TC.own?(TC.own.list?.length?`${TC.own.i}/${TC.own.list.length}`:''):p?`Stufe ${p.rating}`:'';$('otrack').innerHTML='';
 let lb='Taktik',tx=TC.msg||'';
 if(TC.state=='off')tx='Taktik-Aufgaben gibt es auf deinem Server.';
 if(p&&(TC.state=='solved'||TC.state=='show'||TC.theme))lb=(p.themes_de||[]).slice(0,3).join(' · ')||'Taktik';
 if(TC.state=='solved')lb='✓ '+lb;
 $('onum').textContent='';$('olabel').innerHTML=TC.own?esc(lb):tacChips();$('oside').textContent=TC.state=='try'?(TC.g.turn()=='w'?'Weiß':'Schwarz'):'';const st=tacStep();if(st)tx=st.x;else if(TC.state==='try'&&!tx&&TC.g)try{tx=thinkHTML(TC.g,coOnL()?coach().id:'')}catch(e){stErr(e)}$('otext').innerHTML=coOnL()&&tx?coBubHTML(tx,TC.state=='solved'?'praise':/ ist es nicht/.test(tx)?'crit':'',st?st.h:''):tx+(st?st.h:'');if(st)st.bind($('otext'));tacRate();
 if(TC.state==='try')$('otext').querySelector('.clamp')?.classList.remove('clamp')
 if(TC.own&&(['ownError','ownEmpty','ownDone'].includes(TC.state)||TC.state==='off'&&hjMis('own'))){
  const action=TC.state==='ownError'?stT(['Erneut versuchen','Try again']):TC.state==='ownEmpty'?stT(['Meine Partien','My games']):T('train.back')
  if(hjMis('own')?.k==='hoe1'){
   extRow(T('learn.examples'),action,'a');if(TC.state==='off')$('prepb').classList.add('hide');$('prepa').disabled=$('prepb').disabled=false
   $('prepshare')?.classList.add('hide');return
  }
  extRow('',action)
  $('prepa').classList.add('hide')
  $('prepshare')?.classList.add('hide')
  $('prepb').disabled=false
  return
 }
 {const skip=TC.state=='try'&&!TC.done&&!TC.own;extRow(TC.state=='try'?(TC.hintStage===2?'Lösung':TC.hintStage===1?T('lesson.piece'):'Tipp'):'Tipp',skip?'Überspringen':'Nächste Aufgabe',skip?'none':'b')}$('prepa').disabled=TC.state!='try'||TC.busy;$('prepb').disabled=!window.__SERVER||TC.state==='load'||TC.busy;
}
function tacTap(n){
 if(TC.state!='try'||TC.busy)return;const r=extSel(n);if(!r)return;const want=TC.sol[TC.step];
 const t=new Chess(TC.g.fen());const m=mvUci(t,r.u);const mate=m&&t.in_checkmate();
 if(r.u.slice(0,4)==want.slice(0,4)||mate){mvUci(TC.g,mate?r.u:want);setTimeout(()=>boardOk($('board'),(mate?r.u:want).slice(2,4)),30);TC.step++;TC.arrow=null;hintSq=null;
  if(TC.step>=TC.sol.length||mate){tacDone(true);return}
  TC.msg='Richtig! Weiter …';TC.busy=true;draw();const serial=TC.request;setTimeout(()=>{if(mode!='tactic'||TC.request!==serial)return;TC.busy=false;mvUci(TC.g,TC.sol[TC.step]);TC.step++;TC.hintStage=0;TC.msg='Und jetzt?';draw()},500);return}
 if(TC.p&&TC.p.own){TC.busy=true;TC.msg=T('own.check');draw();const serial=TC.request,fen=TC.g.fen(),me=TC.g.turn(),a=new Chess(fen),b=new Chess(fen);mvUci(a,r.u);mvUci(b,want);
  Promise.all([evalPos(a.fen(),300),evalPos(b.fen(),300)]).then(([ea,eb])=>{if(TC.request!==serial)return;TC.busy=false;if(mode!='tactic'||!TC.p||!TC.p.own)return;
   if(ea&&eb&&ea.src!='keine'&&pov(eb,me)-pov(ea,me)<.08){mvUci(TC.g,r.u);TC.step=TC.sol.length;TC.alt=true;tacDone(true);return}
   TC.help=true;TC.msg=T('own.wrong',{m:de(r.mv.san)});draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${de(r.mv.san)} ist es nicht – nochmal?`,`${r.mv.san} isn't it – again?`)})});return}
 TC.help=true;{let x=null;try{x=errExplain(TC.g,r.u)}catch(e){stErr(e)}TC.msg=(x?esc(x.text)+' ':'')+`${de(r.mv.san)} ist es nicht. Nochmal oder Tipp?`};draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${de(r.mv.san)} ist es nicht – nochmal?`,`${r.mv.san} isn't it – again?`)});
}
function tacRecord(ok,from){
 // Weiter ohne Lösungsanzeige ist kein Beleg für eine Schwierigkeit.
 const p=TC.p
 if(!p||(!ok&&(from==null||p.own)))return
 if(!p.own&&(!ok||TC.help||TC.hinted)){
  try{studyRemember(p);hjSave()}catch(e){stErr(e)}
 }
 const result=!ok?'shown':TC.help||TC.hinted?'help':'clean'
 tdEvent(ok?'tac':'tacShown',{puzzle:p.id,themes:p.themes?String(p.themes).split(' '):[],own:!!p.own,focus:TC.focus,result})
}
async function tacDone(ok,from){
 tacRecord(ok,from)
 try{if(!TC.hinted)thinkCount(ok&&!TC.help,thinkKey(),TC.startFen);hjSave()}catch(e){stErr(e)}
 TC.state=ok?'solved':'show';TC.done=true;tacVInit(from);try{soDone(ok)}catch(e){stErr(e)}if(ok)try{hjCount(TC.p?.own?'own':'tac',{id:TC.p?.own?TC.p.own.fen+'|'+TC.p.own.pre:TC.p?.id,focus:TC.focus,themes:String(TC.p?.themes||'').split(/\s+/).filter(Boolean)})}catch(e){stErr(e)}
 if(TC.p&&TC.p.own){const x=TC.p.own,g=new Chess(x.fen);mvUci(g,x.pre);const best=de(uciSan(g,x.best)),mine=de(uciSan(g,x.mine));
  TC.msg=(ok?(TC.alt?T('own.alt'):T('own.ok')):T('own.show',{best:`<strong>${esc(best)}</strong>`}))+' '+T('own.then',{opp:esc(x.opp||'?'),mine:`<strong>${esc(mine)}</strong>`});if(ok)try{wmPuzzle(true,TC.own&&TC.own.t)}catch(e){stErr(e)}if(ok){const hs=hjTrainSay('own');if(hs)TC.msg+='<br><em>'+esc(hs)+'</em>'}TC.alt=false;draw();cofCancel();return}
 let rr=null;try{rr=await api('/api/tactics/result',{method:'POST',body:JSON.stringify({id:TC.p.id,ok,help:TC.help||TC.hinted})})}catch(e){stErr(e)}
 if(ok&&!TC.help&&!TC.hinted)try{hjTh(TC.p.themes)}catch(e){stErr(e)}TC.delta=rr?rr.delta||0:null;if(rr&&!TC.own)try{const h=JSON.parse(ls.get('ot-tdh','[]'))||[];h.push(TC.delta);ls.set('ot-tdh',JSON.stringify(h.slice(-30)))}catch(e){stErr(e)}TC.msg=ok?(TC.help||TC.hinted?'Gelöst – mit Hilfe.':'Gelöst! Stark.'):'Das war die Lösung.';cofCancel();if(ok)try{wmPuzzle(false,null,TC.p&&TC.p.themes)}catch(e){stErr(e)}if(rr&&(TC.help||TC.hinted||!ok)&&TC.delta)try{TC.msg+=' '+(ok?stT(['Mit Tipp zählt die Aufgabe nicht als gelöst: Wertung {d}.','With a hint the puzzle does not count as solved: rating {d}.']):stT(['Wertung {d}.','Rating {d}.'])).replace('{d}',(TC.delta>0?'+':'')+TC.delta)}catch(e){stErr(e)}if(ok&&TC.mt&&(TC.help||TC.hinted))try{TC.msg+=' '+(HJ_DE()?'Merk dir: ':'Remember: ')+hjMisHint(TC.mt)}catch(e){stErr(e)}if(ok){const hs=hjTrainSay('tac');if(hs)TC.msg+=' '+hs}draw();tacStatus()}
function tacA(){
 if(TC.own&&['off','ownError','ownEmpty','ownDone'].includes(TC.state)&&hjMis('own')?.k==='hoe1')return studyStart('hoe1')
 if(TC.state!=='try'||TC.busy)return
 const want=TC.sol[TC.step]
 if(!want)return
 if(!TC.hinted)thinkOn()
 TC.hinted=true
 if(!TC.hintStage){
  const clue=tacClue(want)
  if(clue){
   TC.hintStage=1
   TC.msg=clue
   draw()
   return
  }
 }
 if(TC.hintStage!==2){
  TC.hintStage=2
  hintSq=want.slice(0,2)
  TC.msg=coOnL()?T('lesson.square',{sq:hintSq}):'Tipp: Diese Figur zieht.'
  draw()
  return
 }
 hintSq=null;TC.arrow=null;const s0=TC.g.history().length;const rest=TC.sol.slice(TC.step);const t=new Chess(TC.g.fen());const sans=rest.map(u=>{const m=mvUci(t,u);return m?de(m.san):u});
 TC.sol.slice(TC.step).forEach(u=>mvUci(TC.g,u));TC.step=TC.sol.length;tacDone(false,s0).then(()=>{draw();tacPlay(s0)})}
/* Lösung Schritt für Schritt nachspielen */
function tacVClear(){clearTimeout(TC.pt);TC.playing=false;TC.vh=null;TC.vg=null;TC.vi=0;TC.v0=0}
function tacVInit(from){TC.vh=TC.g.history({verbose:true}).map(m=>({u:m.from+m.to+(m.promotion||''),san:m.san,c:m.color}));TC.v0=from==null?0:from;TC.vi=TC.vh.length;TC.vg=null}
function tacView(i){const h=TC.vh;if(!h||!TC.p)return;i=Math.max(0,Math.min(h.length,i));TC.vi=i;
 if(i<h.length){const g=new Chess(TC.p.fen);for(let k=0;k<i;k++)mvUci(g,h[k].u);TC.vg=g;TC.arrow=h[i].u}else{TC.vg=null;TC.arrow=null}
 hintSq=null;sel=null;draw()}
function tacStop(){clearTimeout(TC.pt);TC.playing=false}
function tacPlay(from){const h=TC.vh;if(!h)return;tacStop();TC.playing=true;tacView(from!=null?from:TC.vi>=h.length?0:TC.vi);
 const tk=()=>{if(mode!='tactic'||TC.vh!==h||!TC.playing)return;if(TC.vi>=h.length){TC.playing=false;draw();return}tacView(TC.vi+1);TC.pt=setTimeout(tk,1300)};TC.pt=setTimeout(tk,900)}
function tacStep(){const h=TC.vh;
 if(mode!='tactic'||!TC.p||!h||!h.length||!(TC.state=='solved'||TC.state=='show'))return null;
 const i=TC.vi,N=h.length,f=TC.p.fen.split(' '),bl=f[1]=='b',n0=+f[5]||1,col=c=>T(c=='w'?'own.white':'own.black');
 const num=k=>{const n=n0+Math.floor((k+(bl?1:0))/2);return h[k].c=='w'?n+'.':n+'…'};
 let x;
 if(i==0)x=T('tac.st.start',{c:col(bl?'b':'w')});
 else{const m=h[i-1],sm=`<strong>${esc(num(i-1)+' '+de(m.san))}</strong>`;
  x=T(m.c==TC.me?(i-1>=TC.v0&&TC.state=='show'?'tac.st.sol':'tac.st.me'):'tac.st.opp',{m:sm});
  x+=/#/.test(m.san)?' · '+T('tac.st.mate'):/\+/.test(m.san)?' · '+T('tac.st.check'):/x/.test(m.san)?' · '+T('tac.st.cap'):'';
  if(i>=N)x+='<br>'+TC.msg}
 const html=`<div class="tstep"><div class="tsnav"><button type="button" data-sv="0" aria-label="${esc(T('tac.st.first'))}"${i?'':' disabled'}><svg class="ic" viewBox="0 0 24 24"><path d="M7 6v12M18 6l-8 6 8 6"/></svg></button><button type="button" data-sv="-" aria-label="${esc(T('tac.st.prev'))}"${i?'':' disabled'}><svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><span title="${esc(T('tac.st.pos',{i,n:N}))}">${i} / ${N}</span><button type="button" data-sv="+" aria-label="${esc(T('tac.st.next'))}"${i<N?'':' disabled'}><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><button type="button" class="tsplay" data-sv="p" aria-label="${esc(TC.playing?T('tac.st.pause'):T('tac.st.play'))}" title="${esc(TC.playing?T('tac.st.pause'):T('tac.st.play'))}">${TC.playing?'Pause':'Abspielen'}</button></div>`+
  `<div class="tsl">`+h.map((m,k)=>`<button type="button" data-sk="${k+1}" class="${k+1==i?'on':''}${m.c==TC.me?'':' op'}">${esc(num(k)+' '+de(m.san))}</button>`).join('')+`</div></div>`;
 const bind=el=>{el.querySelectorAll('[data-sv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sv;if(v=='p'){if(TC.playing){tacStop();draw()}else tacPlay();return}tacStop();tacView(v=='0'?0:v=='-'?TC.vi-1:TC.vi+1)});
  el.querySelectorAll('[data-sk]').forEach(b=>b.onclick=e=>{e.stopPropagation();tacStop();tacView(+b.dataset.sk)})};
 return{x,h:html,bind}}
function tacRate(){const el=$('tacrate'),I=TC.info;
 if(mode!='tactic'||TC.own||!I||!I.me||!I.count){el.classList.add('hide');return}
 const d=TC.done&&TC.delta?` <span class="${TC.delta>0?'up':'dn'}">${TC.delta>0?'+':''}${TC.delta}</span>`:'';
 // Vor dem ersten gewerteten Versuch nur die Wertung – keine leere Statistik „0 von 0“.
 el.innerHTML=`${esc(T('tac.rate'))} <b>${I.me.rating}</b>${d}${(I.me.n??0)>0?' · '+esc(T('tac.solved',{n:I.me.ok??0,m:I.me.n})):''}`;el.classList.remove('hide')}
document.addEventListener('keydown',e=>{if(mode!='tactic'||!TC.vh||!tacStep()||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return;
 if(e.key=='ArrowRight'){tacStop();tacView(TC.vi+1);e.preventDefault()}if(e.key=='ArrowLeft'){tacStop();tacView(TC.vi-1);e.preventDefault()}});
function tacB(){
 if(TC.busy)return
 if(TC.own&&TC.state==='ownEmpty')return goPartien()
 if(TC.own&&TC.state==='ownDone')return goTab('train')
 // Überspringen einer offenen Standardaufgabe wird nicht gewertet: keine Meldung an den Server, kein Tagesziel, keine Serie.
 if(TC.state=='try'&&!TC.done){if(TC.own){TC.help=true;tacDone(false).then(tacNext);return}tacNext();return}tacNext()}
/* ================= Spielen → Freunde: Fernschach gegen andere Nextcloud-Benutzer ================= */
const MT={id:null,d:null,g:new Chess(),list:null,pick:null,col:'r',busy:false,timer:null,res:[],q:'',sure:false,msg:''};
function mtOK(){return !!window.__SERVER&&typeof api=='function'}
function mtStatus(d){if(d.status=='active')return d.myTurn?T('mt.yourturn'):T('mt.theirturn',{n:d.oppName});
 const win=(d.result=='1-0'&&d.my=='w')||(d.result=='0-1'&&d.my=='b');return (d.result=='1/2-1/2'?T('mt.draw'):win?T('mt.won'):T('mt.lost'))+' · '+T('mt.reason.'+(d.reason||'draw'))}
async function mtList(){const el=$('so-friends');
 if(!mtOK()){el.innerHTML=`<p class="hint">${esc(T('mt.server'))}</p>`;return}
 try{MT.list=await api('/api/matches');MT.err=false}catch(e){stErr(e);MT.list=MT.list||[];MT.err=true}mtRender()}
function mtRank(d){return d.status=='active'?(d.myTurn?0:1):2}
function mtRender(){const el=$('so-friends');if(!el)return;const L=(MT.list||[]).map((d,i)=>[d,i]).sort((a,b)=>mtRank(a[0])-mtRank(b[0])||a[1]-b[1]).map(x=>x[0]);
 if(MT.err&&!L.length){el.innerHTML=`<div class="gcard mterr" role="status"><p class="hint">${esc(stT(['Deine Partien konnten gerade nicht geladen werden.','Your games could not be loaded right now.']))}</p><button type="button" class="btn" id="mtretry">${esc(stT(['Erneut versuchen','Try again']))}</button></div><p class="mthint">${esc(T('mt.fair'))}</p>`;$('mtretry').onclick=()=>{$('mtretry').disabled=true;mtList()};return}
 const open=MT.newOpen||!L.length;let h=!open?`<button class="btn" id="mtplus" data-ui="compact">+ ${esc(T('mt.new'))}</button>`:`<div class="mtnew"><b>${esc(T('mt.new'))}</b><input type="search" id="mtq" autocomplete="off" placeholder="${esc(T('mt.search'))}" value="${esc(MT.q)}"><div class="mtres" id="mtres">`+
  MT.res.map(u=>`<button type="button" class="chip pch${MT.pick&&MT.pick.id==u.id?' on':''}" data-u="${esc(u.id)}">${esc(u.name)}</button>`).join('')+`</div>`+
  
  `<button class="btn pri" id="mtgo"${MT.pick?'':' disabled'}>${esc(MT.pick?T('mt.start',{n:MT.pick.name}):T('mt.startx'))}</button></div>`;
 h+=L.length?`<div class="charlist">`+L.map(d=>`<button class="chr${d.status=='active'&&d.myTurn?' turn':''}${d.id==MT.id&&mode=='match'?' on':''}" data-m="${d.id}"><span class="ce">${d.my=='w'?'♔':'♚'}</span><span><b>${esc(d.oppName)}</b><span class="mts">${esc(mtStatus(d))} · ${esc(T('mt.card.move',{n:Math.floor(d.uci.length/2)+1}))}</span></span></button>`).join('')+`</div>`:`<p class="hint">${esc(T('mt.none'))}</p>`;
 h+=`<p class="mthint">${esc(T('mt.fair'))}</p>`;
 el.innerHTML=h;
 if($('mtplus'))$('mtplus').onclick=()=>{MT.newOpen=true;mtRender();$('mtq').focus()};
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mtOpen(+b.dataset.m);window.scrollTo({top:0,behavior:'smooth'})});
 if(!open)return;
 const q=$('mtq');let tm=null;q.oninput=()=>{MT.q=q.value;clearTimeout(tm);tm=setTimeout(async()=>{const v=q.value.trim();if(v.length<2){MT.res=[];mtRes();return}try{MT.res=await api('/api/players?q='+encodeURIComponent(v))}catch(e){MT.res=[]}mtRes()},300)};
 bindRes();
 $('mtgo').onclick=()=>{if(!MT.pick)return;ngOpen({title:T('mt.start',{n:MT.pick.name}),noTime:true,hint:T('ng.corr'),btn:T('mt.startx'),go:(c,raw)=>mtCreate(raw=='r'?'r':c)})};
 async function mtCreate(col){$('mtgo').disabled=true;try{const d=await api('/api/matches',{method:'POST',body:JSON.stringify({opponent:MT.pick.id,color:col})});MT.pick=null;MT.q='';MT.res=[];MT.list=null;MT.newOpen=false;mtOpen(d.id,d);MT.msg=T('mt.created');mtList()}catch(e){$('mtgo').disabled=false;alertMsg(e)}};
 function mtRes(){const r=$('mtres');if(!r)return;r.innerHTML=MT.res.map(u=>`<button type="button" class="chip pch${MT.pick&&MT.pick.id==u.id?' on':''}" data-u="${esc(u.id)}">${esc(u.name)}</button>`).join('')||(MT.q.trim().length>=2?`<small class="hint">${esc(T('mt.nobody'))}</small>`:'');bindRes()}
 function bindRes(){$('mtres').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{MT.pick=MT.res.find(u=>u.id==b.dataset.u);mtRender()})}
}
function alertMsg(e){MT.msg=String(e&&e.message||e);if(mode=='match')draw()}
function mtSet(d){const old=MT.d&&MT.d.id==d.id?MT.d.uci.length:-1;MT.d=d;MT.id=d.id;
 if(old>=0&&d.uci.length==old+1&&MT.g.history().length==old){mvUci(MT.g,d.uci[old])}
 else if(old<0||d.uci.length!=MT.g.history().length){MT.g=new Chess();d.uci.forEach(u=>mvUci(MT.g,u));if(old>=0)prevKey=null}}
async function mtOpen(id,d){if(!mtOK())return;mtStop();
 if(!d){try{d=await api('/api/matches/'+id)}catch(e){MT.msg=e.message;return}}
 if(view!='spiel'){setView('spiel')}
 oTabOnly();extEnter('match');MT.d=null;MT.sure=false;MT.msg='';MT.g=new Chess();prevKey=null;mtSet(d);flip=d.my=='b';
 extRow(T('mt.resign'),T('mt.copy'));draw();mtPoll();if(MT.list)mtRender()}
function oTabOnly(){$('sotabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t=='friends'));['so-list','so-add','so-live'].forEach(x=>$(x)&&$(x).classList.add('hide'));$('so-friends').classList.remove('hide');if(!MT.list)mtList()}
function mtStop(){clearTimeout(MT.timer);MT.timer=null}
function mtPoll(){mtStop();MT.timer=setTimeout(async()=>{if(mode!='match'||!MT.d)return;
 if(MT.d.status=='active'&&!MT.d.myTurn&&!document.hidden){try{const d=await api('/api/matches/'+MT.id);if(mode!='match'||d.id!=MT.id)return;const ch=d.uci.length!=MT.d.uci.length||d.status!=MT.d.status;mtSet(d);if(ch){MT.msg='';draw();mtList()}}catch(e){stErr(e)}}
 mtPoll()},MT.d&&MT.d.myTurn?30000:6000)}
async function mtTap(n){const d=MT.d;if(!d||d.status!='active'||!d.myTurn||MT.busy)return;const r=extSel(n);if(!r)return;
 const t=new Chess(MT.g.fen());if(!mvUci(t,r.u))return;
 let end=null;if(t.in_checkmate())end={result:d.my=='w'?'1-0':'0-1',reason:'mate'};else if(t.in_stalemate())end={result:'1/2-1/2',reason:'stalemate'};else if(t.in_draw()||t.in_threefold_repetition())end={result:'1/2-1/2',reason:'draw'};
 const n0=MT.g.history().length;mvUci(MT.g,r.u);MT.busy=true;MT.msg=T('mt.sending');MT.d={...d,myTurn:false};draw();
 try{const nd=await api('/api/matches/'+d.id+'/move',{method:'POST',body:JSON.stringify({uci:r.u,n:n0,fen:t.fen(),end})});MT.d=nd;MT.msg=''}
 catch(e){MT.msg=e.message;try{const nd=await api('/api/matches/'+d.id);MT.g=new Chess();nd.uci.forEach(u=>mvUci(MT.g,u));MT.d=nd;prevKey=null}catch(x){}}
 MT.busy=false;draw();mtPoll();mtList()}
async function mtResign(){const d=MT.d;if(!d||d.status!='active')return;
 if(!MT.sure){MT.sure=true;$('prepa').textContent=T('mt.resign.q');setTimeout(()=>{MT.sure=false;if(mode=='match')extRow(T('mt.resign'),T('mt.copy'))},4000);return}
 MT.sure=false;try{MT.d=await api('/api/matches/'+d.id+'/resign',{method:'POST'})}catch(e){MT.msg=e.message}draw();mtList()}
async function mtCopy(){const d=MT.d;if(!d)return;const u=d.link;let ok=false;
 try{await navigator.clipboard.writeText(u);ok=true}catch(e){try{const ta=document.createElement('textarea');ta.value=u;document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(x){}}
 MT.msg=ok?T('mt.copied'):T('mt.copyx',{u});draw()}
function mtCard(){const d=MT.d;if(!d)return;
 $('otitle').textContent='♟ '+T('mt.vs',{n:d.oppName});$('oprogtx').textContent=T('mt.card.move',{n:Math.floor(d.uci.length/2)+1});$('otrack').innerHTML='';
 $('onum').textContent='';$('olabel').textContent=mtStatus(d);$('oside').textContent=T(d.my=='w'?'mt.youw':'mt.youb');
 const last=d.uci.length?(()=>{const g=new Chess();d.uci.slice(0,-1).forEach(u=>mvUci(g,u));const n=d.uci.length-1;return`${Math.floor(n/2)+1}${n%2?'…':'.'} ${de(uciSan(g,d.uci[n]))}`})():'';
 let t=MT.msg?esc(MT.msg):d.status=='active'?(d.myTurn?T('mt.yourturn')+(last?` – ${esc(T('mt.last',{m:last}))}`:''):T('mt.wait',{n:esc(d.oppName)})):esc(mtStatus(d));
 $('otext').innerHTML=`<p data-ui="flush">${t}</p>`;
 extRow(MT.sure?T('mt.resign.q'):T('mt.resign'),T('mt.copy'));$('prepa').disabled=d.status!='active';$('prepb').disabled=false}

/* ================= Schachuhr (Spielen gegen Bots) ================= */
const CK={tc:ls.get('ot-tc','off'),t:{w:0,b:0},inc:0,run:null,last:0,n:0,iv:null};
function ckOn(){return view=='spiel'&&mode=='play'&&CK.tc!='off'&&!!game}
function ckReset(){const [m,i]=CK.tc=='off'?[0,0]:CK.tc.split('+').map(Number);CK.t={w:m*60000,b:m*60000};CK.inc=i*1000;CK.run=null;CK.last=0;CK.n=0;clearInterval(CK.iv);CK.iv=null}
function ckLeft(c){let t=CK.t[c];if(CK.run==c)t-=performance.now()-CK.last;return Math.max(0,t)}
function ckFmt(ms){const s=Math.ceil(ms/1000);return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:ms<10000?(ms/1000).toFixed(1):'0:'+String(s).padStart(2,'0')}
function ckHtml(){if(!ckOn())return'';const c=curChar(),me=side,op=side=='w'?'b':'w',f=x=>`<span class="ck${CK.run==x?' run':''}${ckLeft(x)<20000?' low':''}" data-ck="${x}">${x==me?'Du':esc(c.n)} ${ckFmt(ckLeft(x))}</span>`;return f(me)+f(op)}
function ckSync(){if(!ckOn()){if(CK.iv){clearInterval(CK.iv);CK.iv=null}return}
 const over=game.game_over()||PG.over,n=game.history().length,now=performance.now();
 if(n!=CK.n){if(CK.run){CK.t[CK.run]-=now-CK.last;CK.t[CK.run]+=CK.inc}CK.n=n;CK.run=n>0&&!over?game.turn():null;CK.last=now}
 if(over&&CK.run){CK.t[CK.run]-=now-CK.last;CK.run=null}
 if(CK.run&&!CK.iv)CK.iv=setInterval(ckTick,200);if(!CK.run&&CK.iv){clearInterval(CK.iv);CK.iv=null}}
function ckTick(){if(!ckOn()||!CK.run){clearInterval(CK.iv);CK.iv=null;return}
 const c=CK.run;if(ckLeft(c)<=0){CK.t[c]=0;CK.run=null;clearInterval(CK.iv);CK.iv=null;reqId++;thinking=false;
  const ch=curChar();PG.over={res:c=='w'?'0-1':'1-0',why:'time'};if(c==side){SP.say=fillSay(pickOne(sayList(ch,'win')),ch,null);msg('Zeit abgelaufen – '+ch.n+' gewinnt.','bad')}else{SP.say='Oh nein, meine Zeit!';msg('Zeit abgelaufen – du gewinnst!','ok')}draw();try{fxScene(c==side?'jubel':'matt')}catch(e){stErr(e)}try{finishTrainerGame()}catch(e){stErr(e)}return}
 document.querySelectorAll('#oside [data-ck]').forEach(el=>{const x=el.dataset.ck,l=ckLeft(x);el.lastChild.textContent!==undefined;el.textContent=(x==side?'Du':curChar().n)+' '+ckFmt(l);el.classList.toggle('low',l<20000)})}
(()=>{const t=$('tcs');const mark=()=>t.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==CK.tc));mark();
 t.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(game&&game.history().length>(side=='b'?1:0))return;CK.tc=b.dataset.t;ls.set('ot-tc',CK.tc);mark();ckReset();draw()})})();
/* ================= Analysebrett: eigene Varianten mit Stockfish ================= */
let ZV=null;
function zVarStartFen(){return Z.mode=='plain'?GV.fens[Z.i]:zFen()}
function zVarExit(){ZV=null;renderZen()}
async function zVarEval(){if(!ZV)return;const g=ZV.g,f=g.fen(),me=GV.my;ZV.ev=null;ZV.busy=true;renderZen();let e=null;try{e=await evalPos(f,600)}catch(x){}
 if(!ZV||ZV.g.fen()!=f)return;ZV.busy=false;ZV.ev=e;renderZen()}
function zVarTap(n){if(!GV.loaded)return;if(!ZV)ZV={base:Z.i,g:new Chess(zVarStartFen()),sel:null,ev:null,busy:false};
 const g=ZV.g,p=g.get(n);
 if(p&&p.color==g.turn()){ZV.sel=ZV.sel==n?null:n;renderZen();return}
 if(!ZV.sel){if(!g.history().length)ZV=null;return}
 const legal=g.moves({square:ZV.sel,verbose:true}).filter(m=>m.to==n);if(!legal.length){ZV.sel=null;renderZen();return}
 g.move({from:ZV.sel,to:n,promotion:legal.some(x=>x.promotion)?'q':undefined});ZV.sel=null;zVarEval()}
function renderVar(){
 const g=ZV.g,fen=g.fen(),B=parse(fen.split(' ')[0]),hv=g.history({verbose:true}),lm=hv.length?hv[hv.length-1]:null;let targets={};
 renderAnalysisBoard({fen,flip:Z.flip,last:lm,sel:ZV.sel,onTap:zVarTap});
 
 // Pfeil: bester Zug in der Stellung
 const e=ZV.ev,sv=$('zov');
 if(e&&e.best){const pt=s=>{const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(Z.flip?7-f:f)+.5,(Z.flip?r:7-r)+.5]},[x1,y1]=pt(e.best.slice(0,2)),[x2,y2]=pt(e.best.slice(2,4));
  sv.innerHTML=`<defs><marker id="zvb" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL.b}"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL.b}" stroke-width=".16" stroke-linecap="round" marker-end="url(#zvb)" opacity=".85"/>`}else sv.innerHTML='';
 if(e){const mine={cp:e.cp==null?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate==null?null:(GV.my=='w'?e.mate:-e.mate)},v=pov(e,GV.my);$('zevalfill').style.width=((v+1)/2*100)+'%';$('zevaltx').textContent=fmtEval(mine)}
 // Karte
 const f0=new Chess(GV.fens[ZV.base]).fen().split(' '),bl=f0[1]=='b',n0=+f0[5]||1;
 const mv=hv.map((m,i)=>{const n=n0+Math.floor((i+(bl?1:0))/2),w=bl?i%2==1:i%2==0;return(w||i==0?(w?n+'. ':n+'… '):'')+de(m.san)}).join(' ');
 $('zicon').textContent='';$('zicon').style.background='transparent';$('znum').textContent='';$('zlabel').textContent=T('var.title');$('zev').textContent='';$('zsrc').textContent='';
 let best='';if(e&&e.best&&!g.game_over()){try{best=de(uciSan(new Chess(fen),e.best))}catch(x){}}
 const tx=$('ztext');tx.className='ztext';
 tx.innerHTML=(mv?`<p data-ui="caption"><b>${esc(mv)}</b></p>`:'')+`<p data-ui="muted-caption">${ZV.busy?esc(T('var.calc')):e?esc(T('var.eval',{v:fmtEval({cp:e.cp==null?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate==null?null:(GV.my=='w'?e.mate:-e.mate)})}))+(best?' · '+esc(T('var.best',{m:best})):''):''}</p>`+
  `<div class="zplainbtns"><button class="btn" data-zv="u">${esc(T('var.undo'))}</button><button class="btn pri" data-zv="x">${esc(T('var.back'))}</button></div>`;
 tx.querySelectorAll('[data-zv]').forEach(b=>b.onclick=()=>{if(b.dataset.zv=='x'){zVarExit();return}$('zprev').click()});
 zNavLbl()}
/* ================= „Neue Partie“: Farbe und Bedenkzeit in einem Fenster ================= */
const NG={col:ls.get('ot-ngcol','w'),tc:CK.tc,cb:null};
function ngOpen(o){NG.cb=o.go;NG.col=o.col||ls.get('ot-ngcol','w');NG.tc=CK.tc;$('ngtitle').textContent=o.title||T('ng.title');
 $('ngtime').classList.toggle('hide',!!o.noTime);$('nghint').textContent=o.hint||'';$('nggo').textContent=o.btn||T('ng.go');ngMark();$('ngw').classList.remove('hide');document.body.classList.add('modal-on')}
function ngClose(){$('ngw').classList.add('hide');document.body.classList.remove('modal-on')}
function ngMark(){$('ngcol').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c==NG.col));$('ngtc').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==NG.tc))}
$('ngcol').querySelectorAll('button').forEach(b=>b.onclick=()=>{NG.col=b.dataset.c;ngMark()});
$('ngtc').querySelectorAll('button').forEach(b=>b.onclick=()=>{NG.tc=b.dataset.t;ngMark()});
$('ngx').onclick=$('ngno').onclick=ngClose;$('ngw').onclick=e=>{if(e.target.id=='ngw')ngClose()};
$('nggo').onclick=()=>{ls.set('ot-ngcol',NG.col);const col=NG.col=='r'?(Math.random()<.5?'w':'b'):NG.col;CK.tc=NG.tc;ls.set('ot-tc',CK.tc);ngClose();if(NG.cb)NG.cb(col,NG.col)};
function newBotGame(c){ngOpen({title:T('ng.vs',{n:c.n}),go:col=>spGuard(()=>{SP.c=c.id;ls.set('ot-char',c.id);side=col;if(view!='spiel')setView('spiel');setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})})})}
/* ================= Zen-Modus =================
   Das Brett bleibt, wo es ist. Alles andere wird nur unsichtbar (der Platz bleibt),
   deshalb verschiebt sich nichts und das Brett kennt immer seine Position.
   Ein: Knopf oben rechts. Aus: derselbe Knopf, Esc,
   Tabwechsel oder Ende von Partie/Endspiel/Match. */
const ZEN={on:false,host:null,marks:[]};
function zenAllowed(){return ls.get('ot-zen','1')!='0'}
function zenHost(){const z=$('zen');if(z&&!z.classList.contains('hide')&&z.offsetParent)return z;return document.querySelector('.bwrap')}
function zenOn(){if(ZEN.on)return;const h=zenHost();if(!h)return;
 const keep=[...h.querySelectorAll('.bbox,.zbbox,#nav,#znav')].filter(e=>e.offsetParent);if(!keep.length)return;keep.push($('zentop'));if(h.classList.contains('bwrap')&&mode=='play'&&ckOn())keep.push($('ocard'));
 clearTimeout(ZEN.t);zenUnmark();ZEN.on=true;ZEN.host=h;
 keep.forEach(k=>{k.classList.add('zkeep');for(let p=k;p&&p!==document.body;p=p.parentElement){if(!p.classList.contains('zk')){p.classList.add('zk');ZEN.marks.push(p)}}});
 try{$('zmenu').classList.add('hide')}catch(e){stErr(e)}document.body.classList.add('zfocus');zenLabel()}
function zenUnmark(){ZEN.marks.forEach(e=>e.classList.remove('zk','zkeep'));ZEN.marks=[]}
function zenOff(){if(!ZEN.on)return;ZEN.on=false;ZEN.host=null;document.body.classList.remove('zfocus');zenLabel();clearTimeout(ZEN.t);ZEN.t=setTimeout(zenUnmark,400)}
function zenToggle(){ZEN.on?zenOff():zenOn()}
/* Am Ende von Partie, Endspiel oder Match Zen verlassen, damit Ergebnis und Knöpfe sichtbar sind */
function zenDone(){if(!ZEN.on)return;const fin=(mode=='play'&&game&&(game.game_over()||PG.over))||(mode=='endg'&&EG.state&&/done|won|lost|end/.test(EG.state))||(mode=='match'&&MT.d&&MT.d.status!='active');if(fin)zenOff()}
function zenLabel(){
 const b=$('zentop')
 const text=ZEN.on?trRaw('Zen-Modus beenden'):trRaw('Zen-Modus: nur das Brett')
 b.title=text
 b.setAttribute('aria-label',text)
 b.setAttribute('aria-pressed',String(ZEN.on))
}
// Beide Brettansichten haben denselben Platz für den Fokusknopf.
function syncTopAction(){
 const board=(!$('grid').classList.contains('hide')&&!document.body.classList.contains('spsel'))||!$('zen').classList.contains('hide')
 const focus=board&&zenAllowed()
 $('zentop').classList.toggle('hide',!focus)
 $('zmenub').classList.toggle('hide',focus)
 $('zmenub').title=trRaw('Einstellungen')
 $('zmenub').setAttribute('aria-label',$('zmenub').title)
 $('zmenu').classList.add('hide')
 zenLabel()
 // Die eigenständige Version hat zusätzliche Werkzeuge im Brettmenü.
 if(!window.__NC){
  const more=$('zmore')
  if(more){
   more.classList.toggle('hide',!focus)
   if(focus)document.querySelector(view==='game'?'#zen .ztop':'.bwrap .otop').appendChild(more)
  }
 }
}
function setZenAllowed(on){
 ls.set('ot-zen',on?'1':'0')
 $('zzenon').checked=on
 if(!on)zenOff()
 syncTopAction()
}
$('zentop').onclick=e=>{e.stopPropagation();zenToggle()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ZEN.on)zenOff()})
$('zzenon').checked=zenAllowed()
$('zzenon').onchange=e=>setZenAllowed(e.target.checked)
/* ================= Lernen → Endspiele ================= */
const ENDG=[
 {id:'kqk',t:'Dame gegen König',fen:'8/8/8/4k3/8/8/8/4K2Q w - - 0 1',goal:'mate',lim:20,tx:'Drück den König mit der Dame an den Rand – halte dabei Springerabstand. Dann holt dein König auf, und die Dame setzt matt. Vorsicht: Lass dem König immer ein Feld, sonst ist es Patt.'},
 {id:'krk',t:'Turm gegen König',fen:'8/8/8/4k3/8/8/8/R3K3 w - - 0 1',goal:'mate',lim:30,tx:'Schneide den König mit dem Turm ab und verkleinere seinen Kasten Reihe für Reihe. Bring deinen König in Opposition – dann gibt der Turm Schach am Rand.'},
 {id:'krrk',t:'Zwei Türme: Treppenmatt',fen:'8/8/3k4/8/8/8/8/R3K2R w - - 0 1',goal:'mate',lim:12,tx:'Die Türme schieben den König abwechselnd Reihe um Reihe zum Rand, wie auf einer Treppe. Kommt er einem Turm zu nahe, zieh den Turm weit weg auf die andere Seite.'},
 {id:'kpk',t:'Bauer durchbringen',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promote',lim:20,tx:'Dein König steht vor dem Bauern – das ist der Schlüssel. Nutze die Opposition: Zieh so, dass der gegnerische König ausweichen muss, und begleite den Bauern zur Grundreihe.'},
 {id:'kpkd',t:'Remis halten (König gegen Bauer)',fen:'4k3/8/8/4K3/4P3/8/8/8 b - - 0 1',goal:'draw',lim:30,tx:'Du verteidigst mit Schwarz. Bleib vor dem Bauern und halte die Opposition: Wenn der weiße König vorrückt, stell dich ihm gegenüber. Steht dein König vor dem Bauern, ist es Remis.'},
 {id:'lucena',t:'Lucena-Stellung',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',goal:'promote',lim:20,tx:'Die wichtigste Gewinnstellung im Turmendspiel: Schneide den König ab, bring den Turm auf die 4. Reihe und „bau eine Brücke“, damit dein König vor Turmschachs geschützt ist.'},
 {id:'philidor',t:'Philidor-Stellung',fen:'4k3/8/r7/4PK2/8/8/8/7R b - - 0 1',goal:'draw',lim:30,tx:'Die wichtigste Remis-Technik: Halte deinen Turm auf der 6. Reihe, bis der weiße Bauer vorrückt. Dann geh mit dem Turm nach hinten und gib Schach von hinten.'}];
const EG={i:+ls.get('ot-egi','0')||0,g:new Chess(),state:'idle',hinted:false,msg:'',arrow:null,my:'w',plies:0};
function egRes(){try{return JSON.parse(ls.get('ot-endg','{}'))||{}}catch(e){return{}}}
function endOpen(){extEnter('endg');renderEnd();endStart()}
function renderEnd(){const R=egRes();
 $('endbody').innerHTML=`<div class="charlist">`+ENDG.map((e,i)=>{const r=R[e.id];return`<button class="chr eg${i==EG.i?' on':''}" data-i="${i}"><span class="ce">${r?`<span class="chkd" data-ui="background" style="--ui-background:${r.help?ART.gold:ART.success}">${icon('check')}</span>`:'♜'}</span><span><b>${esc(e.t)}</b><small>Ziel: ${e.goal=='mate'?`Matt in höchstens ${e.lim} Zügen`:e.goal=='promote'?'Bauer umwandeln':`Remis halten (${e.lim} Züge)`} · du spielst ${e.fen.split(' ')[1]=='w'?'Weiß':'Schwarz'}</small></span></button>`}).join('')+`</div>`;
 $('endbody').querySelectorAll('.eg').forEach(b=>b.onclick=()=>{EG.i=+b.dataset.i;ls.set('ot-egi',String(EG.i));renderEnd();endStart();window.scrollTo({top:0,behavior:'smooth'})})}
function endStart(){const e=ENDG[EG.i];EG.g=new Chess(e.fen);EG.decision=null;EG.my=EG.g.turn();EG.state='try';EG.hinted=false;EG.msg='';EG.arrow=null;EG.plies=0;flip=EG.my=='b';hintSq=null;sel=null;draw()}
function endArrows(){return EG.arrow?[['b',EG.arrow.slice(0,4)]]:[]}
function endCard(){const e=ENDG[EG.i],n=Math.ceil(EG.plies/2);
 $('otitle').textContent='♜ '+e.t;$('oprogtx').textContent=EG.state=='try'||EG.state=='think'?`Zug ${n}/${e.lim}`:'';$('otrack').innerHTML='';
 $('onum').textContent='';$('olabel').textContent=EG.state=='win'?'✓ Geschafft!':EG.state=='lost'?'Nicht geschafft':e.goal=='mate'?'Setz matt':e.goal=='promote'?'Wandle den Bauern um':'Halte Remis';
 $('oside').textContent=EG.my=='w'?'du Weiß':'du Schwarz';{let q='';if(EG.state=='try'&&!EG.msg)try{q=thinkHTML(EG.g,coOnL()?coach().id:'')+'<br>'}catch(x){stErr(x)}const t=(EG.msg?EG.msg+'<br>':q)+`<small>${esc(e.tx)}</small>`;$('otext').innerHTML=coOnL()?coBubHTML(t,EG.state=='win'?'praise':EG.state=='lost'?'crit':''):t}
 extRow(EG.state=='try'?'Tipp':'—','Neu starten');$('prepa').disabled=EG.state!='try'}
function endFinish(ok,t){if(ok)tdEvent('end',{id:ENDG[EG.i].id});try{if(!EG.hinted)thinkCount(ok,thinkKey(),EG.decision);hjSave()}catch(e){stErr(e)}EG.state=ok?'win':'lost';EG.msg=t;coFly(ok?'begeistert':'besorgt',lastTo(EG.g),{text:String(t||'').replace(/<[^>]+>/g,'').slice(0,40)});if(ok){try{hjCount('end',{id:ENDG[EG.i].id})}catch(e){stErr(e)}try{const hs=hjTrainSay('end');if(hs)EG.msg+=' '+hs}catch(e){stErr(e)}const R=egRes(),e=ENDG[EG.i],prev=R[e.id];R[e.id]={help:EG.hinted&&(!prev||prev.help)};ls.set('ot-endg',JSON.stringify(R));try{stPush('endg')}catch(x){}renderEnd()}draw()}
function endCheck(){const e=ENDG[EG.i],g=EG.g;
 if(g.in_checkmate()){if(g.turn()!=EG.my){endFinish(true,e.goal=='draw'?'Matt – das ist mehr als Remis!':'Matt!');}else endFinish(false,'Du bist matt.');return true}
 if(g.in_draw()||g.in_stalemate()||g.insufficient_material()||g.in_threefold_repetition()){endFinish(e.goal=='draw',e.goal=='draw'?'Remis – gut verteidigt!':g.in_stalemate()?'Patt! Der König hatte kein Feld mehr.':'Remis – das reicht hier nicht.');return true}
 const h=g.history({verbose:true}),last=h[h.length-1];
 if(last&&last.flags.includes('p')){const mine=last.color==EG.my;if(e.goal=='promote'&&mine){endFinish(true,T('learn.promoted'));return true}if(e.goal=='draw'&&!mine){endFinish(false,'Der Bauer ist durch.');return true}}
 if(Math.ceil(EG.plies/2)>=e.lim&&g.turn()==EG.my){endFinish(e.goal=='draw',e.goal=='draw'?T('learn.held',{n:e.lim}):'Zu viele Züge gebraucht.');return true}
 return false}
async function endTap(n){if(EG.state!='try')return;const r=extSel(n);if(!r)return;
 EG.decision=EG.g.fen();mvUci(EG.g,r.u);EG.plies++;EG.arrow=null;hintSq=null;EG.msg='';if(endCheck())return;
 EG.state='think';draw();const e0=EG.g;const a=await evalPos(EG.g.fen(),500);if(EG.g!==e0||mode!='endg')return;
 if(a&&a.best){mvUci(EG.g,a.best);EG.plies++}EG.state='try';if(!endCheck())draw()}
async function endA(){if(EG.state!='try')return;EG.hinted=true;thinkOn();EG.msg='Stockfish schlägt vor …';draw();const a=await evalPos(EG.g.fen(),600);if(a&&a.best){EG.arrow=a.best;EG.msg=`Tipp: ${de(uciSan(EG.g,a.best))}`}else EG.msg='Kein Tipp verfügbar.';draw()}
function endB(){endStart()}

async function liveInfo(){if(!window.__SERVER||typeof api!='function'){$('liveacc').textContent='';return}
 try{const j=await api('/api/me');const a=[];if(j.user.lichess)a.push('Lichess: '+j.user.lichess);if(j.user.chesscom)a.push('Chess.com: '+j.user.chesscom);
  $('liveacc').innerHTML=(a.length?`${esc(stT(['Deine Konten:','Your accounts:']))} ${esc(a.join(' · '))}. ${esc(stT(['Nach dem Spielen holst du deine Partien unter „Meine Partien“.','After playing, fetch your games under “My games”.']))}`:esc(stT(['Trag deinen Namen bei Lichess oder Chess.com unter „Meine Partien“ ein. Dann holt der Trainer deine Live-Partien.','Enter your Lichess or Chess.com name under “My games”. Then the trainer fetches your live games.'])))+` <button type="button" class="btn sm" data-pvgo="">${esc(stT(['Meine Partien','My games']))}</button>`}catch(e){stErr(e)}}


/* ---------- Eröffnungen im Listen-Stil (wie Taktik/Endspiele) ---------- */
/* Short opening lessons share their progress across mentors. */
const olT=(de,en)=>HJ_DE()?de:trRaw(de);
function olActive(){return OTRAIN&&OTRAIN.name===line.name&&OTRAIN.side===side&&['learn','drill'].includes(mode)?OTRAIN:null}
function olLimit(){const o=olActive();return o?ST_LEARNING.limit(line,side,o.count):line.san.length}
function olSpec(only,mentor=coach().id,daily=false){const x=daily?ST_LEARNING.dailyOpening(REP,lmGet(),mentor,Date.now()):ST_LEARNING.next(REP,lmGet(),mentor,Date.now(),only);return x?Object.assign({},x,{mentor,name:REP[x.rep].line.name,side:REP[x.rep].side}):null}
function olStage(o){return o.review?olT('Wiederholen','Review'):o.stage==='see'?olT('Kennenlernen','Discover'):o.stage==='guide'?olT('Mit Hilfe üben','Guided practice'):olT('Selbstständig spielen','Recall')}
function olTitle(o){return olStage(o)+': '+trRaw(o.name)}
function olDetail(o){return trRaw(o.side==='b'?'Schwarz':'Weiß')+' · '+olT('Die ersten {n} eigenen Züge','Your first {n} moves').replace('{n}',o.count)+' · '+(o.stage==='see'?olT('Zug für Zug mit Erklärung','Step by step with explanations'):o.stage==='guide'?olT('Hinweise erlaubt','Hints welcome'):olT('ohne Fehler und ohne Hinweise','without mistakes or hints'))}
function olStart(spec,story){
 guard(()=>{
  const r=REP[spec.rep];if(!r)return;
  if(!story){HJ.train=null;hjBackHide()}
  if(view!=='auto')setView('auto');
  W=r.w;line=r.line;side=r.side;$('rep').value=String(spec.rep);ls.set('ot-rep',String(spec.rep));
  OTRAIN=Object.assign({},spec,{name:line.name,side,count:Math.min(spec.count,ST_LEARNING.ownCount(line,side)),visited:new Set(),solved:new Set(),hinted:new Set(),mistakes:{},done:false});
  flip=side==='b';info();setMode(spec.stage==='see'?'learn':'drill',true);window.scrollTo({top:0,behavior:'smooth'});
 });
}
function olStatus(){
 const o=olActive();
 $('grid').classList.toggle('ol-active',!!o);
 const testing=!!o&&o.stage==='recall'&&!o.done;
 $('grid').classList.toggle('ol-test',testing);
 for(const id of ['show','copy','study'])$(id).disabled=testing;
 if(testing)$('pgn').classList.add('hide');
 let el=$('openingLesson');if(!o){if(el)el.classList.add('hide');return}
 if(!el){el=document.createElement('section');el.id='openingLesson';el.className='gcard';el.setAttribute('aria-live','polite');const box=$('board').closest('.bbox')||$('board');box.parentNode.insertBefore(el,box)}
 el.classList.remove('hide');el.innerHTML='';const b=document.createElement('b');b.textContent=olStage(o);el.appendChild(b);
 const p=document.createElement('p');p.className='hint';p.textContent=o.feedback||olDetail(o);el.appendChild(p);
 if(o.stage==='guide'&&!o.done&&myDrill()){const u=line.uci[ply];if(!hintSq)hintSq=u.slice(0,2);o.hinted.add(ply);b.textContent+=' · '+u.slice(0,2)+' → '+u.slice(2,4)}
 const button=(label,fn)=>{const bt=document.createElement('button');bt.type='button';bt.className='btn pri';bt.textContent=label;bt.onclick=fn;el.appendChild(bt)};
 if(!o.done&&o.stage==='see'&&ply===olLimit()){
  const gap=Array.from({length:ply},(_,i)=>i).find(i=>!o.visited.has(i));
  if(gap!=null)button(olT('Fehlende Züge ansehen','View skipped moves'),()=>{ply=gap;draw()});
 }
 if(o.done){
  const mission=hjMis('line')
  const next=mission?.task.count&&o.stage==='see'?{...o,stage:'recall'}:olSpec(o.rep,o.mentor);
  if(!o.passed)button(olT('Abschnitt wiederholen','Retry section'),()=>olStart(o,!!HJ.train));
  else if(next)button(olT('Nächster Lernschritt','Next learning step')+' · '+olStage(next),()=>olStart(next,!!mission));
  else{
   const s=ST_LEARNING.segment(lmGet()[o.name],o.side,o.count);
   if(s&&s.due)p.textContent+=' '+olT('Wiederholen','Review')+' · '+new Date(s.due).toLocaleDateString(LANG,{day:'numeric',month:'short'});
   button(T('train.back'),()=>goTab('train'));
  }
 }
}
function olLearnEnd(){const o=olActive();if(!o||o.stage!=='see'||o.done)return;o.visited.add(ply);const n=olLimit();if(ply!==n||Array.from({length:n+1},(_,i)=>i).some(i=>!o.visited.has(i)))return;olFinish()}
// Nur abgeschlossene Versuche derselben Variante, Farbe und Abschnittslänge vergleichen.
function olReview(o,previous){
 if(o.stage!=='recall')return ''
 if(o.passed)return previous?.passed===false?T('lesson.improved'):''
 const candidates=Object.keys(o.mistakes).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<olLimit()&&i%2===(o.side==='b'?1:0)&&o.mistakes[i]>0)
 const repeated=i=>o.mistakes[i]>1||previous?.mistakes?.[i]>0
 const i=candidates.find(repeated)??candidates[0]
 if(i===undefined)return o.hinted.size?T('lesson.hint'):''
 return T(repeated(i)?'lesson.repeat':'lesson.retry',{n:Math.floor(i/2)+1,move:de(line.san[i])})
}
function olFinish(){
 const o=olActive();if(!o||o.done)return;
 if(o.stage!=='see'&&o.solved.size<o.count)return;
 const m=lmGet(),result={errors:errs,hints:o.hinted.size,mistakes:o.mistakes};
 const previous=ST_LEARNING.segment(m[line.name],side,o.count)?.attempts?.filter(a=>a.stage==='recall').at(-1)
 const rec=ST_LEARNING.record(m[line.name],line,side,o.count,o.stage,result,Date.now());m[line.name]=rec.entry;
 o.done=true;o.passed=rec.passed;o.feedback=olReview(o,previous)||(rec.passed?(o.stage==='see'?olT('Angesehen. Als Nächstes probierst du es selbst.','Viewed. Next, try it yourself.'):o.stage==='guide'?olT('Mit Unterstützung geschafft. Das zählt als Fortschritt.','Completed with support. That counts as progress.'):olT('Selbstständig geschafft. Wir wiederholen mit Abstand.','Completed independently. We will review after a break.')):olT('Geschafft mit Unterstützung. Für den selbstständigen Nachweis versuche diesen Abschnitt erneut — dein Fortschritt bleibt erhalten.','Completed with support. Try this section again for independent recall — your progress is kept.'));
 ls.set('ot-lm',JSON.stringify(m));stPush('lm');TV.sk=null;
 tdEvent('opening',{name:o.name,side:o.side,count:o.count,stage:o.stage,passed:rec.passed});
 if(rec.passed)hjCount('line');
 renderRepList();olStatus();msg('');
}
function olLegacyResult(clean){
 const m=lmGet(),old=m[line.name]||{},now=Date.now();let e=old;
 // Keep full attempt histories only for scheduled repertoire lines (200 kB state limit).
 if(!REP.some(r=>r.line===line&&r.side===side)){
  e={...old,updated:now,clean:!!old.clean||clean,learning:old.learning||{}};
 }else ST_LEARNING.sections(line,side).forEach(count=>{const r=ST_LEARNING.record(e,line,side,count,'recall',{errors:errs,hints:openingHints},now);e=r.entry;tdEvent('opening',{name:line.name,side,count,stage:'recall',passed:r.passed})});
 e.n=(old.n||0)+1;m[line.name]=e;ls.set('ot-lm',JSON.stringify(m));TV.sk=null;stPush('lm');
}
function olProgress(e,r){
 const ss=ST_LEARNING.sections(r.line,r.side),a=ss.map(n=>ST_LEARNING.state(e,r.line,r.side,n)),seen=a.filter(s=>s.seen).length,guided=a.filter(s=>s.guided).length,master=a.filter(s=>(s.days||[]).length>=2).length;
 return olT('Abschnitte: {s} angesehen · {g} geübt · {m}/{n} gefestigt','Sections: {s} viewed · {g} practised · {m}/{n} retained').replace('{s}',seen).replace('{g}',guided).replace('{m}',master).replace('{n}',ss.length);
}
function olDueEntry(e){return!!(e&&((e.learning&&Object.values(e.learning).some(s=>s.days&&s.days.length&&s.due&&s.due<=Date.now()))))}

function lmGet(){try{return JSON.parse(ls.get('ot-lm','{}'))||{}}catch(e){return{}}}
let lastDone='';
/* Wiederholung nach Vergessenskurve (Leitner): Kästchen 0–5, Abstände in Tagen */
const SRS_D=[0,1,3,7,14,30],DAY=86400000;
function srsDue(e){return olDueEntry(e)}
function srsLbl(e){if(!e)return T('srs.new');if(!e.learning)return olT('Frühere Übung gespeichert','Previous practice saved');if(srsDue(e))return T('srs.due');const times=Object.values(e.learning).filter(s=>s.days&&s.days.length&&s.due).map(s=>s.due);if(!times.length)return olT('Gelerntes weiterüben','Continue learning');const d=Math.ceil((Math.min(...times)-Date.now())/DAY);return d<=1?T('srs.tom'):T('srs.in',{n:d})}
function srsCount(){return new Set(ST_LEARNING.reviews(REP,lmGet(),Date.now()).map(x=>x.rep)).size}
function lineDone(clean){const key=reqId+'|'+line.name;if(lastDone==key)return;lastDone=key;olLegacyResult(clean);try{hjCount('line')}catch(e){stErr(e)}renderRepList()}

function renderRepList(){
 if(!$('replist'))return;const m=lmGet(),mark=(e,f)=>{if(!e)return f;const seg=Object.values(e.learning||{}),recall=seg.some(x=>(x.days||[]).length),guided=seg.some(x=>x.guided),label=recall?olT('Abschnitt selbstständig geschafft','Section completed independently'):guided?olT('Mit Unterstützung geübt','Practised with support'):e.learning?olT('Mit Erklärung angesehen','Viewed with explanations'):olT('Frühere Übung gespeichert','Previous practice saved');return `<span class="chkd" data-ui="background" style="--ui-background:${recall?ART.success:guided?ART.gold:ART.info}" title="${esc(label)}">${icon('check')}</span>`};
 const curRep=view=='auto'?REP.findIndex(r=>r.line===line):-1;
 $('replist').innerHTML=REP.map((r,i)=>{const e=m[r.line.name];return`<button class="chr eg${i==curRep?' on':''}" data-r="${i}"><span class="ce">${mark(e,r.side=='w'?'♔':'♚')}</span><span><b>${esc(trRaw(r.line.name))}</b><small>${esc(T(r.side=='w'?'tv.l.white':'tv.l.black'))} · ${srsDue(e)?`<span class="srsd">${esc(srsLbl(e))}</span>`:esc(srsLbl(e))}${e?' · '+esc(olProgress(e,r)):''}</small></span></button>`}).join('')+
  `<button class="chr eg${view=='man'?' on':''}" data-r="custom"><span class="ce">${view=='man'?mark(m[line.name],icon('edit')):icon('edit')}</span><span><b>${view=='man'?esc(line.name):'Individuell'}</b><small>${view=='man'?'aus dem Katalog · tippen zum Ändern':`Eine der ${DATA.reduce((a,d)=>a+d.lines.length,0)} Varianten aus dem Katalog wählen`}</small></span></button>`;
 $('replist').querySelectorAll('.chr').forEach(b=>b.onclick=()=>{const v=b.dataset.r;if(v=='custom'&&view=='man'){pickOpen(true);$('manbox').scrollIntoView({behavior:'smooth',block:'start'});return}$('rep').value=v;$('rep').onchange();if(v=='custom')setTimeout(()=>$('manbox').scrollIntoView({behavior:'smooth',block:'start'}),100);else window.scrollTo({top:0,behavior:'smooth'})});
 const learned=REP.filter(r=>m[r.line.name]&&m[r.line.name].n>0).length;
 const next=olSpec(),bt=$('olNext');bt.classList.toggle('hide',!next);
 if(next){bt.textContent=olStage(next)+' · '+trRaw(next.name);bt.onclick=()=>olStart(next)}
 const due=srsCount();$('ostat').innerHTML=`<b>${esc(olT('Repertoire: {n} Varianten kennengelernt','Repertoire: {n} openings explored').replace('{n}',learned))}</b> · ${due?`<span class="srsd">${esc(T('srs.today',{n:due}))}</span>`:esc(T('srs.none'))}`;
}
/* ================= Einheitliche Gegnerliste + „Hinzufügen“ (Spielen und Üben → Gegner) ================= */
const OF={spiel:ls.get('ot-of-spiel','all'),gegner:ls.get('ot-of-gegner','all')};
const OFS=[['all','Alle'],['fav','Favoriten'],['bot','Nachgebaut'],['own','Eigene'],['std','Eingebaut']];
function oppFilter(c,f){return f=='all'||(f=='fav'&&FAVS.has(c.id))||(f=='bot'&&c.bot)||(f=='own'&&c.custom)||(f=='std'&&!c.bot&&!c.custom)}
function oTab(ctx,t){const p=ctx=='spiel'?'so':'go';$(p+'tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));$(p+'-list').classList.toggle('hide',t!='list');$(p+'-add').classList.toggle('hide',t!='add');if(ctx=='spiel'){$('so-live').classList.toggle('hide',t!='live');if(t=='live')liveInfo();$('so-friends').classList.toggle('hide',t!='friends');if(t=='friends')mtList();else if(mode=='match')mtStop()}if(t=='add'){$(p+'-add').appendChild($('addopp'));$('botmake').classList.toggle('hide',!window.__SERVER);$('botmakeoff').classList.toggle('hide',!!window.__SERVER);renderBuild()}}
$('sotabs').querySelectorAll('button').forEach(b=>b.onclick=()=>oTab('spiel',b.dataset.t));
$('gotabs').querySelectorAll('button').forEach(b=>b.onclick=()=>oTab('gegner',b.dataset.t));
$('newchar2').onclick=()=>openEditor(null);
function oppRow(c,ctx,curId){
 if(hjLocked(c.id))return `<div class="chr orow lockd"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo?`<span class="elo">≈ ${c.elo}</span>`:''}<small>${esc(hjLockTx(c.id))}</small></span></div>`;
 const busy=c.bot&&c.status!='ready',st=FAVS.has(c.id),res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,8);
 return `<div class="chr orow${c.id==curId?' on':''}${busy?' busy':''}" data-c="${c.id}" role="button" tabindex="0"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo?`<span class="elo">≈ ${c.elo}</span>`:''}`+
  (busy?`<small>${c.status=='error'?icon('warn')+' '+esc(c.msg||'Fehler'):esc(c.msg||'Wartet …')}</small>${c.status=='error'?`<small><button class="btn sm" data-rebuild="${c.bot}" data-ui="small-space">Neu bauen</button></small>`:`<div class="bprog"><i data-ui="width" style="--ui-width:${c.progress||0}%"></i></div>`}`
  :`<small>${esc(c.sub||c.d||'')}</small><small class="cfav">Mag: ${esc((c.fav&&c.fav.length?c.fav:[...(c.ow||[]),...(c.ob||[])]).slice(0,4).join(', ')||'–')}</small>`)+
  (res.length?`<span class="rres" title="Deine analysierten Partien gegen ${esc(c.n)}">${res.map(chkDot).join('')}</span>`:'')+
  `</span><span class="oact">${busy?'':`<button class="star${st?' on':''}" data-star="${c.id}" aria-label="Favorit">${st?'★':'☆'}</button><button class="cedit" data-edit="${c.id}" aria-label="Bearbeiten">${icon('edit')}</button>`}${c.bot&&c.status!='running'&&c.status!='queued'?`<button class="bdel" data-bdel="${c.bot}" aria-label="Löschen">${icon('trash')}</button>`:''}</span></div>`;
}
const PK={open:false,ctx:'spiel'};
function openPicker(ctx){PK.open=true;PK.ctx=ctx;$('pktitle').textContent=ctx=='spiel'?'Gegner wählen':'Gegner zum Vorbereiten wählen';$('pickw').classList.remove('hide');document.body.classList.add('modal-on');pkPage(false)}
function pkPage(add){$('pkpick').classList.toggle('hide',add);$('pkfoot').classList.toggle('hide',add);$('pkadd').classList.toggle('hide',!add);
 $('pktitle').textContent=add?'Spieler nachbauen':PK.ctx=='spiel'?'Gegner wählen':'Gegner zum Vorbereiten wählen';
 if(add){$('pkaddbody').appendChild($('addopp'));$('botmake').classList.toggle('hide',!window.__SERVER);$('botmakeoff').classList.toggle('hide',!!window.__SERVER);renderBuild();setTimeout(()=>{const n=$('bname');if(n&&window.__SERVER)n.focus()},50)}
 else{$('addstore').appendChild($('addopp'));renderOppList(PK.ctx)}}
function closePicker(){PK.open=false;$('pickw').classList.add('hide');document.body.classList.remove('modal-on');$('addstore').appendChild($('addopp'))}
$('pkx').onclick=closePicker;$('pickw').onclick=e=>{if(e.target.id=='pickw')closePicker()};
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&PK.open)closePicker()});
$('pknew').onclick=()=>{closePicker();openEditor(null)};
$('pkbot').onclick=()=>pkPage(true);$('pkback').onclick=()=>pkPage(false);
function renderOppList(ctx){
 const all=allOpp().filter(c=>!c.hid);
 document.querySelectorAll('.ocount').forEach(x=>x.textContent=`(${all.filter(c=>!c.bot||c.status=='ready').length})`);
 if(!PK.open||PK.ctx!=ctx)return;
 const el=$('pklist'),fe=$('pkfilter'),f=OF[ctx];
 if(ctx=='gegner'||ctx=='spiel'){fe.innerHTML='';fe.classList.add('hide');gPick2(el,ctx);return}fe.classList.remove('hide');
 const curId=ctx=='spiel'?(chosen()?SP.c:null):(PR.c&&PR.c.id);
 fe.innerHTML=OFS.map(([k,t])=>`<button class="chip${k==f?' on':''}" data-f="${k}">${t}</button>`).join('');
 fe.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{OF[ctx]=b.dataset.f;ls.set('ot-of-'+ctx,OF[ctx]);renderOppList(ctx)});
 const list=all.filter(c=>oppFilter(c,f));
 el.innerHTML=list.length?list.map(c=>oppRow(c,ctx,curId)).join(''):`<p class="hint">${f=='fav'?'Noch keine Favoriten – tippe bei einem Gegner auf ☆.':'Keine Gegner in dieser Auswahl.'}</p>`;
 const pick=id=>{closePicker();if(ctx=='spiel')guard(()=>{SP.c=id;ls.set('ot-char',SP.c);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})});else guard(()=>{openPrep(id);window.scrollTo({top:0,behavior:'smooth'})})};
 el.querySelectorAll('.chr').forEach(b=>b.onclick=e=>{if(e.target.closest('button'))return;if(b.classList.contains('busy'))return;pick(b.dataset.c)});
 el.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEditor(b.dataset.edit));
 el.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{const id=b.dataset.star;FAVS.has(id)?FAVS.delete(id):FAVS.add(id);ls.set('ot-favs',JSON.stringify([...FAVS]));renderOppList(ctx)});
 el.querySelectorAll('[data-bdel]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='Löschen?';return}try{await api('/api/bots/'+b.dataset.bdel,{method:'DELETE'});FAVS.delete('b'+b.dataset.bdel);ls.set('ot-favs',JSON.stringify([...FAVS]));if(SP.c=='b'+b.dataset.bdel){SP.c='';ls.set('ot-char','')}loadBots()}catch(e){b.textContent=e.message}});
 el.querySelectorAll('[data-rebuild]').forEach(b=>b.onclick=async()=>{const c=SP.bots.find(x=>x.id==+b.dataset.rebuild);if(c)await makeBot(c.site,c.name)});
}
function curCard(c,ctx){
 if(!c)return`<div class="ocur"><span class="oav big">?</span><div data-ui="flexible"><div class="gplayers">Noch kein Gegner gewählt</div><div class="hint">${ctx=='spiel'?'Such dir einen Gegner aus – eingebaut, selbst erstellt oder einen echten Spieler nachgebaut.':'Wähle, auf wen du dich vorbereiten willst.'}</div></div></div><div class="zbtns"><button class="btn pri" data-pick="1">Gegner wählen</button></div>`;
 const res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,10);
 return `<div class="ocur sm"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><div data-ui="flexible"><div class="gplayers">${esc(c.n)} <span class="elo">≈ ${c.elo}</span></div><div class="hint oline" title="${esc(c.d||'')}">${esc(c.d||c.sub||(c.custom?'Eigener Gegner':''))}</div></div><button class="oswap" data-pick="1" aria-label="Gegner wechseln" title="Gegner wechseln">⇄</button></div>`+
  (res.length?`<div class="rres">Deine Partien: ${res.map(chkDot).join('')}</div>`:'')+
  (ctx=='spiel'?`<div class="zbtns"><button class="btn pri" data-play="1">Neue Partie</button><button class="btn" data-go="ueben">Vorbereiten</button></div>`
  :`<div class="zbtns"><button class="btn pri" data-play="1">Spielen</button><button class="btn${PR.mode=='explore'&&!PR.drill?' on':''}" data-explore="1">Erkunden</button></div>`);
}
function bindCur(el,c,ctx){
 el.querySelectorAll('[data-pick]').forEach(pk=>pk.onclick=()=>openPicker(ctx));
 const pl=el.querySelector('[data-play]');if(pl)pl.onclick=()=>newBotGame(c);
 const ex=el.querySelector('[data-explore]');if(ex)ex.onclick=()=>{try{oppProfile(PR.c||curChar())}catch(e){prepExplore();renderGegner()}};
 const go=el.querySelector('[data-go]');if(go)go.onclick=()=>guard(()=>{ls.set('ot-gegner',c.id);ls.set('ot-usub','gegner');setView('gegner')});
}
function renderFavs(){}
function renderChars(){const c=chosen()?curChar():null;$('scur').innerHTML=curCard(c,'spiel');bindCur($('scur'),c,'spiel');coPlace();renderOppList('spiel');renderBuild()}
function renderGegner(){$('gcur').innerHTML=curCard(PR.c,'gegner');bindCur($('gcur'),PR.c,'gegner');coPlace();renderOppList('gegner');renderTrainList();renderBuild()}
/* Üben → Gegner: zwei Spalten – Reise-Gegner und Spezial-Gegner */
const G_REISE=['lotte','ben','mira','kai','vera','turm','frost','schatten'];
function gPick2(el,ctx){if(!el)return;el.classList.add('gpick2');const de=LANG=='de'||!LANG,all=gegnerList(),cur=ctx=='spiel'?(chosen()?SP.c:null):(PR.c&&PR.c.id);
 const row=c=>{const lk=typeof hjLocked=='function'&&hjLocked(c.id),o=(HJ.s.opp||{})[c.id],won=o&&o.w;
  return`<button class="g2r${c.id==cur?' on':''}${lk?' lockd':''}" data-g2="${esc(c.id)}"${lk?' disabled':''}><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="g2t"><b>${esc(c.n)}</b><small>${lk?icon('lock')+' '+esc(hjLockTx(c.id)):(c.elo?'≈ '+c.elo:'')+(won?' · '+icon('check'):'')}</small></span></button>`};
 const R=G_REISE.map(id=>all.find(c=>c.id==id)||CHARS.find(c=>c.id==id)).filter(c=>c&&(!c.hid||!hjLocked(c.id))&&!(c.id=='frost'&&typeof HJ_SEASON=='function'&&!HJ_SEASON())),
  S=all.filter(c=>!G_REISE.includes(c.id)&&!c.hid);
 el.innerHTML=`<div class="g2col"><p class="gl-h">${icon('map')} ${de?'Reise':'Journey'}</p>${R.map(row).join('')}</div><div class="g2col"><p class="gl-h">${icon('sparkle')} ${de?'Spezial':'Special'}</p>${S.map(row).join('')||`<p class="hint">${de?'Baue echte Spieler von Lichess oder Chess.com nach – oder erstelle eigene Gegner.':'Rebuild real players or create your own.'}</p>`}</div>`;
 el.querySelectorAll('[data-g2]').forEach(b=>b.onclick=()=>{if(b.disabled)return;closePicker();const id=b.dataset.g2;if(ctx=='spiel'){spGuard(()=>{SP.c=id;ls.set('ot-char',id);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})})}else{openPrep(id);window.scrollTo({top:0,behavior:'smooth'})}});}
function engHint(){if(!window.__SERVER||typeof api!='function'||engHint.done)return;engHint.done=1;api('/api/me').then(m=>{const ok=m&&m.engine&&m.engine.remote;const h=$('botengoff');if(h)h.classList.toggle('hide',!!ok)}).catch(()=>{})}
function renderBuild(){try{engHint()}catch(e){stErr(e)}const b=SP.bots.filter(x=>x.status!='ready');
 $('bbuild').innerHTML=b.length?'<h4>Im Bau</h4>'+b.map(x=>`<div class="bb"><b>${esc(x.name)}</b> <small>${x.site=='lichess'?'Lichess':'Chess.com'}</small><br><small>${x.status=='error'?icon('warn')+' '+esc(x.msg||'Fehler'):esc(x.msg||'Wartet …')}</small>${x.status=='error'?'':`<div class="bprog"><i data-ui="width" style="--ui-width:${x.progress||0}%"></i></div>`}</div>`).join(''):''}



$('cedx').onclick=$('cedno').onclick=closeEditor;$('cedok').onclick=saveEditor;$('ceddel').onclick=resetEditor;
$('ced').onclick=e=>{if(e.target.id=='ced')closeEditor()};
$('bsite').querySelectorAll('button').forEach(b=>b.onclick=()=>{SP.site=b.dataset.s;$('bsite').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b))});
$('bgo').onclick=()=>{const n=$('bname').value.trim();if(!/^[A-Za-z0-9_-]{2,30}$/.test(n)){$('bmsg').textContent='Bitte einen gültigen Spielernamen eingeben (Buchstaben, Ziffern, _ oder -).';return}makeBot(SP.site,n)};
$('bname').onkeydown=e=>{if(e.key=='Enter')$('bgo').click()};
function sfMove(fen,skill,ms){
 const job=SF.q.then(async()=>{const ok=await sfInit();if(!ok)return null;
  return await new Promise(res=>{const to=setTimeout(()=>SF.w.postMessage('stop'),ms+4000);
   SF.onLine=l=>{if(l.startsWith('bestmove')){clearTimeout(to);SF.onLine=null;SF.w.postMessage('setoption name Skill Level value 20');const b=l.split(' ')[1];res(b&&b!='(none)'?b:null)}};
   SF.w.postMessage('setoption name Skill Level value '+skill);SF.w.postMessage('position fen '+fen);SF.w.postMessage('go movetime '+ms)})});
 SF.q=job.catch(()=>{});return job;
}
function charBook(c){
 const h=game.history({verbose:true}).map(m=>m.from+m.to),prefs=side=='w'?c.ob:c.ow,cands=[];
 DATA.forEach(d=>d.lines.forEach(l=>{if(!prefs.some(p=>l.name.includes(p)))return;if(l.uci.length<=h.length)return;if(h.every((u,i)=>l.uci[i].slice(0,4)==u))cands.push(l)}));
 if(!cands.length)return null;const l=cands[Math.floor(Math.random()*cands.length)];return{u:l.uci[h.length],l};
}
/* ================= Dein Schatten: gebaut aus deinen eigenen Partien =================
   Eröffnungen: deine Züge aus deinen Partien (erste 12 Züge), bevorzugt Wege, auf denen du
   mit der anderen Farbe schlecht abgeschnitten hast. Fallen: Stellungen, in denen du laut
   Auswertung schon danebenlagst. Fehler: so oft wie du, je Partiephase, und von deiner Art
   (lässt z. B. Figuren hängen, wenn du das oft tust). Stärke: deine aktuelle Elo. */
const SH={d:null,busy:null,none:false,t:0};
function shElo(){let e=null;try{e=(HJ.s&&HJ.s.elo)||hjRating()}catch(x){}return Math.round(e||1200)}
function shLoad(){if(SH.d&&Date.now()-SH.t<3e5)return Promise.resolve(SH.d);if(SH.busy)return SH.busy;if(!window.__SERVER||typeof api!='function')return Promise.resolve(null);
 SH.busy=(async()=>{let j;try{j=await api('/api/shadow')}catch(e){SH.busy=null;stErr(e,'Schatten');return SH.d}
  const book={},sc={},traps=new Set(),ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},mot={hang:0,mate:0,mated:0,other:0};let n=0,an=0;
  (j.games||[]).forEach(G=>{const g=new Chess(),us=String(G.u||'').split(' ').filter(Boolean);if(us.length<6)return;n++;
   const win=G.c=='w'?'1-0':'0-1',pts=G.r=='1/2-1/2'?.5:G.r==win?1:(G.r&&G.r!='*'?0:null);
   for(let i=0;i<us.length&&i<30;i++){if(g.turn()==G.c){const k=prepKey(g);
     if(i<24){const b=book[k]=book[k]||{};b[us[i]]=(b[us[i]]||0)+1}
     if(pts!=null){const t=sc[k]=sc[k]||[0,0];t[0]++;t[1]+=pts}}
    if(!mvUci(g,us[i]))break}
   if(G.ph){an++;['o','m','e'].forEach(x=>{if(Array.isArray(G.ph[x]))for(let q=0;q<4;q++)ph[x][q]+=+G.ph[x][q]||0})}
   if(G.mot)for(const q in mot)mot[q]+=+G.mot[q]||0;
   (G.ex||[]).forEach(e=>{try{const t=new Chess();if(t.load(e.fen)&&mvUci(t,e.pre))traps.add(prepKey(t))}catch(x){}})});
  SH.d={book,sc,traps,ph,mot,n,an};SH.t=Date.now();SH.busy=null;SH.none=n<5;
  const c=CHARS.find(x=>x.id=='schatten');if(c&&!SH.none){c.elo=shElo();c.d=`Spielt deine Eröffnungen und macht deine Fehler – gebaut aus ${n} deiner Partien${an?` (${an} ausgewertet)`:''}.`}
  return SH.d})();
 return SH.busy}
function shadowMove(d,play){
 if(game.history().length<=1||!SH.g)SH.g={book:0,trap:0,err:0};
 const fen=game.fen(),k=prepKey(game),ms=game.moves({verbose:true}),ply=game.history().length,PHN={o:'in der Eröffnung',m:'im Mittelspiel',e:'im Endspiel'};
 const after=m=>{const t=new Chess(fen);return mvUci(t,typeof m=='string'?m:m.from+m.to+(m.promotion||''))?t:null};
 // 1) Deine Eröffnungszüge – lieber dorthin, wo du mit der anderen Farbe schlecht stehst
 const b=d.book[k];
 if(b){const c=Object.entries(b).map(([u,n])=>{const t=after(u);if(!t)return null;const k2=prepKey(t),r=d.sc[k2];let w=n*(r&&r[0]>=2?1.6-r[1]/r[0]:1);if(d.traps.has(k2))w*=4;return[u,w]}).filter(Boolean);
  if(c.length){const u=weighted(c);SH.g.book++;return setTimeout(()=>play(u,`Schatten: dein Zug aus ${b[u]} eigenen Partie${b[u]==1?'':'n'}`),450)}}
 // 2) Fallen: Stellungen, in denen du schon danebenlagst
 const tr=ms.filter(m=>{const t=after(m);return t&&d.traps.has(prepKey(t))});
 if(tr.length&&Math.random()<.75&&++SH.g.trap)return setTimeout(()=>play(tr[0],'Schatten: steuert in eine Stellung, in der du schon einmal danebenlagst',ply>2&&!SP.said.trap?(SP.said.trap=1,'Diese Stellung kennst du doch.'):''),500);
 // 3) Fehler wie du, je Partiephase
 const pc=(fen.split(' ')[0].match(/[qrbnQRBN]/g)||[]).length,pk=ply<20?'o':pc<=6?'e':'m',P=d.ph[pk],N=P[3],ok=d.an&&N>=15;
 const br=ok?Math.min(.35,P[0]/N):.06,mr=ok?Math.min(.35,P[1]/N):.06,r=Math.random();
 if(r<br&&ms.length>1){SH.g.err++;const tot=Object.values(d.mot).reduce((a,x)=>a+x,0),hang=tot?d.mot.hang/tot:.5;let pool=ms,kind='Patzer';
  if(Math.random()<hang){const h=ms.filter(m=>m.piece!='p'&&m.piece!='k'&&!m.captured&&(()=>{const t=after(m);return t&&t.moves({verbose:true}).some(x=>x.to==m.to)})());if(h.length){pool=h;kind='lässt eine Figur hängen'}}
  const m=pool[Math.floor(Math.random()*pool.length)];
  return setTimeout(()=>play(m,`Schatten: ${kind} – wie du (${Math.round(br*100)} % deiner Züge ${PHN[pk]})`),500)}
 if(r<br+mr&&++SH.g.err)return think(fen,120,mv=>play(mv,`Schatten: ungenau wie du (${Math.round(mr*100)} % ${PHN[pk]})`));
 // 4) Sonst so stark wie du
 const elo=shElo();
 if(elo>=1800&&!GV.busy){const sk=Math.max(0,Math.min(20,Math.round((elo-1500)/45)));return sfMove(fen,sk,800).then(u=>{if(u)play(u,`Schatten: spielt auf deiner Stärke (≈ ${elo})`);else think(fen,800,mv=>play(mv,$('trace').textContent))})}
 think(fen,Math.min(1500,Math.max(150,(elo-400)/1.5)),mv=>play(mv,`Schatten: spielt auf deiner Stärke (≈ ${elo})`));
}
setTimeout(()=>{try{shLoad()}catch(e){stErr(e)}},4000);
/* Nach der Partie gegen den Schatten: kurze Auswertung – wie oft hast du heute Figuren hängen lassen, wie passt das zu deinen Partien */
function shHangCount(g,me){let n=0;const V={p:1,n:3,b:3,r:5,q:9,k:0},h=g.history({verbose:true}),t=new Chess();
 h.forEach(m=>{t.move(m);if(m.color!=me||t.game_over())return;
  const bad=t.moves({verbose:true}).some(x=>{if(!x.captured||V[x.captured]<3)return false;const u=new Chess(t.fen());u.move(x);const re=u.moves({verbose:true}).some(y=>y.to==x.to);return !re||V[x.captured]-V[x.piece]>=2});
  if(bad)n++});return n}
function shDebrief(){
 try{if(view!='spiel'||SP.c!='schatten'||!game)return;const d=SH.d,G=SH.g||{book:0,trap:0,err:0},hang=shHangCount(game,side),de=LDE();
  const tot=d?Object.values(d.mot).reduce((a,x)=>a+x,0):0,hp=tot?Math.round(d.mot.hang/tot*100):null;
  const won=game.in_checkmate()&&game.turn()!=side;
  const lines=[];
  if(hang)lines.push(de?`Du hast heute ${hang}× eine Figur ungedeckt stehen lassen${hp!=null?` – in deinen Partien sind ${hp} % deiner Fehler genau das`:''}.`:`Today you left a piece hanging ${hang}×${hp!=null?` – in your games that is ${hp} % of your mistakes`:''}.`);
  else lines.push(de?'Heute hast du keine Figur hängen lassen. Das kenne ich von dir gar nicht.':'You left no piece hanging today. That is not like you.');
  if(G.book)lines.push(de?`${G.book} meiner Züge kamen direkt aus deinen eigenen Partien.`:`${G.book} of my moves came straight from your own games.`);
  if(G.trap)lines.push(de?`${G.trap}× habe ich dich in eine Stellung gelockt, in der du schon mal danebenlagst.`:`${G.trap}× I lured you into a position where you once went wrong.`);
  lines.push(won?(de?'Du hast dich selbst geschlagen. Merk dir, wie.':'You beat yourself. Remember how.'):(de?'Vor jedem Zug: Was steht ungedeckt – bei dir und bei mir?':'Before every move: what is undefended – yours and mine?'));
  const last=(game.history({verbose:true}).slice(-1)[0]||{}).to||'e4';
  setTimeout(()=>coAsk(won?'matt':'jubel',last,lines.join(' '),[{t:de?'Analysieren':'Analyse',f:()=>{try{$('playan').click()}catch(e){stErr(e)}}},{t:de?'Nochmal':'Again',pri:true,f:()=>{try{newBotGame(curChar())}catch(e){stErr(e)}}},{t:de?'Schließen':'Close',sm:true,f:()=>{}}],{id:'schatten',n:de?'Dein Schatten':'Your shadow',e:'👤'}),1800);
 }catch(e){stErr(e,'Schatten-Auswertung')}}
function charMove(){
 const c=curChar(),g0=game,t0=performance.now();
 const play=(mv,info,say)=>{if(mode!='play'||game!==g0)return;const r=game.move(typeof mv=='string'?{from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]||'q'}:{from:mv.from,to:mv.to,promotion:mv.promotion||'q'});if(!r){thinking=false;draw();return}SP.say=say||pickSay(c,r,'bot')||SP.react||'';SP.react='';trace(info);thinking=false;if(!afterMove()){draw();coPrefetch()}};
 if(c.id=='schatten'&&(!SH.none||Date.now()-SH.t>3e5)&&window.__SERVER&&typeof api=='function'){shLoad().then(d=>{if(mode!='play'||game!==g0)return;if(d&&!SH.none)shadowMove(d,play);else{SH.none=true;SH.t=SH.t||Date.now();charMove()}});return}
 const bk=c.bot?null:charBook(c);
 if(!bk&&window.__SERVER&&typeof api=='function'){
  const moves=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
  api('/api/play/move',{method:'POST',body:JSON.stringify(c.bot?Object.assign({moves,bot:c.bot},CUST[c.id]&&CUST[c.id].elo?{elo:c.elo}:{}):{moves,elo:c.elo})}).then(j=>{
   const say=j.src=='buch'&&!SP.said.book?(SP.said.book=1,`So spiele ich das auch im echten Leben (${j.note}).`):'';
   setTimeout(()=>play(j.uci,`${c.n}: ${j.src=='maia'?'Maia (menschlicher Zug)':j.src} · ${j.ms} ms`,say),Math.max(0,350-j.ms))
  }).catch(e=>{log('Spiel','Server-Zug fehlgeschlagen: '+e.message+' → lokale Engine');localMove()});
  return}
 localMove();
 function localMove(){
 if(bk){setTimeout(()=>{if(!game)return;const nm=bk.l.name;let say='';if(game.history().length>=2&&!SP.said[nm]){SP.said[nm]=1;say=`${nm} – meine Lieblingseröffnung.`}play(bk.u,`${c.n}: Buchzug · ${Math.round(performance.now()-t0)} ms`,say)},500);return}
 const fen=game.fen(),ms=new Chess(fen).moves({verbose:true}),bl=c.bl!==undefined?c.bl:Math.max(.02,(1800-c.elo)/3000);
 if(bl&&Math.random()<bl&&ms.length>1){setTimeout(()=>{const m=ms[Math.floor(Math.random()*ms.length)];play(m,`${c.n}: unbedachter Zug (Spielstärke ≈ ${c.elo})`)},500);return}
 if(c.sf&&!GV.busy){sfMove(fen,c.sf,c.ms).then(u=>{if(u)play(u,`${c.n}: Stockfish-Stufe ${c.sf} · ${Math.round(performance.now()-t0)} ms`);else think(fen,c.ms,mv=>play(mv,$('trace').textContent))});return}
 think(fen,c.ms||Math.min(1500,Math.max(150,(c.elo-400)/1.5)),mv=>play(mv,$('trace').textContent));
 }
}
function trace(t){$('trace').textContent=t}
function fallbackMove(fen,why){const g=new Chess(fen),ms=g.moves({verbose:true});const caps=ms.filter(m=>m.captured);const m=(caps.length?caps:ms)[Math.floor(Math.random()*(caps.length?caps:ms).length)];trace('Computer: Notfallzug ('+why+')');return m}
function think(fen,ms,cb){
 const id=++reqId;let done=false;
 const finish=(mv,info)=>{if(done||id!=reqId)return;done=true;clearTimeout(to);trace(info);cb(mv)};
 const to=setTimeout(()=>{finish(fallbackMove(fen,'Zeitüberschreitung'),$('trace').textContent)},ms+3000);
 if(!HAS_ENG){finish(fallbackMove(fen,'Engine nicht geladen'),'Computer: Notfallzug (Engine nicht geladen)');return}
 try{
  if(!worker){const src=$('lib').textContent+'\n'+$('eng').textContent+'\nonmessage=function(e){var r=ENG.best(e.data.fen,e.data.ms);postMessage({id:e.data.id,r:r})};';worker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
   worker.onerror=()=>{worker=false};}
  if(worker){worker.onmessage=e=>{const r=e.data.r;if(!r){const m=fallbackMove(fen,'kein Ergebnis');finish(m,$('trace').textContent);return}finish(r,`Computer: berechnet · Tiefe ${r.depth} · ${r.nodes} Stellungen · ${r.ms} ms`)};worker.postMessage({id,fen,ms});return}
 }catch(e){worker=false}
 setTimeout(()=>{try{const r=ENG.best(fen,Math.min(ms,600),3);finish(r,`Computer: berechnet ohne Hintergrundprozess · Tiefe ${r.depth} · ${r.ms} ms`)}catch(e){finish(fallbackMove(fen,'Engine-Fehler'),'Computer: Notfallzug (Engine-Fehler)')}},30);
}
function playTap(n){
 if(PG.over)return;
 if(view=='spiel'&&!chosen()){openPicker('spiel');return}
 if(coachOn()&&CO.wait&&game&&!game.game_over()){if(!coAskNudge()&&CO.last)coAsk('nachdenklich',(game.history({verbose:true}).slice(-1)[0]||{}).to||'e4',coPick(coach().cr),[{t:'↶ Zurück',f:()=>{CO.wait=false;CO.arrows=[];reqId++;game.undo();sel=null;coSay('Gut, versuch es nochmal.','');coPrefetch();draw()}},{t:'Weiter ›',pri:true,f:()=>{CO.wait=false;CO.arrows=[];coSay('');draw();computer()}}]);return}
 if(!game||thinking||pendingPromo||game.game_over()||game.turn()!=side||(coachOn()&&(CO.busy||CO.wait)))return;
 const p=game.get(n);
 if(p&&p.color==side){sel=sel==n?null:n;draw();return}
 if(!sel)return;
 const legal=game.moves({square:sel,verbose:true}).filter(m=>m.to==n);
 if(!legal.length){sel=null;draw();return}
 if(legal.some(m=>m.promotion)){askPromo(sel,n);return}
 doHuman({from:sel,to:n});
}
/* Umwandlung: Der Trainer kommt zum Feld und hält dir die Figuren hin – seine Empfehlung leuchtet. */
function promoPick(from,to){
 const sc={};['q','r','b','n'].forEach(p=>{const t=new Chess(game.fen()),m=t.move({from,to,promotion:p});if(!m){sc[p]=-1e3;return}
  let v={q:9,r:5,b:3.2,n:3}[p];if(t.in_checkmate())v=100;else if(t.in_stalemate()||t.in_draw())v=-100;
  else if(p=='n'&&t.in_check()){const f=to.charCodeAt(0)-97,r=+to[1]-1,opp=t.turn();
   const fork=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].some(([df,dr])=>{const ff=f+df,rr=r+dr;if(ff<0||ff>7||rr<0||rr>7)return false;const q=t.get(String.fromCharCode(97+ff)+(rr+1));return q&&q.color==opp&&'qr'.includes(q.type)});
   if(fork)v=12}
  sc[p]=v});
 const best=Object.keys(sc).sort((a,b)=>sc[b]-sc[a])[0];return{best,sc}}
const PROMO_OPP={lotte:'Waaas? Noch eine Dame? … Na, was nimmst du?',ben:'Na los, verwandel ihn! Dann opfer ich eben noch was.',mira:'Hm. Dann wähl mal mit Bedacht.',
 kai:'Schnell, schnell – welche Figur?',vera:'Ein Bauer am Ziel. Wofür entscheidest du dich?',turm:'Wähle. Und wähle klug.',frost:'Brr … welche Figur soll mich jetzt jagen?',
 schatten:'Ich weiß längst, was du nehmen wirst …'};
function coPromo(from,to,cb){
 try{const opp=!coachOn()&&view=='spiel'?curChar():null,pk=promoPick(from,to),col=game.turn()=='w'?'white':'black',N={q:'queen',r:'rook',b:'bishop',n:'knight'},
  NM=LDE()?{q:'Dame',r:'Turm',b:'Läufer',n:'Springer'}:{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'};
  const why=LDE()?(pk.sc[pk.best]>=100?`${NM[pk.best]} – und es ist Matt!`:pk.best=='n'?'Ein Springer! Schach – und gleich eine Gabel.':pk.best=='r'?'Lieber ein Turm – die Dame wäre Patt!':'Nimm die Dame, Kind – die stärkste Figur.'):(pk.sc[pk.best]>=100?`${NM[pk.best]} – and it's mate!`:pk.best=='n'?'A knight! Check – and a fork.':pk.best=='r'?'Better a rook – a queen would be stalemate!':'Take the queen – the strongest piece.');
  const say=coach().id=='irina'?why.replace(', Kind',''):why;
  const ok=opp?coAsk('schreck',to,LDE()?(PROMO_OPP[opp.id]||'Dein Bauer ist durch – was soll’s werden?'):'Your pawn made it – what will it be?',[],{id:opp.id,n:opp.n,e:opp.e}):coAsk(pk.best=='q'?'stolz':'begeistert',to,say,[]);if(!ok)return false;
  const bx=COF.el.querySelector('.cofbt');bx.classList.add('cofpro');
  ['q','r','b','n'].forEach(p=>{const b=document.createElement('button');b.type='button';b.className='cofpc'+(!opp&&p==pk.best?' tip':'');b.title=NM[p];
   b.innerHTML=`<span class="cg-wrap cofpw"><piece class="${N[p]} ${col}"></piece></span>${!opp&&p==pk.best?`<small>${L2('Tipp','Tip')}</small>`:''}`;b.onclick=e=>{e.stopPropagation();cofCancel();cb(p)};bx.appendChild(b)});
  const x=document.createElement('button');x.type='button';x.className='btn sm cofpx';x.textContent=L2('Abbrechen','Cancel');x.onclick=e=>{e.stopPropagation();cofCancel();cb('')};bx.appendChild(x);
  return true}catch(e){stErr(e,'Umwandlung');return false}}
function askPromo(from,to){
 pendingPromo={from,to};
 if(coPromo(from,to,p=>{const pp=pendingPromo;pendingPromo=null;if(!p||!pp){sel=null;draw();return}doHuman({from:pp.from,to:pp.to,promotion:p})}))return;const el=$('promo');el.classList.remove('hide');
 el.innerHTML='<span class="hint">Umwandeln in:</span>'+[['q','Dame'],['r','Turm'],['b','Läufer'],['n','Springer']].map(([k,t])=>`<button class="btn" data-p="${k}">${t}</button>`).join('')+'<button class="btn" data-p="">Abbrechen</button>';
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const p=b.dataset.p;el.classList.add('hide');const pp=pendingPromo;pendingPromo=null;if(!p){sel=null;draw();return}doHuman({from:pp.from,to:pp.to,promotion:p})});
}
function doHuman(m){
 cofCancel();const fb=game.fen(),r=game.move(m);sel=null;if(!r){draw();return}
 draw(); // Brett sofort auf den neuen Stand – sonst setzt das Nachsynchronisieren die gezogene Figur kurz zurück
 CO.arrows=[];
 if(view=='spiel'){const c=curChar();SP.react=pickSay(c,r,'me');SP.say=SP.react}
 trace('');if(book)msg('');
 if(afterMove())return;
 if(coachOn()){coReview(fb,r).then(pause=>{if(!pause&&game&&!game.game_over()&&game.turn()!=side&&!thinking)computer()});return}
 computer();
}
$('undo').onclick=()=>{if(!game||thinking)return;if(view=='spiel'&&CK.tc!='off'&&!PG.over&&!game.game_over()){msg(LANG=='de'?'Mit Uhr gibt es kein Zurücknehmen.':'No takebacks with a clock.');return}if(coachOn()&&!coach().take)return;CO.gen++;CO.busy=CO.wait=false;CO.arrows=[];coSay('');reqId++;game.undo();if(game.turn()!=side)game.undo();if(game.history().length===0&&side=='b'){draw();computer();return}book=bookMatches();sel=null;msg('Zug zurückgenommen.');trace('');draw()};
$('pdraw').onclick=playDraw;$('presign').onclick=playResign;
// Ergebnis und Züge vor dem Wechsel der Ansicht festhalten. Die Analyse
// derselben Schlussstellung verwendet exakt dasselbe PGN (Server-Duplikatschutz).
function trainerPgn(){
 const result=hjEloRes()||'*',hu=side==='w',bot=view==='spiel'
 const opp=bot?oppLabel(curChar()):'Computer'
 const event=bot?'Partie gegen '+curChar().n:'Trainer-Partie: '+line.name
 const moves=game.history().map((san,i)=>i%2?san:(i/2+1)+'. '+san).join(' ')
 const last=game.__archive
 if(last&&last.moves===moves&&last.result===result)return last.pgn
 const now=new Date().toISOString(),date=now.slice(0,10).replace(/-/g,'.')
 const headers={Event:event,Site:'Schachtrainer',Date:date,UTCDate:date,UTCTime:now.slice(11,19),
  Round:'-',White:hu?'Ich':opp,Black:hu?opp:'Ich',Result:result,GameId:crypto.randomUUID?.()||String(Date.now())}
 if(!bot)headers.Opening=line.name
 if(game.__start){headers.SetUp='1';headers.FEN=game.__start}
 const tags=Object.entries(headers).map(([k,v])=>'['+k+' "'+v.replace(/["\\\r\n\[\]]/g,' ')+'"]').join('\n')
 const pgn=tags+'\n\n'+moves+' '+result+'\n'
 game.__archive={moves,result,pgn}
 return pgn
}
function finishTrainerGame(){
 const finished=game
 if(!finished||finished.__finished)return
 finished.__finished=true
 setTimeout(()=>{if(game===finished&&view==='spiel')coEnd()},0)
 if(view!=='spiel'||mode!=='play'||!hjEloRes())return
 ls.set('ot-spsave','')
 if(window.__SERVER&&finished.history().length){
  const pgn=trainerPgn()
  srvArchiveTrainer(pgn,side,finished.__archive)
 }
}
$('playan').onclick=()=>{
 if(!game||thinking)return;
 if(game.history().length<4){msg('Spiel erst ein paar Züge – dann lohnt sich die Analyse.','bad');return}
 const pgnTxt=trainerPgn(),saved=game.__archive.saved;
 const mySide=side;mode='learn';game=null;
 setView('game');
 const err=loadGame(pgnTxt);if(err){msg(err,'bad');return}
 GV.my=mySide;GV.myKnown=true;GV.showImport=false;$('gpgn').value=pgnTxt;log('Import','Partie aus „Spielen“ übernommen');if(window.__SERVER)srvAddCurrent('trainer',pgnTxt,saved);
 if(GV.an.length)classify();gRender();
 if(GV.cls.length){openZen();return}
 GV.intent='analysis';analyse();
};
$('playchat').onclick=()=>coChat();
/* ---------- Trainer beim Spielen ---------- */
const COACHES=[
 {id:'gustav',rv:'Na, dann schauen wir mal, was ich so erkennen kann.',intro:'Also, {n} … soweit ich das erkennen kann:',qz:'Was macht {n} hier? Rat einfach mal.',rp:'Na los, du bist dran.',ask:'Frag ruhig, ich hör zu.',off:'Hm? Ich hör grad nix – die KI der Nextcloud schweigt.',prep:'Ich glaube, gegen {n} wurde hier das hier gespielt:',e:'🕶️',n:'Der blinde Gustav',lv:'Kreisklasse',d:'Der blinde Dorfmeister von Bauernhain. Hört nur die ganz groben Patzer – und lobt fast alles.',crit:.45,pd:.15,pp:.9,best:false,hints:99,take:true,lob:95,krit:10,
  q:'„Hervorragend! Ich hab zwar nicht alles gesehen, aber das sah prima aus!“',
  pr:['Hervorragend! Ich hab zwar nicht alles gesehen, aber das sah prima aus!','Bravo! So spielt ein echter Meister!','Wunderbar gezogen – glaube ich jedenfalls!','Oh, das gefällt mir! Weiter so!','Großartig! Da bekommt der Gegner aber Angst.','Sehr schön! Ich bin ganz begeistert.'],
  cr:['Hoppla – selbst ich sehe, dass da was schiefging!','Oh weh, das war wohl nichts. Sogar mir fällt das auf!','Huch! Da hängt doch etwas … das merke sogar ich.'],
  hi:['Ich glaube, ich würde {best} spielen. Ganz sicher bin ich mir aber nie.'],
  end:['Was für eine tolle Partie! Ich bin stolz auf dich.']},
 {id:'erna',rv:'Na Kind, lass uns mal schauen, wo du stehst.',intro:'Ich erzähl dir mal was über {n}, Kind.',qz:'Na Kind, was spielt {n} hier wohl? Tipp seinen Lieblingszug.',rp:'Jetzt du, mein Schatz.',ask:'Na, mein Schatz, was möchtest du wissen?',off:'Ach Kind, ich hör dich gerade nicht – die KI der Nextcloud antwortet nicht.',prep:'Gegen {n} hast du hier schon mal gespielt, Kind:',e:'👵',n:'Oma Erna',lv:'Kreisliga',d:'Gustavs Schwester vom Dorfrand. Merkt, wenn eine Figur hängt, und lobt herzlich und oft.',crit:.3,pd:.1,pp:.7,best:false,hints:99,take:true,lob:75,krit:30,
  q:'„Ach Kind, dein Läufer steht ja ganz allein da.“',
  pr:['Fein gemacht, mein Schatz!','Das hast du schön gespielt, Kind.','Siehst du, so geht das! Ich bin stolz auf dich.','Sehr ordentlich – da hätte Opa auch gestaunt.','Gut so! Nimm dir ruhig noch einen Keks.'],
  cr:['Ach Kind, da steht jetzt etwas ganz allein und ungeschützt.','Oje, oje – das kostet dich was. Schau nochmal genau hin.','Na, na, na – das war nicht gut überlegt, mein Schatz.'],
  hi:['Probier doch mal {best}, Kind.'],
  end:['Schön hast du gespielt! Komm bald wieder vorbei.']},
 {id:'theo',rv:'Lass uns ehrlich draufschauen, wo du stehst.',intro:'Kurz zu {n}:',qz:'Was spielt {n} hier? Tippe seinen häufigsten Zug.',rp:'Dein Zug.',ask:'Was möchtest du wissen?',off:'Ich komme gerade nicht durch – die KI der Nextcloud antwortet nicht.',prep:'Gegen {n} wurde hier gespielt:',e:'🧑‍🏫',n:'Trainer Theo',lv:'Landesliga',d:'Der Coach aus der Hütte am Donnerpass. Findet echte Fehler, lobt gute Züge – sachlich und ausgewogen.',crit:.2,pd:.05,pp:.45,best:false,hints:3,take:true,lob:50,krit:50,
  q:'„Guter Zug. Aber achte auf die Fesselung auf der e-Linie.“',
  pr:['Guter Zug.','Sauber gespielt – genau so.','Richtig erkannt, das ist der Plan.','Stark. Du hast die Stellung verstanden.','Ja, das passt.'],
  cr:['Das war ein Fehler – dein Vorteil schrumpft deutlich.','Hier hast du etwas übersehen. Schau dir die Drohungen an.','Nicht gut. Der Gegner kann das ausnutzen.'],
  hi:['Schau dir {best} an.'],
  end:['Ordentliche Partie. Schau dir die Fehler in der Analyse an.']},
 {id:'fridolin',rv:'Eine nüchterne Bestandsaufnahme, bitte sehr.',intro:'Zu {n}, nüchtern betrachtet:',qz:'Nun – welchen Zug bevorzugt {n} hier? Präzise, bitte.',rp:'Ihr Zug. Bitte durchdacht.',ask:'Ja? Eine präzise Frage, bitte.',off:'Bedauerlich: Die KI der Nextcloud antwortet nicht.',prep:'Gegen {n} gespielt – ob das jeweils das Beste war, sei dahingestellt:',e:'🧐',n:'Der spitzfindige Fridolin',lv:'Bundesliga',d:'Der Prüfer aus der Bibliothek an der Höhle. Bemängelt jede Ungenauigkeit; Lob gibt es selten – und meist mit „aber“.',crit:.1,pd:0,pp:.25,best:true,hints:1,take:false,lob:25,krit:75,
  q:'„Hm. Spielbar. Sf3 wäre allerdings präziser gewesen.“',
  pr:['Hm. Korrekt. Ausnahmsweise.','Akzeptabel. Aber ruh dich nicht darauf aus.','Das war der beste Zug. Ich hätte ihn schneller gefunden.','Na also. Geht doch.'],
  cr:['Hm. Spielbar, aber unpräzise.','Ungenau. Das geht besser.','Das kostet dich Vorteil. Unnötig.','Nein, nein, nein. Das war nicht der Zug.'],
  hi:['Na gut, ein Hinweis: {best}. Mehr gibt es nicht.'],
  end:['Viel Licht, mehr Schatten. Analysiere das gründlich.']},
 {id:'irina',rv:'Analyse deiner Leistung.',intro:'{n}. Kurzanalyse:',qz:'{n} am Zug. Sein Zug?',rp:'Zug.',ask:'Frage.',off:'Keine Verbindung zur KI. Später.',prep:'Gespielt gegen {n}:',e:'👑',n:'Die eiserne Irina',lv:'Großmeisterin',d:'Die Hüterin des Turms. Prüft jeden Zug auf einen Viertelbauern genau; Lob nur für Glanzzüge.',crit:.05,pd:0,pp:.08,best:true,hints:0,take:false,lob:5,krit:95,
  q:'„Schwach. Erneut.“',
  pr:['… Respekt.','Gut.','Das war richtig.'],
  cr:['Schwach.','Ungenau.','Falsch.','Das spielt kein Großmeister.'],
  hi:[],
  end:['Du hast noch viel zu lernen. Morgen wieder.']}];
const CO={chat:false,id:ls.get('ot-coach','erna'),on:ls.get('ot-coach-on','1')=='1',pre:null,busy:false,wait:false,used:0,arrows:[],stats:null,gen:0,last:null};
// Der Mentor gilt nur für die gewählte Tagesaufgabe. Freies Spiel behält die Profilwahl.
let trainingCoach=null
const coach=()=>trainingCoach||COACHES.find(c=>c.id==CO.id&&!hjLocked(c.id))||COACHES.find(c=>!hjLocked(c.id))||COACHES[0];
const coachOn=()=>CO.on&&view=='spiel';
const coPick=l=>l&&l.length?l[Math.floor(Math.random()*l.length)]:'';
function coReset(){CO.gen++;CO.pre=null;CO.busy=false;CO.wait=false;CO.used=0;CO.arrows=[];CO.last=null;CO.stats={blun:0,mist:0,inacc:0,praise:0,acc:[]};coSay('')}
function coSay(t,kind,btns,o){
 o=o||{};const el=$('cobub');if(!(coachOn()||o.force&&(view=='spiel'||view=='gegner'))||!t){el.classList.add('hide');$('cobtns').innerHTML='';$('coask').classList.add('hide');CO.chat=false;return}
 const c=coach();el.className='cobub '+(kind||'');$('coav').textContent=c.e;try{hjAvEl($('coav'),c.id)}catch(x){}$('coname').textContent=c.n;$('cotext').textContent=t;$('cotext').classList.remove('open');
 $('coqline').textContent=o.q?'Du: '+o.q:'';$('coqline').classList.toggle('hide',!o.q);$('coask').classList.toggle('hide',!o.ask||!SAMPLE);CO.chat=!!o.force;
 $('cobtns').innerHTML=(btns||[]).map((b,i)=>`<button class="btn${b.pri?' pri':''}" data-cb="${i}">${esc(b.t)}</button>`).join('');
 $('cobtns').querySelectorAll('[data-cb]').forEach(x=>x.onclick=()=>btns[+x.dataset.cb].f());
}
function coUi(){
 coMenu();
 const on=coachOn(),c=coach(),my=game&&!game.game_over()&&game.turn()==side&&!thinking&&!CO.busy;
 const prepV=view=='gegner'&&mode=='prep',r=coPlace();
 r.classList.toggle('hide',!(prepV||view=='spiel'&&mode=='play'));
 $('coon').checked=CO.on;if(CO.on){let a='';try{a=hjAv(c.id)}catch(x){}$('colbl').innerHTML=`Trainer: <span class="tabav"${a}>${c.e}</span> ${esc(c.n)}`}else $('colbl').textContent='Trainer schaut über die Schulter';$('cochg').classList.toggle('hide',!CO.on);
 const left=c.hints>=99?'':` (${Math.max(0,c.hints-CO.used)})`;
 $('cohint').classList.toggle('hide',!on||c.hints<=0);$('cohint').textContent='Tipp'+left;$('cohint').disabled=!my||CO.used>=c.hints||CO.wait;
 if(on&&!c.take)$('undo').disabled=true;
 if(!on&&!CO.chat||view=='gegner'&&!CO.chat)$('cobub').classList.add('hide');
}
function coPrefetch(){if(!coachOn()||!game||game.game_over()||game.turn()!=side)return;const f=game.fen();if(CO.pre&&CO.pre.fen==f)return;CO.pre={fen:f,p:evalPos(f,400)}}
const coWin=e=>side=='w'?WC(e):-WC(e);
/* ================= Trainer kommt zum Feld =================
   Bei besonderen Zügen gleitet der Trainer mit passendem Gesicht und einer kurzen Blase aus seiner
   Sprechblase zum Zielfeld und nach ~1,5 s zurück. Ziehen bricht sofort ab. Bilder: p-<trainer>-<stimmung>.jpg,
   fehlt eins, wird das normale Porträt genommen. */
const LDE=()=>LANG=='de'||!LANG;const L2=(d,e)=>LDE()?d:trRaw(e);
const COF_TX_DE={stolz:['Gut gemacht!','Genau so.','Stark!'],begeistert:['Wunderbar!','Was für ein Zug!','Großartig!'],
 nachdenklich:['Hm … schau nochmal.','Gab es Besseres?','Hm …'],besorgt:['Oh je …','Vorsicht!','Das tut weh …']};
const COF_TX_EN={stolz:['Well done!','Exactly.','Strong!'],begeistert:['Wonderful!','What a move!','Brilliant!'],nachdenklich:['Hmm … look again.','Was there better?','Hmm …'],besorgt:['Oh dear …','Careful!','That hurts …']};
const COF_ME={erna:{stolz:['Schön, Kind!'],begeistert:['Wunderbar, mein Schatz!'],nachdenklich:['Hm, schau nochmal, Kind.'],besorgt:['Oh je, Kind …']},
 irina:{stolz:['Korrekt.'],begeistert:['Bemerkenswert.'],nachdenklich:['Ungenau.'],besorgt:['Das war ein Fehler.']},
 theo:{stolz:['Saubere Sache!'],begeistert:['Wow – Lehrbuch!'],nachdenklich:['Moment mal …'],besorgt:['Autsch!']}};
const COF={el:null,t:0};
function cofCancel(){clearTimeout(COF.t);clearTimeout(COF.t2);if(COF.el){COF.el.remove();COF.el=null}}
function coFly(mood,sq,o){o=o||{};
 try{const lv=typeof fxLevel=='function'?fxLevel():'voll';if(lv=='aus'||!sq)return;cofCancel();
  const c=coach(),id=c.id,bw=o.board||$('board'),host=bw&&bw.parentElement;if(!host||!bw.offsetParent)return;
  const tc=String((typeof CK!='undefined'&&CK.tc)||'off'),blitz=tc!='off'&&parseInt(tc)<5,quiet=mood=='stolz'||blitz;
  const pool=(LDE()&&COF_ME[id]&&COF_ME[id][mood])||(LDE()?COF_TX_DE[mood]:trRaw(COF_TX_EN[mood]))||[''],tx=o.noText?'':o.text!=null?(blitz?'':o.text):quiet?'':pool[Math.floor(Math.random()*pool.length)];// noText: bei gelösten Aufgaben keine Sprechblase über der Stellung – das Lob steht unter dem Brett
  const br=bw.getBoundingClientRect(),hr=host.getBoundingClientRect(),[x,y]=o.flip!=null?(()=>{const f=sq.charCodeAt(0)-97,r=+sq[1]-1;return[(o.flip?7-f:f)+.5,(o.flip?r:7-r)+.5]})():xy(sq),u=br.width/8;
  const left=x>4,top=y<1.6;// neben das Feld zur Brettmitte hin, damit die gezogene Figur sichtbar bleibt
  const ox=Math.max(.45,Math.min(7.55,x+(left?-.95:.95))),oy=Math.max(.45,Math.min(7.55,y+(top?.85:-.75)));
  const cx=br.left-hr.left+ox*u,cy=br.top-hr.top+oy*u;
  const el=document.createElement('div');el.className='cofly'+(ox>4?' l':'')+(top?' t':'')+(lv=='dezent'||REDUCED?' still':'');
  el.innerHTML=`<span class="cofav"></span>${tx?`<span class="cofbub">${esc(tx)}</span>`:''}`;
  el.style.left=cx+'px';el.style.top=cy+'px';
  const av=el.querySelector('.cofav'),base=`${HJ_IMG}p-${id}`,im=new Image();av.style.backgroundImage=`url(${base}.jpg)`;
  im.onload=()=>{av.style.backgroundImage=`url(${base}-${mood}.jpg)`};im.src=`${base}-${mood}.jpg`;
  // Start dort, wo der Trainer in seiner Blase sitzt
  const src=document.querySelector('#ocard .coav, #ocard [data-av]');let dx=0,dy=0;
  if(src&&src.offsetParent&&!el.classList.contains('still')){const r=src.getBoundingClientRect();dx=r.left+r.width/2-(hr.left+cx);dy=r.top+r.height/2-(hr.top+cy)}
  el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');
  host.appendChild(el);COF.el=el;requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')));
  COF.t=setTimeout(()=>{el.classList.remove('in');el.classList.add('out');COF.t2=setTimeout(()=>{if(COF.el===el)cofCancel()},420)},o.ms||(tx?Math.max(1700,700+tx.length*45):1100));
 }catch(e){stErr(e,'Trainer am Feld')}}
/* Trainer hält die Partie an (Fehler mit Zurücknehmen-Angebot): Die Frage erscheint direkt auf dem Brett und bleibt,
   bis man antwortet. Tippt man trotzdem aufs Brett, wackelt sie kurz. */
function coAsk(mood,sq,text,btns,who){
 try{cofCancel();const c=who||coach(),id=c.id,bw=$('board'),host=bw&&bw.parentElement;if(!host||!bw.offsetParent)return false;
  const br=bw.getBoundingClientRect(),hr=host.getBoundingClientRect(),[x,y]=xy(sq),u=br.width/8,W=Math.min(text&&text.length>120?330:260,br.width-16);
  const bl=br.left-hr.left,bt=br.top-hr.top,above=y>3.5;
  const el=document.createElement('div');el.className='cofask';
  el.innerHTML=`<div class="cofveil" data-ui="left top width height" style="--ui-left:${bl}px;--ui-top:${bt}px;--ui-width:${br.width}px;--ui-height:${br.height}px"></div><div class="cofpan${above?' up':''}"><span class="cofav"></span><div class="cofbx"><b>${esc(c.n)}</b><p${text.length>120?' class="long"':''}>${esc(text)}</p><div class="cofbt"></div></div></div>`;
  const pan=el.querySelector('.cofpan'),left=Math.max(bl+8,Math.min(bl+br.width-W-8,bl+x*u-W/2));
  pan.style.width=W+'px';pan.style.left=left+'px';
  const av=el.querySelector('.cofav'),pid=id=='schatten'?'held':id,base=`${HJ_IMG}p-${pid}`,im=new Image();if(typeof HJ_PORT!='undefined'&&HJ_PORT.includes(pid)){av.style.backgroundImage=`url(${base}.jpg)`;im.onload=()=>{av.style.backgroundImage=`url(${base}-${mood}.jpg)`};im.src=`${base}-${mood}.jpg`}else{av.textContent=c.e||'♟';av.classList.add('emo')}if(id=='schatten')av.style.filter='grayscale(1) brightness(.45) contrast(1.2)';
  const bx=el.querySelector('.cofbt');
  btns.forEach(b=>{const e=document.createElement('button');e.type='button';e.className='btn'+(b.pri?' pri':'')+(b.sm?' sm':'');e.textContent=b.t;
   e.onclick=ev=>{ev.stopPropagation();if(b.keep){e.remove()}else cofCancel();b.f()};bx.appendChild(e)});
  host.appendChild(el);COF.el=el;
  {const ph=pan.offsetHeight,want=above?bt+(y-.55)*u-ph:bt+(y+.55)*u;pan.style.top=Math.max(bt+6,Math.min(bt+br.height-ph-6,want))+'px'}
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')));return true;
 }catch(e){stErr(e,'Trainer-Frage');return false}}
function coAskNudge(){const p=COF.el&&COF.el.querySelector('.cofpan');if(!p)return false;p.classList.remove('nudge');void p.offsetWidth;p.classList.add('nudge');return true}
/* Lernen: Trainer reagiert am Feld (Eröffnung selbst ziehen, Taktik, Endspiele) */
function lastTo(g){try{const h=g.history({verbose:true});return h.length?h[h.length-1].to:null}catch(e){return null}}
async function coReview(fb,r){
 const c=coach(),gen=CO.gen,g0=game;CO.busy=true;coSay(`${c.n} schaut hin …`,'think');coUi();
 const a=await(CO.pre&&CO.pre.fen==fb?CO.pre.p:evalPos(fb,400)),b=await evalPos(game.fen(),400);
 CO.busy=false;if(gen!=CO.gen||game!==g0||!coachOn())return false;
 let drop=coWin(a)-coWin(b);const u=r.from+r.to+(r.promotion||''),isBest=!!a.best&&a.best==u;
 if(isMateFor(a,side)&&!isMateFor(b,side)&&b.mate!==0)drop=Math.max(drop,.5);
 if(isMateFor(b,side=='w'?'b':'w'))drop=Math.max(drop,.5);
 if(isBest)drop=Math.min(drop,0);
 const d=Math.max(0,drop)*50;CO.stats.acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)));
 const bestSan=a.best?de(uciSan(new Chess(fb),a.best)):'';
 CO.last={fb,a,b,san:de(r.san),best:a.best,bestSan,drop};
 if(drop>=c.crit&&!isBest){
  CO.stats[drop>=.3?'blun':drop>=.2?'mist':'inacc']++;const mood=drop>=.3?'besorgt':'nachdenklich';if(!c.take)coFly(mood,r.to);
  const btns=[];
  if(a.best)btns.push({t:'Besserer Zug?',f:()=>{CO.arrows=[['b',a.best],['a',u]];coSay(`Besser war ${bestSan}.`,'crit',btns.filter(x=>x.t!='Besserer Zug?'));draw()}});
  if(SAMPLE)btns.push({t:'Warum?',f:()=>{coChat(`Warum war mein Zug ${de(r.san)} schlecht${bestSan?` und warum ist ${bestSan} besser`:''}?`)}});
  if(c.take){
   btns.push({t:'Zurücknehmen',f:()=>{CO.wait=false;CO.arrows=[];reqId++;game.undo();sel=null;coSay('Gut, versuch es nochmal.','');coPrefetch();draw()}});
   btns.push({t:'Weiterspielen',pri:true,f:()=>{CO.wait=false;CO.arrows=[];coSay('');draw();computer()}});
   CO.wait=true;const say=coPick(c.cr);coSay(say,'crit',btns);draw();
   {const tk=btns.find(x=>x.t=='Zurücknehmen'),go=btns.find(x=>x.t=='Weiterspielen'),bz=btns.find(x=>x.t=='Besserer Zug?');
    coAsk(mood,r.to,say,[...(bz?[{t:L2('Besserer Zug?','Better move?'),sm:true,keep:true,f:()=>{CO.arrows=[['b',a.best],['a',u]];draw()}}]:[]),{t:L2('↶ Zurück','↶ Undo'),f:tk.f},{t:L2('Weiter ›','Continue ›'),pri:true,f:go.f}])}
   return true;
  }
  coSay(coPick(c.cr),'crit',btns);draw();return false;
 }
 if(isBest){let brill=false;try{const t=new Chess(game.fen());brill=game.in_checkmate()||(r.piece!='p'&&r.piece!='k'&&!r.captured&&t.moves({verbose:true}).some(m=>m.to==r.to))}catch(e){stErr(e)}coFly(brill?'begeistert':'stolz',r.to)}
 if((c.best?isBest:(isBest||drop<=c.pd))&&Math.random()<c.pp){CO.stats.praise++;coSay(coPick(c.pr),'praise');draw();return false}
 coSay('');return false;
}
function coOnL(){try{return CO.on}catch(e){return false}}
/* ================= Trainer: Leistungsprofil ================= */
const TV={data:null,f:ls.get('ot-tvf','open'),sk:null};
async function tvOpen(){TV.data=null;tvRender();let d={};
 await Promise.all([(async()=>{try{if(window.__SERVER&&typeof api=='function')d=await api('/api/insights')}catch(e){d={err:e.message}}})(),tvRatings()]);
 TV.data=d||{};if(view=='coach')tvRender();
 if(d&&d.srv&&d.srv.sf&&d.srv.needUci&&!TVA.run){await tvUciBackfill();await tvReload();if(view=='coach')tvSync()}}
async function tvRatings(force){
 try{const c=JSON.parse(ls.get('ot-tvr','null'));if(!force&&c&&Date.now()-c.t<3600e3){TV.rt=c;return}}catch(e){stErr(e)}
 let me=null;try{if(window.__SERVER&&typeof api=='function')me=await api('/api/me')}catch(e){stErr(e)}
 const u=(me&&me.user)||{},o={t:Date.now(),li:null,cc:null,liName:u.lichess||'',ccName:u.chesscom||''};
 const J=async url=>{try{const r=await fetch(url);return r.ok?await r.json():null}catch(e){return null}};
 if(u.lichess){const n=encodeURIComponent(u.lichess),[a,h]=await Promise.all([J('https://lichess.org/api/user/'+n),J('https://lichess.org/api/user/'+n+'/rating-history')]);
  if(a){const P=a.perfs||{},pk=k=>P[k]&&P[k].games?{r:P[k].rating,n:P[k].games,prog:P[k].prog||0}:null;
   o.li={rapid:pk('rapid'),blitz:pk('blitz'),classical:pk('classical'),puzzle:pk('puzzle'),hist:(h||[]).filter(x=>['Rapid','Blitz','Classical','Puzzles'].includes(x.name)&&x.points&&x.points.length).map(x=>({n:x.name,p:x.points}))}}}
 if(u.chesscom){const st=await J('https://api.chess.com/pub/player/'+encodeURIComponent(u.chesscom.toLowerCase())+'/stats');
  if(st){const g=k=>st[k]&&st[k].last?{r:st[k].last.rating,n:['win','loss','draw'].reduce((x,y)=>x+((st[k].record||{})[y]||0),0)}:null;
   o.cc={rapid:g('chess_rapid'),blitz:g('chess_blitz'),puzzle:st.tactics&&st.tactics.highest?{r:st.tactics.highest.rating,n:0}:null}}}
 TV.rt=o;ls.set('ot-tvr',JSON.stringify(o));
}
function tvRateHTML(){
 const o=TV.rt||{},K=TV.sk&&TV.sk.kpi,kp=K?`<div class="tvrr tvkpi">${T('tv.kpi',K)}</div>`:'';let nc='';try{hjEloInit();const lE=(HJ.s.eloH||[]).slice(-1)[0];nc=`<div class="tvrr"><span class="tvsrc">Nextcloud</span><span class="tvch"><small>Schachtrainer</small><b>${HJ.s.elo}</b>${lE&&lE.d?`<i class="${lE.d>0?'up':'dn'}">${lE.d>0?'▲':'▼'}${Math.abs(lE.d)}</i>`:''}</span></div>`}catch(e){stErr(e)}if(!o.li&&!o.cc)return`<div class="tvrc"><p class="tvh">${esc(LANG=='de'||!LANG?'Deine Elo':'Your Elo')}</p>${nc}${kp}</div>`;
 const IC={[T('tv.r.rapid')]:'🐇',[T('tv.r.blitz')]:'⚡',[T('tv.r.classical')]:'🐢',[T('tv.r.puzzle')]:'🧩',[T('tv.r.ccpuzzle')]:'🧩'},chip=(l,x)=>x?`<span class="tvch" title="${esc(l)}"><small${IC[l]?' class="tvico"':''}>${IC[l]||l}</small><b>${x.r}</b>${x.prog?`<i class="${x.prog>0?'up':'dn'}">${x.prog>0?'▲':'▼'}${Math.abs(x.prog)}</i>`:''}</span>`:'';
 let h=`<div class="tvrc"><p class="tvh">${esc(LANG=='de'||!LANG?'Deine Elo':'Your Elo')}</p>`;
 if(o.li)h+=`<div class="tvrr"><span class="tvsrc">Lichess</span>${chip(T('tv.r.rapid'),o.li.rapid)}${chip(T('tv.r.blitz'),o.li.blitz)}${chip(T('tv.r.classical'),o.li.classical)}${chip(T('tv.r.puzzle'),o.li.puzzle)}</div>`;
 if(o.cc)h+=`<div class="tvrr"><span class="tvsrc">Chess.com</span>${chip(T('tv.r.rapid'),o.cc.rapid)}${chip(T('tv.r.blitz'),o.cc.blitz)}${chip(T('tv.r.ccpuzzle'),o.cc.puzzle)}</div>`;h+=nc+kp;
 const H=o.li&&o.li.hist;if(H&&H.length){const now=Date.now(),from=now-92*864e5,col={Rapid:'var(--ok)',Blitz:ART.info,Classical:ART.indigo61,Puzzles:ART.amber55},nm={Rapid:T('tv.r.rapid'),Blitz:T('tv.r.blitz'),Classical:T('tv.r.classical'),Puzzles:T('tv.r.puzzle')};
  const ser=H.map(x=>{const pts=x.p.map(([y,m,d,r])=>[Date.UTC(y,m,d),r]);const before=pts.filter(p=>p[0]<from).pop(),inn=pts.filter(p=>p[0]>=from);const a=(before?[[from,before[1]]]:[]).concat(inn);if(a.length)a.push([now,a[a.length-1][1]]);return{n:x.n,a}}).filter(x=>x.a.length>1);
  if(ser.length){const all=ser.flatMap(x=>x.a.map(p=>p[1])),lo=Math.floor((Math.min(...all)-30)/50)*50,hi=Math.ceil((Math.max(...all)+30)/50)*50,W=900,Hh=170,X=t=>40+(t-from)/(now-from)*(W-50),Y=r=>Hh-20-(r-lo)/(hi-lo)*(Hh-30);
   let sv=`<svg class="tvch2" viewBox="0 0 ${W} ${Hh}">`;for(let r=lo;r<=hi;r+=Math.max(50,Math.round((hi-lo)/4/50)*50)){sv+=`<line x1="40" x2="${W-10}" y1="${Y(r)}" y2="${Y(r)}" class="gl"/><text x="34" y="${Y(r)+4}" text-anchor="end">${r}</text>`}
   [0,1,2,3].forEach(i=>{const t=from+i*(now-from)/3,d=new Date(t);sv+=`<text x="${X(t)}" y="${Hh-4}" text-anchor="middle">${d.toLocaleDateString(LANG=='zh'?'zh-CN':LANG,{day:'numeric',month:'numeric'})}</text>`});
   ser.forEach(x=>{let pth='';x.a.forEach((p,i)=>{const px=X(p[0]).toFixed(1),py=Y(p[1]).toFixed(1);pth+=i?` H${px} V${py}`:`M${px} ${py}`});sv+=`<path d="${pth}" fill="none" stroke="${col[x.n]}" stroke-width="2"${x.n=='Blitz'?' stroke-dasharray="6 4"':x.n=='Puzzles'?' stroke-dasharray="2 3"':''}/>`});
   sv+='</svg>';h+=`<div class="tvleg">${ser.map(x=>`<span><i data-ui="background" style="--ui-background:${col[x.n]}"></i>${nm[x.n]} ${x.a[x.a.length-1][1]}</span>`).join('')}<small>${T('tv.r.last3m')}</small></div>`+sv}}
 return h+'</div>';
}
const TVA={run:false,done:0,tot:0,stop:false,msg:''};
async function tvQuick(pgn,my){
 const c=new Chess();if(!c.load_pgn(pgn,{sloppy:true}))return null;const h=c.history({verbose:true}).slice(0,120);if(h.length<4)return null;
 const g=new Chess(),fens=[g.fen()];h.forEach(m=>{g.move(m);fens.push(g.fen())});
 const ev=[];for(const f of fens){if(TVA.stop)return null;ev.push(await evalPos(f,90))}
 const ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},acc=[],s={blun:0,mist:0,inacc:0,mmate:0,src:'quick'},mot={hang:0,mate:0,mated:0,other:0},opp=my=='w'?'b':'w';
 for(let i=0;i<h.length;i++){if((i%2==0)!=(my=='w'))continue;const a=ev[i],b=ev[i+1];if(!a||!b||a.src=='keine'||b.src=='keine')continue;
  const b0=fens[i].split(' ')[0],k=i<20?'o':(b0.match(/[qrbnQRBN]/g)||[]).length<=6?'e':'m',p=ph[k];p[3]++;
  let d=pov(a,my)-pov(b,my);const miss=isMateFor(a,my)&&!isMateFor(b,my)&&b.mate!==0;
  if(miss)mot.mate++;else if(d>=.2){if(isMateFor(b,opp))mot.mated++;else{let own=false;try{const t=new Chess(fens[i+1]),pc=b.best?t.get(b.best.slice(2,4)):null;own=!!pc&&pc.color==my}catch(e){stErr(e)}mot[own?'hang':'other']++}}
  if(miss){s.mmate++;p[0]++}else if(d>=.3){s.blun++;p[0]++}else if(d>=.2){s.mist++;p[1]++}else if(d>=.1){s.inacc++;p[2]++}
  acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*Math.max(0,d)*50)-3.1669)))}
 s.ph=ph;s.mot=mot;if(acc.length)s.acc=Math.round(acc.reduce((x,y)=>x+y,0)/acc.length);return s;
}
async function tvUciBackfill(){
 for(let round=0;round<30&&!TVA.stop;round++){
  let L=[];try{L=await api('/api/games/pending?limit=100')}catch(e){break}if(!L||!L.length)break;
  const items=L.map(g=>{try{const c=new Chess();if(!c.load_pgn(g.pgn,{sloppy:true}))return null;const u=c.history({verbose:true}).slice(0,300).map(m=>m.from+m.to+(m.promotion||'')).join(' ');return u?{id:g.id,uci:u}:null}catch(e){return null}}).filter(Boolean);
  if(!items.length)break;let r=null;try{r=await api('/api/games/uci',{method:'POST',body:JSON.stringify({items})})}catch(e){break}
  if(!r||!r.saved||L.length<100)break}
}
async function tvReload(){try{const d=await api('/api/insights');if(d)TV.data=d}catch(e){stErr(e)}}
async function tvAnalyzeAll(){
 if(TVA.run||!TV.data)return;const S=TV.data.srv;
 TVA.run=true;TVA.stop=false;TVA.done=0;TVA.msg='';
 if(S&&S.sf){TVA.mode='srv';TVA.tot=S.open;tvSync();
  await tvUciBackfill();await tvReload();TVA.tot=(TV.data.srv||{}).open||0;tvSync();
  while(!TVA.stop){let r=null;try{r=await api('/api/analyse/step',{method:'POST'})}catch(e){TVA.msg=T('tv.msg.srvint',{e:e.message||e});break}
   if(!r||!r.done)break;TVA.done+=r.done;await tvReload();tvSync()}
  TVA.run=false;TVA.msg=TVA.stop?T('tv.msg.srvstop'):T('tv.msg.srvdone');await tvReload();if(view=='coach')tvRender();else tvSync();return}
 TVA.mode='web';const list=(TV.data.games||[]).filter(g=>!g.summary&&g.my_color&&g.id);TVA.tot=list.length;tvSync();
 for(const g of list){if(TVA.stop)break;
  try{const r=await api('/api/games/'+g.id);const sm=r&&r.pgn?await tvQuick(r.pgn,g.my_color):null;if(sm&&!TVA.stop){await api('/api/games/'+g.id,{method:'PUT',body:JSON.stringify({summary:sm})});g.summary=sm}}catch(e){stErr(e)}
  TVA.done++;tvSync()}
 TVA.run=false;TVA.msg=TVA.stop?T('tv.msg.webstop'):T('tv.msg.webdone');if(view=='coach')tvRender();else tvSync();
}
async function tvResync(){
 TVA.msg=T('tv.msg.fetch');tvSync();
 try{const r=await api('/api/import/resync',{method:'POST'});TVA.msg=T('tv.msg.resync',{a:r.withAn,b:r.upd})+(r.new?' '+T('tv.msg.resyncnew',{n:r.new}):'')}
 catch(e){TVA.msg=T('tv.msg.resyncerr',{e:e.message||e})}
 await tvRatings(true);let d={};try{d=await api('/api/insights')}catch(e){stErr(e)}TV.data=d||{};if(view=='coach')tvRender();
}
async function syncOpen(){if(!TV.data){$('tvsync').innerHTML='<small class="tvsym">…</small>';try{TV.data=await api('/api/insights')}catch(e){TV.data={}}}if(!TV.rt)try{await tvRatings()}catch(e){stErr(e)}tvSync()}
function tvSync(){
 const el=$('tvsync');if(!el||!TV.data)return;const all=TV.data.games||[],S=TV.data.srv||null,an=all.filter(g=>g.summary),cnt=k=>an.filter(g=>g.summary.src==k).length;
 const li=cnt('lichess'),qk=cnt('quick'),sv=cnt('server'),ap=an.length-li-qk-sv,open=S?S.open:all.filter(g=>!g.summary&&g.my_color).length;
 const parts=[li&&T('tv.src.lichess',{n:li}),sv&&T('tv.src.server',{n:sv}),qk&&T('tv.src.browser',{n:qk}),ap&&T('tv.src.app',{n:ap})].filter(Boolean);
 let h=`<div class="tvsy"><div class="tvsyt"><b>${T('tv.base')}</b> ${T('tv.count',{a:an.length,b:all.length})}${parts.length?` (${parts.join(', ')})`:''}${TV.data.tac&&TV.data.tac.n?' · '+T('tv.taccount',{n:TV.data.tac.n}):''}.</div>`;
 if(S&&S.sf&&open)h+=`<small class="tvsym">${T(S.cron=='cron'?'tv.sync.cron':'tv.sync.ajax',{n:open})}</small>`;
 if(S&&!S.sf)h+=`<small class="tvsym">${T(S.backend=='off'?'tv.sync.off':'tv.sync.nosf')}</small>`;
 if(S&&S.noColor)h+=`<small class="tvsym">${T('tv.sync.nocolor',{n:S.noColor})}</small>`;
 if(TVA.run)h+=`<div class="bprog"><i data-ui="width" style="--ui-width:${TVA.tot?Math.min(100,TVA.done/TVA.tot*100):0}%"></i></div><div class="tvsyb"><small>${T(TVA.mode=='srv'?'tv.run.srv':'tv.run.web',{a:TVA.done,b:TVA.tot})}</small><button class="btn sm" id="tvstop">${T('tv.stop')}</button></div>`;
 else{h+='<div class="tvsyb">';if(TV.rt&&TV.rt.liName&&window.__SERVER)h+=`<button class="btn sm" id="tvresync">${T('tv.btn.sync')}</button>`;if(open)h+=`<button class="btn sm" id="tvall">${T('tv.btn.nowN',{n:open})}</button>`;h+='</div>'}
 if(TVA.msg)h+=`<small class="tvsym">${esc(TVA.msg)}</small>`;
 el.innerHTML=h+'</div>';
 const b1=$('tvresync'),b2=$('tvall'),b3=$('tvstop');if(b1)b1.onclick=tvResync;if(b2)b2.onclick=tvAnalyzeAll;if(b3)b3.onclick=()=>{TVA.stop=true};
}

const tvAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,tvMix=a=>tvAvg(a.filter(x=>x!=null)),tvCl=v=>v==null?null:Math.max(0,Math.min(10,v));
function tvScore(g){if(!g.my_color||!g.result||g.result=='*')return null;return g.result=='1/2-1/2'?.5:(g.result=='1-0')==(g.my_color=='w')?1:0}
/* Ein Maßstab für alle Achsen: gewichtete Fehler je eigenem Zug, 5 ≈ Vereinsspieler um 1500 (Schätzung) */
const TVREF={ph:.08,tac:.01,safe:.015},TVK=['open','mid','end','tac','safe'];
const tvSc=(rate,ref)=>rate==null?null:10*Math.pow(2,-rate/ref);
function tvWin(per){
 const ph=k=>{const a=per.filter(s=>s.ph&&s.ph[k]&&s.ph[k][3]).map(s=>s.ph[k]);if(!a.length)return null;const n=a.reduce((x,p)=>x+p[3],0);
  return{n,g:a.length,b:a.reduce((x,p)=>x+p[0],0),m:a.reduce((x,p)=>x+p[1],0),i:a.reduce((x,p)=>x+p[2],0),r:a.reduce((x,p)=>x+p[0]+.5*p[1]+.2*p[2],0)/n}};
 const mv=per.filter(s=>s.mot&&s.ph),mot={hang:0,mate:0,mated:0,other:0};mv.forEach(s=>{for(const k in mot)mot[k]+=s.mot[k]||0});
 const moves=mv.reduce((x,s)=>x+['o','m','e'].reduce((y,k)=>y+(s.ph[k]?s.ph[k][3]:0),0),0);
 const tot=['o','m','e'].map(ph).filter(Boolean),tn=tot.reduce((x,p)=>x+p.n,0);
 return{o:ph('o'),m:ph('m'),e:ph('e'),mot,motG:mv.length,moves,rate:tn?tot.reduce((x,p)=>x+p.r*p.n,0)/tn:null,g:per.length};
}
function tvPhaseScores(w,pz=null,egv=null){const mg=w.motG>=3&&w.moves;return{
  open:tvCl(w.o&&tvSc(w.o.r,TVREF.ph)),mid:tvCl(w.m&&tvSc(w.m.r,TVREF.ph)),end:tvCl(tvMix([w.e&&tvSc(w.e.r,TVREF.ph),egv])),
  tac:tvCl(tvMix([mg?tvSc((w.mot.mate+w.mot.other)/w.moves,TVREF.tac):null,pz])),safe:tvCl(mg?tvSc((w.mot.hang+w.mot.mated)/w.moves,TVREF.safe):null)}}

function tvSkills(){
 const D=TV.data||{},all=D.games||[],per=all.filter(g=>g.summary).map(g=>g.summary),Tc=D.tac,Rg=egRes();
 const W=tvWin(per.slice(0,30)),P=per.length>=40?tvWin(per.slice(30,60)):null;
 const egd=ENDG.filter(e=>Rg[e.id]);
 const egv=egd.length?10*egd.reduce((x,e)=>x+(Rg[e.id].help?.6:1),0)/ENDG.length:null;
 const pz=(()=>{const rs=[];if(Tc&&Tc.n)rs.push([Tc.rating,Tc.n]);const lp=TV.rt&&TV.rt.li&&TV.rt.li.puzzle;if(lp)rs.push([lp.r,lp.n]);const tn=rs.reduce((x,[r,n])=>x+n,0);return tn>=5?tvCl((rs.reduce((x,[r,n])=>x+r*n,0)/tn-500)/200):null})();
 const calc=w=>tvPhaseScores(w,pz,egv);
 const cur=calc(W),pre=P?calc(P):null,sk={W,P,pz};
 const n={open:W.o?W.o.g:0,mid:W.m?W.m.g:0,end:(W.e?W.e.g:0)+egd.length,tac:W.motG+(pz!=null?5:0),safe:W.motG};
 TVK.forEach(k=>{sk[k]={l:T('tv.net.'+k),v:cur[k],n:n[k],d:pre&&cur[k]!=null&&pre[k]!=null?cur[k]-pre[k]:null}});
 sk._trend=P&&W.rate!=null&&P.rate?(P.rate-W.rate)/P.rate*4:null;
 const ac=per.slice(0,30).filter(s=>s.acc!=null).map(s=>s.acc),sc=all.map(tvScore).filter(x=>x!=null).slice(0,30);
 sk.kpi=ac.length>=3||sc.length?{n:Math.max(ac.length,sc.length),a:ac.length?Math.round(tvAvg(ac)):'–',p:sc.length?Math.round(tvAvg(sc)*100):'–'}:null;
 return sk;
}
function tvNet(sk){
 const N=TVK.length,R0=105,pt=(i,r)=>{const a=(-90+360/N*i)*Math.PI/180;return[Math.cos(a)*r,Math.sin(a)*r]},f=x=>x.toFixed(1);
 let h='';[2,4,6,8,10].forEach(l=>{h+=`<polygon class="g" points="${TVK.map((k,i)=>pt(i,R0*l/10).map(f).join(',')).join(' ')}"/>`});
 TVK.forEach((k,i)=>{const[x,y]=pt(i,R0);h+=`<line class="g" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`});
 h+=`<polygon class="poly" points="${TVK.map((k,i)=>pt(i,R0*(sk[k].v||0)/10).map(f).join(',')).join(' ')}"/>`;
 TVK.forEach((k,i)=>{const s=sk[k],lo=s.v==null||s.n<3,[x,y]=pt(i,R0*(s.v||0)/10),[lx,ly]=pt(i,R0+26),anc=Math.abs(lx)<5?'middle':lx>0?'start':'end';
  const dl=s.d!=null&&Math.abs(s.d)>=.1?` <tspan class="${s.d>0?'up':'dn'}">${s.d>0?'▲':'▼'}${Math.round(Math.abs(s.d)*10)}</tspan>`:'';
  h+=`<circle class="pt${lo?' lo':''}" cx="${f(x)}" cy="${f(y)}" r="4"/>`;
  h+=`<g class="ax" data-ax="${k}"><text x="${f(lx)}" y="${f(ly-2)}" text-anchor="${anc}" class="${lo?'lo':''}">${s.l}</text><text class="v" x="${f(lx)}" y="${f(ly+12)}" text-anchor="${anc}">${s.v==null?T('tv.open'):Math.round(s.v*10)+' %'+(lo?' ?':'')}${dl}</text></g>`});
 $('tvnet').innerHTML=h;
 $('tvnet').querySelectorAll('[data-ax]').forEach(g=>g.onclick=()=>tvFilter(g.dataset.ax));
 $('tvnote').textContent=T('tv.note');
}
/* Welches Thema üben? Taktik: eigene Chancen; Sicherheit: eigene Figuren und Drohungen */
function tvPuzzleRating(){
 return TV.rt?.li?.puzzle?.r||(TV.data?.tac?.n&&TV.data.tac.rating)||1000
}
function tvDefaultTheme(r){return r<1300?'hangingPiece':r<1700?'fork':'discoveredAttack'}
function tvTacPlan(th,which){
 const sk=TV.sk||tvSkills(),m=(sk.W&&sk.W.mot)||{hang:0,mate:0,mated:0,other:0},games=sk.W?sk.W.motG:0;
 const r=tvPuzzleRating();
 if(which=='safe'){
  if(games>=3&&m.hang+m.mated>=2)return m.hang>=m.mated?{theme:'hangingPiece',why:T('tv.mot.hang',{n:m.hang})}:{theme:'defensiveMove',why:T('tv.mot.mated',{n:m.mated})};
  return{theme:'hangingPiece',why:T('tv.mot.default',{r})}}
 if(th)return{theme:th[0],why:T('tv.mot.app',{t:`<strong>${esc(tvTheme(th[0],th[1]))}</strong>`,ok:th[1].ok,n:th[1].n})};
 if(games>=3&&m.mate>=2&&m.mate>=m.other/2)return{theme:r<1200?'mateIn1':'mateIn2',why:T('tv.mot.mate',{n:m.mate})};
 if(games>=3&&m.other>=2)return{theme:'fork',why:T('tv.mot.other',{n:m.other})};
 return{theme:tvDefaultTheme(r),why:T('tv.mot.default',{r})};
}
function tvTheme(k,o){const t=T('theme.'+k);return t=='theme.'+k?(o&&o.name)||k:t}
const TVICO={open:'♞',mid:'⚔️',end:'♚',tac:'🧩',safe:'🛡️'};
/* Verlauf unter den Trophäen. Die Werte kommen aus echten Partien und
 * Übungen. Für frühere Partien keine heutigen Puzzle-Werte hineinrechnen. */
function tvGameHistory(games){
 const out=Object.fromEntries(TVK.map(k=>[k,[]]))
 const rows=games.filter(g=>g.summary&&Number(g.played_at)>0)
  .sort((a,b)=>a.played_at-b.played_at).slice(-60).map(g=>g.summary)
 for(let i=0;i<rows.length;i++){
  const w=tvWin(rows.slice(Math.max(0,i-29),i+1))
  const scores=tvPhaseScores(w)
  for(const k of TVK){
   const phase={open:'o',mid:'m',end:'e'}[k]
   if(phase?!rows[i].ph?.[phase]?.[3]:!rows[i].mot||!rows[i].ph)continue
   if(Number.isFinite(scores[k]))out[k].push(Math.round(scores[k]*10))
  }
 }
 return out
}
function tvRecalls(e,r){
 const attempts=ST_LEARNING.sections(r.line,r.side).flatMap(n=>ST_LEARNING.state(e,r.line,r.side,n).attempts||[])
 return attempts.filter(a=>a.stage==='recall'&&Number.isFinite(a.t)&&typeof a.passed==='boolean')
}
function tvRecallTrend(attempts){
 // Eine komplette Variante kann mehrere Abschnitte mit gleichem Zeitstempel abschließen.
 const rounds=new Map()
 for(const a of attempts)rounds.set(a.t,(rounds.get(a.t)??true)&&a.passed)
 const values=[...rounds].sort((a,b)=>a[0]-b[0]).map(x=>Number(x[1]))
 return values.map((v,i)=>Math.round(100*tvAvg(values.slice(Math.max(0,i-9),i+1))))
}
function tvCurve(values,label){
 if(values.length<2)return ''
 const pts=values.slice(-30).map((v,i)=>[i,v])
 const chart=tvSpark(pts,{title:label,fmt:String,minRange:20,compact:true})
 return `<span class="tvmsv">${chart}</span>`
}
function tvSkillTiles(D,selected){
 const trends=tvGameHistory(D.games||[])
 const lm=lmGet()
 const recalls=tvRecallTrend(REP.flatMap(r=>tvRecalls(lm[r.line.name],r)))
 const tac=Object.entries(D.tac?.hist||{}).sort(([a],[b])=>a.localeCompare(b)).map(x=>x[1]).filter(Number.isFinite)
 const tiles=$('tvskills')
 for(const k of TVK){
  if(tiles.querySelector('[data-f="'+k+'"]'))continue
  const b=document.createElement('button')
  b.type='button';b.dataset.f=k;b.onclick=()=>tvFilter(k)
  tiles.appendChild(b)
 }
 for(const b of tiles.querySelectorAll('[data-f]')){
  const k=b.dataset.f,title=T('tv.net.'+k)
  let series=trends[k],caption=T('tv.l.ingames'),unit=' %'
  if(k==='open'&&recalls.length){series=recalls;caption=T('prog.recall')}
  if(k==='tac'&&tac.length){series=tac;caption=T('tv.l.puzrate');unit=''}
  const pts=series.slice(-30),last=pts.at(-1),d=last-pts[0]
  const delta=pts.length<2?'':`<em class="${d<0?'neg':d>0?'pos':''}">${d>0?'+':''}${d}</em>`
  b.dataset.measured=last==null?'no':'yes'
  b.className='tvmt tvmc'+(k===selected?' on':'')
  b.setAttribute('aria-pressed',String(k===selected))
  b.innerHTML=`<span class="tvmtx"><small>${esc(title)}</small><b>${last==null?'–':last+unit} ${delta}</b>${tvCurve(pts,title)}<small>${esc(caption)}</small></span>`
 }
}
function tvRow(name,meta,v,go,ico,trend){const w=v==null?0:Math.max(3,v*10),c=v==null?'':v>=6.5?'':v>=4?'mid':'low';
 const col=v==null?[ART.grey68,ART.grey36]:v>=6.5?[ART.leaf57,ART.pine24]:v>=4?[ART.amber57,ART.amber27]:[ART.red60,ART.red27];
 const ic=ico||(go&&go.startsWith('games')?'📊':go&&go.startsWith('mist')?'⚠️':go&&go.startsWith('repi')?'♞':go==null&&TV.f=='open'?'📖':TVICO[TV.f]||'♟');
 let cr='';try{cr=hjCrest({ico:ic,col,ok:true},true)}catch(e){stErr(e)}
 const strip=trend?tvCurve(trend,name):`<div class="tvb"><i class="${c}" data-ui="width" style="--ui-width:${w}%"></i></div>`
 return`<div class="tvr tvrt${go?' go':''}"${go?` data-go="${esc(go)}"`:''}>${cr}<div class="tvrx"><div class="tvrh"><b>${esc(name)}</b><span>${v==null?'–':Math.round(v*10)+' %'}</span></div>${strip}<small>${meta}</small></div></div>`}
function tvFilter(f){TV.f=f;ls.set('ot-tvf',f);tvList()}
function tvList(){
 const D=TV.data||{},all=D.games||[],Tc=D.tac,f=TVK.includes(TV.f)?TV.f:'open',sk=TV.sk||tvSkills(),W=sk.W,P=sk.P;let h='';
 for(const b of $('tvf').querySelectorAll('[data-f]')){
  const on=b.dataset.f===f
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))
 }
 try{tvSkillTiles(D,f)}catch(e){stErr(e,'tvSkillTiles')}
 const win=W.g?`<p class="tvh">${T('tv.l.window',{n:W.g})}</p>`:'';
 const phRow=k=>{const w=W[k],p=P&&P[k];if(!w)return'';const v=tvSc(w.r,TVREF.ph),pv=p?tvSc(p.r,TVREF.ph):null;
  const clean=Math.max(0,w.n-w.b-w.m-w.i);
  return tvRow(T('skill.score'),T('tv.l.rateline',{b:NF(w.b/w.n*10),m:NF(w.m/w.n*10),i:NF(w.i/w.n*10),n:w.n})+(pv!=null?' · '+T('tv.l.before',{v:Math.round(pv*10)+' %'}):''),v,'games')
   +tvRow(T('skill.moves'),T('skill.moveCount',{n:clean,total:w.n}),10*clean/w.n,'games')};
 const motRow=(k,ref)=>{if(!W.motG)return'';const c=W.mot[k],r=W.moves?c/W.moves:0;return tvRow(T('tv.l.mot.'+k)+' – '+T('own.practise')+' →',T('tv.l.motmeta',{n:c,r:NF(r*10)}),tvSc(r,ref),'mist:'+k)};
 if(f=='open'){const lm=lmGet();h+=win+phRow('o');
  {const due=srsCount();h+=`<p class="tvh">${T('tv.l.rep')}${due?' · <span class="srsd">'+esc(T('srs.today',{n:due}))+'</span>':''}</p>`}
  h+=REP.map((r,i)=>{const e=lm[r.line.name],trend=tvRecallTrend(tvRecalls(e,r));return tvRow(trRaw(r.line.name),`${T(r.side=='w'?'tv.l.white':'tv.l.black')} · ${esc(olProgress(e,r))} · ${esc(srsLbl(e))}${trend.length?' · '+esc(T('prog.recall')):''}`,trend.length?trend.at(-1)/10:null,'repi:'+i,null,trend)}).join('');
  const by={};all.slice(0,60).forEach(g=>{const sc=tvScore(g);if(sc==null||!g.opening)return;const k=g.opening.split(':')[0].trim();const o=by[k]||(by[k]={n:0,s:0,e:0,en:0});o.n++;o.s+=sc;const p=g.summary&&g.summary.ph&&g.summary.ph.o;if(p&&p[3]){o.e+=p[0]+.5*p[1]+.2*p[2];o.en+=p[3]}});
  const top=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,8);
  h+=`<p class="tvh">${T('tv.l.ingames')}</p>`+(top.length?top.map(([k,o])=>tvRow(k,T('tv.l.gamestat',{n:o.n,p:Math.round(o.s/o.n*100)})+(o.en?' · '+T('tv.l.err10',{e:NF(o.e/o.en*10)}):''),o.en?tvSc(o.e/o.en,TVREF.ph):null,null)).join(''):`<p class="hint">${T('tv.l.noop')}</p>`)}
 else if(f=='mid'){h+=win+(phRow('m')||`<p class="hint">${T('tv.l.nogames')}</p>`)}
 else if(f=='end'){const Rg=egRes();h+=win+phRow('e');h+=`<p class="tvh">${T('tv.l.endhead')}</p>`+ENDG.map(e=>{const r=Rg[e.id];return tvRow(e.t,r?(r.help?T('tv.l.donehelp'):T('tv.l.done')):T('tv.l.notdone'),r?(r.help?6:10):null,'end')}).join('')}
 else if(f=='tac'){h+=win+(W.motG?motRow('mate',TVREF.tac/2)+motRow('other',TVREF.tac/2):`<p class="hint">${T('tv.l.nomot')}</p>`);
  h+=`<p class="tvh">${T('tv.l.puzrate')}</p>`;const lp=TV.rt&&TV.rt.li&&TV.rt.li.puzzle;
  if(lp)h+=tvRow('Lichess',T('tv.l.puzmeta',{src:'Lichess',r:lp.r,n:lp.n}),tvCl((lp.r-500)/200),'tac');
  if(Tc&&Tc.n)h+=tvRow(T('tab.learn')+' → '+T('sub.tactics'),T('tv.l.puzmeta',{src:'App',r:Tc.rating,n:Tc.n}),tvCl((Tc.rating-500)/200),'tac');
  const th=Object.entries((Tc&&Tc.themes)||{}).sort((a,b)=>b[1].n-a[1].n);
  h+=`<p class="tvh">${T('tv.l.themes')}</p>`+(th.length?th.map(([k,o])=>tvRow(tvTheme(k,o),T('tv.l.solved',{ok:o.ok,n:o.n}),o.n?10*o.ok/o.n:null,'tac:'+k)).join(''):`<p class="hint">${T('tv.l.notac')}</p>`)}
 else{h+=win+(W.motG?motRow('hang',TVREF.safe/2)+motRow('mated',TVREF.safe/2)+`<p class="hint">${T('tv.l.safetip')}</p>`:`<p class="hint">${T('tv.l.nomot')}</p>`)}
 const goals=tvLearningGoals();
 tvRecordCrests(goals);
 $('tvlist').innerHTML=`<p class="tvh">${esc(T('skill.title'))}</p>`+
  goals.filter(g=>g.cat===f).map(g=>tvGoalCard(g)).join('')+h;
 $('tvlist').querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>tvCrestCollection(f));
 $('tvlist').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>tvGo(b.dataset.go));
}
function tvGo(k){
 if(k.startsWith('mist:')){TC.own={t:k.slice(5),list:null,i:0};ls.set('ot-lsub','taktik');if(view=='taktik')tacOpen();else guard(()=>setView('taktik'));return}
 if(k=='lesson'){const o=olSpec();if(o)olStart(o);return}
 if(k=='sync'){tvResync();return}if(k=='quick'){tvAnalyzeAll();return}
 if(k.startsWith('tac:')){TC.own=null;const t=k.slice(4);TC.theme=t;ls.set('ot-tth',t);TC.level='auto';ls.set('ot-tlv','auto');ls.set('ot-lsub','taktik');guard(()=>setView('taktik'));return}
 if(k=='tac'){ls.set('ot-lsub','taktik');guard(()=>setView('taktik'));return}
 if(k=='end'){ls.set('ot-lsub','endspiel');guard(()=>setView('endspiel'));return}
 if(k.startsWith('repi:')){const i=k.slice(5),lesson=olSpec(+i);if(lesson){olStart(lesson);return}guard(()=>{if(view!='auto')setView('auto');$('rep').value=i;$('rep').onchange()});return}
 if(k=='rep'||k=='open'){guard(()=>setView(ls.get('ot-openmode','auto')=='man'?'man':'auto'));return}
 if(k=='games'){ls.set('ot-usub','game');guard(()=>setView('game'));return}
 if(k=='spiel'){guard(()=>setView('spiel'));return}
}
/* Dieselben Werte speisen die Kacheln und die Sammlung unter Trophäen.
   Bei Partien gilt dasselbe Fenster wie bei tvSkills. Fehlende Analysen
   und kurze Phasen werden nicht als fehlerfreie Partien gewertet. */
function tvLearningGoals(){
 const rows=(TV.data?.games||[]).filter(g=>g.summary).slice(0,30).map(g=>g.summary)
 const lm=lmGet(),end=egRes()
 const recalled=REP.reduce((total,r)=>total+ST_LEARNING.sections(r.line,r.side)
  .filter(n=>ST_LEARNING.state(lm[r.line.name],r.line,r.side,n).days?.length).length,0)
 const goals=[]
 function add(cat,key,symbol,value,targets,minimum=0){
  const id=cat+'-'+key
  const level=targets.filter(t=>value>=t).length
  const saved=HJ.s.learningCrests?.[id]
  const best=Number.isInteger(saved)&&saved<=3?Math.max(level,saved):level
  goals.push({id,cat,title:T('skill.'+key),symbol,value,targets,minimum,best})
 }
 for(const [cat,phase,symbol] of [['open','o','book'],['mid','m','swords'],['end','e','king']]){
  const games=rows.map(s=>s.ph?.[phase]).filter(p=>p?.[3]>=5&&Number.isFinite(p[0]))
  add(cat,'ph',symbol,games.length?games.filter(p=>p[0]===0).length:null,[1,5,15],5)
  if(cat==='mid'){
   const rated=games.filter(p=>Number.isFinite(p[1]))
   add(cat,'midClean','target',rated.length?rated.filter(p=>p[0]===0&&p[1]===0).length:null,[1,3,10],5)
  }
 }
 add('open','recall','knight',recalled,[1,4,10])
 add('end','drill','rook',ENDG.filter(e=>end[e.id]?.help===false).length,[1,3,ENDG.length])
 add('tac','themes','puzzle',HJ_MOT.filter(([k])=>hjThN(k)>0).length,[2,6,10])
 add('tac','own','undo',HJ.s.cnt?.own||0,[1,5,20])
 for(const [key,symbol] of [['hang','shield'],['mated','castle']]){
  const games=rows.filter(s=>Number.isFinite(s.mot?.[key])&&
   ['o','m','e'].reduce((n,k)=>n+(s.ph?.[k]?.[3]||0),0)>=10)
  add('safe',key,symbol,games.length?games.filter(s=>s.mot[key]===0).length:null,[1,5,15],10)
 }
 return goals
}

function tvRecordCrests(goals){
 const earned=goals.filter(g=>g.best>(HJ.s.learningCrests?.[g.id]||0))
 if(!earned.length)return
 HJ.s.learningCrests??={}
 for(const g of earned)HJ.s.learningCrests[g.id]=g.best
 hjSave()
}
const TV_METALS=['','bronze','silver','gold']
function tvMetal(level){return level?T('skill.'+TV_METALS[level]):''}
function tvLearningCrest(g){
 const colors=[[ART.grey59,ART.grey34],[ART.amber63,ART.amber32],[ART.sky80,ART.sky39],[ART.amber69,ART.amber34]]
 return hjCrest({symbol:g.symbol,col:colors[g.best],ok:true},true)
}
function tvGoalCard(g,detail=false){
 const next=g.targets[g.best]??g.targets[2]
 const pct=Math.min(100,100*(g.value||0)/next)
 const caption=g.best===3?tvMetal(3):T('skill.next',{n:next-(g.value||0),tier:tvMetal(g.best+1)})
 const current=g.best&&g.best<3?tvMetal(g.best)+' · ':''
 const levels=g.targets.map((n,i)=>`<span class="${i<g.best?'earned':''}">${esc(tvMetal(i+1))} <b>${n}</b></span>`).join('')
 const body=`${tvLearningCrest(g)}<span class="tvrx"><span class="tvrh"><b>${esc(g.title)}</b><span>${g.value??'–'}${g.best<3?' / '+next:''}</span></span>
 <span class="goalTrack"><i data-ui="width" style="--ui-width:${pct}%"></i></span>
 <small>${esc(current+caption)}</small>${g.minimum?`<small>${esc(T('skill.window',{n:g.minimum}))}</small>`:''}
 ${detail?`<span class="goalLevels">${levels}</span>`:''}</span>`
 return detail?`<div class="tvr tvrt goalCard">${body}</div>`:
  `<button type="button" class="tvr tvrt goalCard" data-goal="${g.id}">${body}</button>`
}
function tvCrestCollection(selected){
 const goals=tvLearningGoals()
 const cats=selected?[selected]:TVK
 const html=cats.map(k=>`<h4 class="ach-h">${esc(T('tv.net.'+k))}</h4>
  <div class="goalGroup">${goals.filter(g=>g.cat===k).map(g=>tvGoalCard(g,true)).join('')}</div>`).join('')
 hjModal('learningW',esc(T('skill.title')),`<p class="hint">${esc(T('skill.best'))}</p>${html}`)
}
/* ================= Fortschritt über Wochen ================= */
/* Zeitraum lokalisiert: ein Tag, Spanne im Jahr oder über den Jahreswechsel. utc für reine Datumswerte. */
function tvRange(a,b,utc){try{const y=new Date(a)[utc?'getUTCFullYear':'getFullYear']()!==new Date(b)[utc?'getUTCFullYear':'getFullYear']();
 const f=new Intl.DateTimeFormat(LANG=='zh'?'zh-CN':(LANG||'de'),Object.assign({day:'numeric',month:'short'},y?{year:'numeric'}:{},utc?{timeZone:'UTC'}:{}));
 const da=f.format(a),db=f.format(b);return da===db?da:(f.formatRange?f.formatRange(new Date(a),new Date(b)):da+' – '+db)}catch(e){stErr(e);return''}}
function tvSpark(pts,o){const W=300,H=74,pd=6;if(pts.length<2)return'';const ys=pts.map(p=>p[1]),mn=Math.min(...ys),mx=Math.max(...ys),rg=Math.max(o.minRange||1,mx-mn),lo=mn-(rg-(mx-mn))/2;
 const X=i=>pd+i*(W-2*pd)/(pts.length-1),Y=v=>H-pd-(v-lo)/rg*(H-2*pd);
 const d=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' '),a=d+` L${X(pts.length-1).toFixed(1)} ${H} L${X(0).toFixed(1)} ${H}Z`;
 const last=pts[pts.length-1][1],first=pts[0][1],dl=last-first;
 const svg=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(o.title)}"><path d="${a}" class="ar"/><path d="${d}" class="ln"/><circle cx="${X(pts.length-1)}" cy="${Y(last)}" r="3.5" class="pt"/></svg>`
 if(o.compact)return svg
 return`<div class="tvpg" data-start="${esc(o.fmt(first))}" data-last="${esc(o.fmt(last))}" data-meta="${esc(o.meta||'')}" data-range="${esc(o.range||'')}"><div class="tvpgh"><span>${esc(o.title)}</span>${o.percent?'':'<b>'+o.fmt(last)+'</b>'}<small class="${dl>0==!o.lowGood?'up':dl==0?'':'dn'}">${o.percent?esc(o.fmt(first))+' → '+esc(o.fmt(last)):(dl>0?'+':'')+o.fmt(dl)}</small></div>
 ${svg}
 <div class="tvpgx"><span>${esc(pts[0][0])}</span><span>${esc(pts[pts.length-1][0])}</span></div></div>`}
function tvProg(){const el=$('tvprog');if(!el)return;const D=TV.data||{},out=[];
 const wk=t=>{const d=new Date(t*1000);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()};
 const by={},at={};(D.games||[]).forEach(g=>{const a=g.summary&&g.summary.acc;if(!Number.isFinite(a)||!g.played_at)return;const k=wk(g.played_at);(by[k]=by[k]||[]).push(a);(at[k]=at[k]||[]).push(g.played_at*1000)});
 const ks=Object.keys(by).map(Number).sort((a,b)=>a-b).slice(-12),fd=t=>new Date(t).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'});
 if(ks.length>=2){const ts=ks.flatMap(k=>at[k]),n=ts.length;out.push(tvSpark(ks.map(k=>[fd(k),Math.round(by[k].reduce((x,y)=>x+y,0)/by[k].length)]),{title:T('prog.acc'),fmt:v=>Math.round(v)+' %',percent:true,minRange:10,meta:T('dev.weeks',{n,w:ks.length}),range:tvRange(Math.min(...ts),Math.max(...ts))}))}
 const h=(D.tac&&D.tac.hist)||{},hk=Object.keys(h).filter(k=>Number.isFinite(h[k])&&Number.isFinite(Date.parse(k))).sort().slice(-90);
 if(hk.length>=2)out.push(tvSpark(hk.map(k=>[new Date(k).toLocaleDateString(LANG||'de',{day:'numeric',month:'short',timeZone:'UTC'}),h[k]]),{title:T('prog.tac'),fmt:v=>String(Math.round(v)),minRange:40,meta:T('dev.days',{n:hk.length}),range:tvRange(Date.parse(hk[0]),Date.parse(hk[hk.length-1]),true)}));
 try{const eh=(HJ.s.eloH||[]).filter(x=>Number.isFinite(x?.r)&&Number.isFinite(x.t)).sort((a,b)=>a.t-b.t).slice(-40);if(eh.length>=2)out.unshift(tvSpark(eh.map(x=>[new Date(x.t).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'}),x.r]),{title:'Elo · Schachtrainer',fmt:v=>String(Math.round(v)),minRange:40,meta:T('dev.games',{n:eh.length}),range:tvRange(eh[0].t,eh[eh.length-1].t)}))}catch(e){stErr(e)}
 el.innerHTML=out.length?`<p class="tvh">${esc(T('prog.head'))}</p>`+out.join(''):`<p class="hint">${esc(T('prog.none'))}</p>`}
function tvCoSel(){const el=$('tvcosel');if(!el)return;const c=coach();
 el.innerHTML=`<div class="tvcorow"><span class="tvcol0">${esc(LANG=='de'||!LANG?'Dein Trainer':'Your coach')}</span><span class="coav"${hjAv(c.id)}>${c.e}</span><b>${esc(c.n)}</b><button class="lnk" id="tvcochg">${esc(LANG=='de'||!LANG?'ändern':'change')}</button></div>`;
 $('tvcochg').onclick=()=>openCoaches()}
function tvRender(){
 const co=coach(),D=TV.data;
 try{tvProg()}catch(e){$('tvprog').replaceChildren();stErr(e)}
 if(!D){$('tvhello').innerHTML=coBubHTML(esc(T('tv.loading',{c:co.n})),'think');$('tvnet').innerHTML='';$('tvlist').innerHTML='';$('tvrate').innerHTML=tvRateHTML();$('tvsync').innerHTML='';try{tvCoSel()}catch(e){stErr(e)}try{tvCompact()}catch(e){stErr(e)}return}
 const sk=TV.sk=tvSkills(),ok=TVK.filter(k=>sk[k].v!=null&&sk[k].n>=3);
 let t=esc(T('coach.'+co.id+'.rv'))+' ',btn=[];
 if(ok.length<2){t+=(D.games||[]).length?T('tv.few.games',{n:(D.games||[]).length}):T('tv.few.none');btn=(D.games||[]).length?[...(TV.rt&&TV.rt.liName&&window.__SERVER?[['sync',T('tv.btn.sync'),1]]:[]),['quick',T('tv.btn.now'),!(TV.rt&&TV.rt.liName)]]:[['games',T('tv.btn.import'),1],['tac',T('tv.btn.tac'),0]]}
 else{const so=ok.slice().sort((a,b)=>sk[b].v-sk[a].v),best=so[0],weak=so[so.length-1];
  t+=T('tv.best',{a:`<strong>${sk[best].l}</strong>`,av:Math.round(sk[best].v*10)+' %',b:`<strong>${sk[weak].l}</strong>`,bv:Math.round(sk[weak].v*10)+' %'});
  if(sk._trend!=null)t+=sk._trend>.4?' '+T('tv.trend.up'):sk._trend<-.4?' '+T('tv.trend.down'):'';
  const Tc=D.tac,th=Object.entries((Tc&&Tc.themes)||{}).filter(([k,o])=>o.n>=3).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n)[0];
  const tp=(weak=='tac'||weak=='safe')?tvTacPlan(weak=='tac'?th:null,weak):null;
  const rec={open:['open',T('tv.rec.open')],mid:['games',T('tv.rec.games')],end:['end',T('tv.rec.end')],tac:tp&&['tac:'+tp.theme,T('tv.rec.theme',{t:tvTheme(tp.theme)})],safe:tp&&['tac:'+tp.theme,T('tv.rec.theme',{t:tvTheme(tp.theme)})]}[weak];
  if(tp)t+=' '+tp.why;
  t+=' '+T('tv.suggest');btn=[[rec[0],rec[1],1]]}
const lesson=olSpec();if(lesson&&(!ok.length||sk.open.v==null||btn.some(b=>b[0]==='open'))){t=esc(T('coach.'+co.id+'.rv'))+' '+esc(olDetail(lesson));btn=[['lesson',olTitle(lesson),1]]}
try{tvCoSel()}catch(e){stErr(e)}
 $('tvhello').innerHTML=coBubHTML(t,'',`<div class="cobtns">${btn.map(([k,l,p])=>`<button class="btn${p?' pri':''}" data-tvgo="${k}">${esc(l)}</button>`).join('')}</div>`);
 {const p=$('tvhello').querySelector('p.clamp');if(p)p.classList.remove('clamp')}
 $('tvhello').querySelectorAll('[data-tvgo]').forEach(b=>b.onclick=()=>tvGo(b.dataset.tvgo));
 $('tvrate').innerHTML=tvRateHTML();tvSync();try{if(!TV.soL){TV.soL=1;soLoad()}}catch(e){stErr(e)}try{wmTiles();if(!TV.wmScan){TV.wmScan=1;wmScanImported()}}catch(e){stErr(e)}
 tvNet(sk);tvList();try{tvCompact()}catch(e){stErr(e)}
}
$('tvf').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>tvFilter(b.dataset.f));
function coPlace(){const r=window.__corow||(window.__corow=document.getElementById('corow')),h=$(view=='gegner'?'gcur':'scur');if(r&&h&&r.parentNode!==h)h.appendChild(r);return r}
function coBubHTML(t,kind,extra){const c=coach();return`<div class="cobub mini ${kind||''}"><span class="coav"${hjAv(c.id)}>${c.e}</span><div class="cotx"><b>${esc(c.n)}</b><p class="clamp">${t}</p>${extra||''}</div></div>`}
function tRender(){if(TS.mode=='play'||view=='gegner')coChatRender();else renderTrainer()}
function coChatRender(){
 if(TS.note){coSay(TS.note,'',[],{force:true});TS.note='';return}
 const key=tKey(),l=TS.msgs.filter(m=>m.key==key),a=l[l.length-1],u=l.filter(m=>m.role=='user').pop();if(!a)return;
 coSay(a.content,a.pending?'think':'',[],{force:true,ask:!TS.busy,q:u&&u.content});
}
function coChat(q){
 TS.mode=view=='gegner'?'prep':'play';CO.cfen=TS.mode=='prep'?PR.g.fen():'';
 if(!SAMPLE){coSay('Für Fragen brauche ich die KI der Nextcloud – die ist hier nicht eingerichtet.','',[],{force:true});return}
 if(q){tAsk(q);return}
 const ex=TS.mode=='prep'?[{t:'Erklär mir die Züge',pri:true,f:()=>coChat(`Erklär mir kurz die Idee hinter den Zügen, die gegen ${PR.c.n} hier gespielt werden, und worauf ich achten muss.`)}]:[];
 coSay(coach().ask,'',ex,{force:true,ask:true});setTimeout(()=>{try{$('coqin').focus()}catch(e){stErr(e)}},50);
}
function coClamp(root){(root||document).querySelectorAll('p.clamp').forEach(p=>{
 if(!p.offsetParent)return;let b=p.nextElementSibling;if(!(b&&b.classList.contains('comore')))b=null;
 const open=p.classList.contains('open'),over=open||p.scrollHeight>p.clientHeight+2;
 if(over&&!b){b=document.createElement('button');b.type='button';b.className='comore';p.after(b);b.onclick=e=>{e.stopPropagation();p.classList.toggle('open');b.textContent=p.classList.contains('open')?'weniger ▴':'mehr ▾'}}
 if(b){if(!over)b.remove();else{const t=open?'weniger ▴':'mehr ▾';if(b.textContent!=t)b.textContent=t}}})}
const TYPED=new Map(),NOMO=matchMedia('(prefers-reduced-motion: reduce)').matches;
function coTypeScan(){if(NOMO)return;const all=[...document.querySelectorAll('.cotx,.obtx')];all.forEach(b=>{
 if(b.dataset.typing||!b.offsetParent)return;const ps=[...b.querySelectorAll(':scope>p')];if(!ps.length)return;
 const sig=ps.map(p=>p.textContent).join('|'),host=b.closest('[id]'),key=(host?host.id:'')+':'+all.filter(x=>x.closest('[id]')===host).indexOf(b);
 const prev=TYPED.get(key);TYPED.set(key,sig);if(prev===sig||!sig.trim())return;
 if(prev&&prev.length>3&&sig.startsWith(prev))return;coType(b,ps)})}
function coType(b,ps){
 b.dataset.typing=1;const extra=[...b.querySelectorAll(':scope>.cobtns,:scope>.coask,:scope>details,:scope>.comore')];extra.forEach(e=>e.style.visibility='hidden');
 const nodes=[];ps.forEach(p=>{const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())nodes.push([n,n.nodeValue]);p.querySelectorAll('*').forEach(e=>e.style.visibility='hidden')});
 nodes.forEach(([n])=>n.nodeValue='');
 const total=nodes.reduce((a,[,t])=>a+t.length,0),dur=Math.min(1300,Math.max(250,total*13)),per=Math.max(1,Math.ceil(total/(dur/16)));
 let ni=0,ci=0;
 const done=()=>{nodes.forEach(([n,t])=>n.nodeValue=t);ps.forEach(p=>p.querySelectorAll('*').forEach(e=>e.style.visibility=''));extra.forEach(e=>e.style.visibility='');delete b.dataset.typing;coClamp()};
 const tick=()=>{if(!b.isConnected||!nodes.every(([n])=>n.isConnected)){done();return}let k=per;
  while(k>0&&ni<nodes.length){const[n,t]=nodes[ni],take=Math.min(k,t.length-ci);ci+=take;k-=take;n.nodeValue=t.slice(0,ci);let e=n.parentNode;while(e&&!ps.includes(e)){e.style.visibility='';e=e.parentNode}if(ci>=t.length){ni++;ci=0}}
  if(ni>=nodes.length)done();else setTimeout(tick,16)};
 tick();
}
{const mo=new MutationObserver(()=>{coTypeScan();cancelAnimationFrame(mo.r);mo.r=requestAnimationFrame(()=>coClamp())});mo.observe(document.body,{childList:true,subtree:true,characterData:true});addEventListener('resize',()=>coClamp())}
$('cosend').onclick=()=>{const v=$('coqin').value;$('coqin').value='';if(v.trim())coChat(v)};$('coqin').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('cosend').click()}};
function coPrepHTML(c0,rest,tail){
 if(!CO.on)return`Gegen ${esc(c0.n)} wurde hier gespielt${rest}`+tail;
 const c=coach();return`<p class="pmoves">${esc(c.prep.replace('{n}',c0.n)).replace(/:$/,'')}${rest}${tail}</p>`;
}
function coMenu(){const b=document.getElementById('zcoach');if(b){const c=coach();b.textContent=CO.on?T('menu.coach',{c:`${c.e} ${c.n}`}):T('menu.coach.off')}}
function coEnd(){
 try{wmGameEnd()}catch(e){stErr(e)}
 try{hjGameEnd()}catch(e){stErr(e)}
 let hs='';try{hs=hjCoachEnd()}catch(e){stErr(e)}
 if(hs&&(!coachOn()||!CO.stats)){coSay(hs,'',[],{force:true});return}
 if(!coachOn()||!CO.stats)return;const s=CO.stats,c=coach(),acc=s.acc.length?Math.round(s.acc.reduce((x,y)=>x+y,0)/s.acc.length):null;
 coSay(`${hs?hs+' ':''}${coPick(c.end)} Bilanz: ${s.blun} Patzer, ${s.mist} Fehler, ${s.inacc} Ungenauigkeiten, ${s.praise}× gelobt${acc!==null?` · Genauigkeit ${acc} %`:''}.`,'',[{t:'Analysieren',pri:true,f:()=>$('playan').click()}]);
}
function renderCoaches(){
 $('colist').innerHTML=COACHES.map(c=>hjLocked(c.id)?`<div class="coc lockd"><span class="ce"${hjAv(c.id)}>${c.e}</span><span><b>${esc(c.n)}</b> <small>· ${esc(c.lv)}</small></span><span>${esc(hjLockTx(c.id))}</span></div>`:`<button class="coc${CO.on&&CO.id==c.id?' on':''}" data-co="${c.id}"><span class="ce"${hjAv(c.id)}>${c.e}</span><span><b>${esc(c.n)}</b> <small>· ${esc(c.lv)}</small></span><span>${esc(c.d)} <span class="q">${esc(c.q)}</span></span>
  <span class="bars"><span>Lob</span><span class="bar l"><i data-ui="width" style="--ui-width:${c.lob}%"></i></span><span>Kritik</span><span class="bar k"><i data-ui="width" style="--ui-width:${c.krit}%"></i></span><span></span><small>${c.hints>=99?'Tipps ohne Limit':c.hints?c.hints+(c.hints==1?' Tipp':' Tipps')+' pro Partie':'keine Tipps'} · ${c.take?'Zurücknehmen erlaubt':'kein Zurücknehmen'}</small></span></button>`).join('');
 $('colist').querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>{CO.id=b.dataset.co;CO.on=true;ls.set('ot-coach',CO.id);ls.set('ot-coach-on','1');closeCoaches();coSay(`${coach().n} schaut dir ab jetzt über die Schulter.`,'');coPrefetch();draw();coMenu();if(view=='coach')try{tvRender()}catch(e){stErr(e)}if(view=='heute'||view=='training')tdRender()});
}
function openCoaches(){renderCoaches();$('coachw').classList.remove('hide');document.body.classList.add('modal-on')}
function closeCoaches(){$('coachw').classList.add('hide');document.body.classList.remove('modal-on');coUi()}
$('coon').onchange=e=>{if(e.target.checked){e.target.checked=CO.on;openCoaches()}else{CO.on=false;ls.set('ot-coach-on','0');CO.arrows=[];CO.wait=false;coSay('');draw()}};
$('zexpo').onclick=()=>{$('zmenu').classList.add('hide');$('expw').classList.remove('hide');document.body.classList.add('modal-on')};$('expx').onclick=()=>{$('expw').classList.add('hide');document.body.classList.remove('modal-on')};$('expw').onclick=e=>{if(e.target.id=='expw')$('expx').click()};
$('cochg').onclick=openCoaches;$('zcoach').onclick=()=>{$('zmenu').classList.add('hide');openCoaches()};coMenu();$('cowx').onclick=closeCoaches;$('cowoff').onclick=()=>{CO.on=false;ls.set('ot-coach-on','0');closeCoaches();coSay('');draw();coMenu()};
$('cohint').onclick=async()=>{const c=coach();if(!game||game.turn()!=side||CO.used>=c.hints)return;
 // Zuerst eine Denkfrage zur Stellung. Sie verbraucht keinen Tipp und verrät keinen Zug.
 if(CO.qf!==game.fen()&&!thinkState().off){CO.qf=game.fen();coSay(thinkText(game,c.id),'think');return}
 CO.used++;coSay(`${c.n} überlegt …`,'think');coUi();const f=game.fen(),e=await evalPos(f,500);if(!game||game.fen()!=f)return;
 if(e&&e.best){CO.arrows=[['b',e.best]];coSay(coPick(c.hi).replace('{best}',de(uciSan(new Chess(f),e.best))),'')}else coSay('Mir fällt gerade nichts ein.','');draw()};

$('newgame').onclick=()=>{if(view=='spiel'&&chosen()){newBotGame(curChar());return}guard(()=>{reqId++;thinking=false;setMode('play',true)})};
/* ===== Profil → Meine Partien: der einzige Ort für Spielkonten, Import und Partienliste =====
   Unterseite im Profil (#pview in #tview). Andere Bereiche verweisen nur hierher (data-pvgo, goPartien).
   Die Liste (#gld) und die Abruflogik stammen aus server_list.js (srvPv…), ohne Server bleibt der PGN-Weg. */
const PV={on:false,sel:null,y:0};
function goPartien(){
 PV.on=true
 if(view!=='coach')setView('coach');else pvApply()
 window.scrollTo(0,0)
 $('pvh')?.focus({preventScroll:true})
}
function pvApply(){
 const tv=$('tview');if(!tv)return
 tv.classList.toggle('pvon',PV.on)
 $('pview').classList.toggle('hide',!PV.on)
 if(PV.on)pvRender()
}
function pvBack(){PV.on=false;pvApply();window.scrollTo(0,0);$('tvgames')?.focus({preventScroll:true})}
function pvRender(){
 if(typeof srvPvRender==='function'){srvPvRender();return}
 $('pvnames').innerHTML=`<p class="hint">${esc(stT(['Ohne deinen Server kannst du eine PGN-Datei ohne Konto öffnen.','Without your server you can open a PGN file without an account.']))}</p>`
 $('pvgo').classList.add('hide');$('pvacct').classList.add('hide')
}
/* Profilzeile: immer sichtbar, direkt unter dem Profilkopf */
function tvGamesRow(){
 const b=$('tvgames'),g=$('tvgrid');if(!b)return
 if(g&&b.previousElementSibling!==g)g.after(b)
 const sub=typeof srvPvSub==='function'?srvPvSub():''
 b.innerHTML=`${icon('book')}<span class="tgh"><b>${esc(stT(['Meine Partien','My games']))}</b><small>${esc(stT(['Konten, Import und Analyse','Accounts, import and analysis']))}</small>${sub?`<small>${esc(sub)}</small>`:''}</span>${icon('chevron')}`
}
$('tvgames').onclick=goPartien
$('pvback').onclick=pvBack
$('pvacct').onclick=()=>gTab('acc')
$('pvpgn').onclick=()=>gTab('pgn')
document.addEventListener('click',e=>{const b=e.target.closest('[data-pvgo]');if(b){e.preventDefault();goPartien()}})
/* Der Reiter „Profil“ führt immer zur Profil-Übersicht zurück */
document.querySelector('#sw [data-v="trainer"]')?.addEventListener('click',()=>{if(PV.on){PV.on=false;setTimeout(pvApply,0)}},true)
/* ---------- Tippen aufs Brett ---------- */
function tap(n,B){
 if(vwOk()){VW.k=null;sel=null;draw();return}
 if(EXTM.includes(mode)){extTap(n);return}
 if(mode=='game'){gameTap(n);return}
 if(mode=='play'){playTap(n);return}
 if(!myDrill()||busy)return;const mv=line.uci[ply],p=B[n],mine=p&&((p==p.toUpperCase())==(side=='w'));
 if(!sel){if(!mine)return;sel=n;errSq=null;draw();return}
 if(sel==n){sel=null;draw();return}
 if(mine){sel=n;draw();return}
 if(sel+n==mv.slice(0,4)){if(olActive())OTRAIN.solved.add(ply);sel=null;hintSq=null;ply++;msg('Richtig: '+de(line.san[ply-1]),'ok');draw();boardOk($('board'),n);busy=true;setTimeout(((id)=>()=>{if(reqId!==id||mode!=='drill')return;busy=false;autoDrill()})(reqId),550)}
 else{errs++;if(olActive())OTRAIN.mistakes[ply]=(OTRAIN.mistakes[ply]||0)+1;errSq=n;sel=null;msg(line&&line.name?T('err.rep',{v:trRaw(line.name)}):'Nicht die Hauptvariante – versuch es nochmal.','bad');draw();coFly('nachdenklich',n,{text:L2('Nicht die Hauptvariante – nochmal!','Not the main line – try again!')})}
}

/* ---------- PGN ---------- */
function pgn(){
 const t=new Date(),dt=t.getFullYear()+'.'+String(t.getMonth()+1).padStart(2,'0')+'.'+String(t.getDate()).padStart(2,'0'),c=x=>x.replace(/<[^>]+>/g,'').replace(/[{}]/g,'');
 if(mode==='play'&&game&&view==='spiel')return trainerPgn();
 if(mode=='play'&&game){
  const hu=side=='w';let res='*';if(game.in_checkmate())res=game.turn()=='w'?'0-1':'1-0';else if(game.in_draw()||game.in_stalemate())res='1/2-1/2';
  return `[Event "Testpartie: ${line.name}"]\n[Site "Schachtrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${hu?'Ich':'Computer'}"]\n[Black "${hu?'Computer':'Ich'}"]\n[Result "${res}"]\n[Opening "${line.name}"]\n\n${game.pgn().replace(/\[.*\]\n?/g,'').trim()} ${res}\n`}
 return pgnLine(line,dt);
}

function shapes(l,i){if(!l.ann||!l.ann[i])return'';const C={a:'R',p:'G',l:'B'};const cal=l.ann[i].filter(x=>x[0]!='k').map(x=>C[x[0]]+x[1]),csl=l.ann[i].filter(x=>x[0]=='k').map(x=>'Y'+x[1]);return(cal.length?`[%cal ${cal.join(',')}]`:'')+(csl.length?`[%csl ${csl.join(',')}]`:'')}
function pgnLine(l,dt){
 const c=x=>x.replace(/<[^>]+>/g,'').replace(/[{}]/g,''),d=DATA.find(d=>d.lines.includes(l));
 let mv='';l.san.forEach((s,i)=>{if(i%2==0)mv+=(i/2+1)+'. ';else if(l.ch)mv+=(Math.floor(i/2)+1)+'... ';mv+=s+' ';if(l.ch)mv+='{'+shapes(l,i)+' '+c(l.ch.m[i])+'} '});
 const wn=l.vs?l.vs[0]:'Weiß',bn=l.vs?l.vs[1]:l.name;
 const intro=l.ch?c(l.ch.intro):'Strategie: '+c(l.strat);
 const outro=`Weiß achtet auf: ${c(l.w)} Schwarz achtet auf: ${c(l.b)}`+(l.ch?' Merksätze: '+l.ch.merk.map(c).join(' | '):'')+(l.nm?' Namen: '+l.nm.map(c).join(' '):'');
 return `[Event "Eröffnungstraining: ${l.name}"]\n[Site "Schachtrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${wn}"]\n[Black "${bn}"]\n[Result "*"]\n[Opening "${l.name}"]\n\n{${c(l.name)} (${d.label} ${d.name}). ${intro}} ${mv}{${outro}} *\n`;
}
function today(){const t=new Date();return t.getFullYear()+'.'+String(t.getMonth()+1).padStart(2,'0')+'.'+String(t.getDate()).padStart(2,'0')}
$('study').onclick=async()=>{const txt=REP.map(r=>pgnLine(r.line,today())).join('\n'),t=$('pgn');t.value=txt;try{await navigator.clipboard.writeText(txt);$('study').textContent='Kopiert ✓ – jetzt in Lichess einfügen'}catch(e){t.classList.remove('hide');t.focus();t.select();$('study').textContent='Markiert – jetzt kopieren'}setTimeout(()=>$('study').textContent='Lichess-Studie kopieren (4 Kapitel)',3000)};
$('show').onclick=()=>{const t=$('pgn'),h=t.classList.toggle('hide');$('show').textContent=h?'PGN anzeigen':'PGN ausblenden'};
$('copy').onclick=async()=>{const t=$('pgn');t.value=pgn();try{await navigator.clipboard.writeText(t.value);$('copy').textContent='Kopiert ✓'}catch(e){t.classList.remove('hide');t.focus();t.select();$('copy').textContent='Markiert – jetzt kopieren'}setTimeout(()=>$('copy').textContent='PGN kopieren',2200)};
/* ================= Meine Partie: Import, Analyse, Fehler üben, Claude-Chat ================= */
const GV={loaded:false,id:'',headers:{},san:[],uci:[],fens:[],i:0,my:ls.get('ot-my','w'),an:[],cls:[],sub:'review',drill:null,busy:false,engineName:'',chat:[]};
const LOG=[];function log(kind,text){const d=new Date();LOG.push({t:d.toTimeString().slice(0,8),kind,text});if(LOG.length>200)LOG.shift();if(!$('zlogsheet').classList.contains('hide'))renderLog()}
function renderLog(){const el=$('glog');if(!el)return;el.innerHTML='';LOG.slice().reverse().forEach(e=>{const d=document.createElement('div');d.className='lg';d.textContent=`${e.t} · ${e.kind} · ${e.text}`;el.appendChild(d)});$('glogn').textContent=`${LOG.length} Einträge`}
const SEQ=()=>mode=='game'?GV.uci:line.uci;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* ---- PGN einlesen (feste Regeln: chess.js prüft jeden Zug) ---- */
function cleanPgn(t){
 let s=t.replace(/\r/g,''),out='',depth=0;
 s=s.replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');
 for(const ch of s){if(ch=='(')depth++;else if(ch==')')depth=Math.max(0,depth-1);else if(!depth)out+=ch}
 return out.replace(/\$\d+/g,' ').replace(/[?!]+/g,'').replace(/\b0-0-0\b/g,'O-O-O').replace(/\b0-0\b/g,'O-O');
}
function parseGamePgn(txt){
 if(!HAS_CHESS)return'Schachregeln nicht geladen.';
 const t=(txt||'').trim();if(!t)return'Bitte zuerst ein PGN einfügen.';
 if(t.length>60000)return'Das PGN ist zu lang (max. eine Partie).';
 if((t.match(/\[Event\s/g)||[]).length>1)return'Das PGN enthält mehrere Partien. Bitte nur eine Partie einfügen.';
 const vm=t.match(/\[Variant\s+"([^"]*)"\]/);if(vm&&!/^(standard|from position)$/i.test(vm[1]))return`Variante „${vm[1]}“ wird nicht unterstützt – nur normales Schach.`;
 const res=(cleanPgn(t.replace(/\[[^\]]*\]/g,' ')).match(/(^|\s)(1-0|0-1|1\/2-1\/2)(?=\s|$)/g)||[]).length;if(res>1)return'Das PGN enthält mehrere Partien. Bitte nur eine Partie einfügen.';
 const headers={};(t.match(/\[(\w+)\s+"([^"]*)"\]/g)||[]).forEach(h=>{const m=h.match(/\[(\w+)\s+"([^"]*)"\]/);headers[m[1]]=m[2]});
 let body=cleanPgn(t.replace(/\[[^\]]*\]/g,' '));
 body=body.replace(/\d+\.(\.\.)?/g,' ').replace(/\b(1-0|0-1|1\/2-1\/2|\*)\s*$/,' ');
 const toks=body.split(/\s+/).filter(x=>x&&!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
 const g=new Chess();
 if(headers.FEN&&!g.load(headers.FEN))return'Die Startstellung (FEN) im PGN ist ungültig.';
 const fens=[g.fen()],san=[],uci=[];
 for(let k=0;k<toks.length;k++){
  const m=g.move(toks[k],{sloppy:true});
  if(!m)return`Zug ${Math.floor(k/2)+1}: „${toks[k]}“ ist in dieser Stellung nicht erlaubt. Bitte PGN prüfen.`;
  san.push(m.san);uci.push(m.from+m.to+(m.promotion||''));fens.push(g.fen());
 }
 if(!san.length)return'Im PGN wurden keine Züge gefunden.';
 return {g,t,headers,san,fens,uci};
}
function loadGame(txt){
 const parsed=parseGamePgn(txt);
 if(typeof parsed==='string')return parsed;
 const {t,headers,san,fens,uci}=parsed;
 Object.assign(GV,{loaded:true,id:hash(fens[0]+san.join(' ')),headers,san,uci,fens,i:0,an:[],cls:[],sub:'review',drill:null,chat:[]});
 GV.srvId=null;GV.op=detectOpening(fens[0],uci,headers);if(GV.op)log('Eröffnung',`${GV.op.line.name} erkannt · ${GV.op.dev===null?'Hauptvariante komplett gespielt':'Theorie verlassen bei Halbzug '+(GV.op.dev+1)}`);
 // Eigene Farbe: über bekannte eigene Namen (zuletzt gewählter Name, Lichess-/Chess.com-Konto) erkennen
 GV.myKnown=false;{const names=[ls.get('ot-myname',''),...(window.__MYNAMES||[])].filter(Boolean).map(x=>x.toLowerCase());
  const W=(headers.White||'').toLowerCase(),B=(headers.Black||'').toLowerCase();
  if(B&&names.includes(B)){GV.my='b';GV.myKnown=true}else if(W&&names.includes(W)){GV.my='w';GV.myKnown=true}}const cached=ls.get('ot-an-'+GV.id,'');try{GV.cm=JSON.parse(ls.get('ot-cm2-'+GV.id,'{}'))||{}}catch(e){GV.cm={}}if(cached){try{const c=JSON.parse(cached);if(c.an&&c.an.length==fens.length){GV.an=c.an;GV.engineName=c.eng||'';classify()}}catch(e){stErr(e)}}
 ls.set('ot-lastpgn',t);log('Import',`${san.length} Halbzüge geladen${headers.FEN?' (eigene Startstellung)':''}${GV.an.length?' · gespeicherte Analyse übernommen':''}`);
 return'';
}
function detectOpening(f0,uci,headers){
 if(f0.split(' ')[0]!='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')return null;
 let best=null;
 DATA.forEach(d=>d.lines.forEach(l=>{let p=0;while(p<l.uci.length&&p<uci.length&&l.uci[p].slice(0,4)==uci[p].slice(0,4))p++;
  const sc=p*10+(headers.Opening==l.name?5:0)+(l.ch?2:0);if(p>=4&&(!best||sc>best.sc))best={line:l,len:p,sc}}));
 if(!best)return null;
 best.dev=best.len<best.line.uci.length&&best.len<uci.length?best.len:null;return best;
}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)}

/* ---- Engine: Stockfish im Hintergrund, Notfall: eingebaute Engine ---- */
const SF={w:null,ok:null,q:Promise.resolve(),lines:[],onLine:null};
function sfInit(){
 if(SF.ok!==null)return Promise.resolve(SF.ok);
 return new Promise(res=>{
  let done=false;const fin=v=>{if(done)return;done=true;SF.ok=v;res(v)};
  try{
   SF.w=new Worker(window.__NC&&__NC.sf||'stockfish-19-lite-single.js');
   SF.w.onmessage=e=>{const l=String(e.data);if(l=='uciok')fin(true);if(SF.onLine)SF.onLine(l)};
   SF.w.onerror=()=>fin(false);
   SF.w.postMessage('uci');
   setTimeout(()=>fin(false),15000);
  }catch(e){fin(false)}
 });
}
function parseInfo(l){
 const sc=l.match(/score (cp|mate) (-?\d+)/),pv=l.match(/ pv (.+)$/),d=l.match(/ depth (\d+)/);
 return sc?{t:sc[1],v:+sc[2],pv:pv?pv[1].trim().split(' '):[],depth:d?+d[1]:0}:null;
}
/* liefert Bewertung aus Sicht von Weiß: {cp|mate, best, pv, depth, src} */
function evalPos(fen,ms){
 const job=SF.q.then(async()=>{
  const g=new Chess(fen),stm=g.turn(),moves=g.moves();
  if(!moves.length)return{cp:g.in_checkmate()?(stm=='w'?-10000:10000):0,mate:g.in_checkmate()?0:null,best:null,pv:[],depth:0,src:'Regel',over:true};
  const ok=await sfInit();if(ok&&!SF.logok){SF.logok=1;log('Engine','Stockfish 19 Lite geladen')}
  if(ok){
   return await new Promise(res=>{
    let last=null;const to=setTimeout(()=>{SF.w.postMessage('stop')},ms+4000);
    SF.onLine=l=>{
     if(l.startsWith('info')&&l.includes(' pv ')){const p=parseInfo(l);if(p)last=p}
     if(l.startsWith('bestmove')){clearTimeout(to);SF.onLine=null;const b=l.split(' ')[1];
      if(!last){res({cp:0,mate:null,best:b,pv:[b],depth:0,src:'Stockfish'});return}
      const sgn=stm=='w'?1:-1;
      res({cp:last.t=='cp'?last.v*sgn:null,mate:last.t=='mate'?last.v*sgn:null,best:b,pv:last.pv,depth:last.depth,src:'Stockfish'});}
    };
    SF.w.postMessage('position fen '+fen);SF.w.postMessage('go depth 16 movetime '+ms);
   });
  }
  if(!SF.logged){SF.logged=1;log('Engine','Stockfish nicht verfügbar → eingebaute Engine (eingeschränkt)')}
  const r=HAS_ENG?ENG.best(fen,Math.min(ms,500),3):null;
  if(!r)return{cp:0,mate:null,best:null,pv:[],depth:0,src:'keine'};
  const sgn=stm=='w'?1:-1,u=r.from+r.to+(r.promotion||'');
  const mate=Math.abs(r.score)>90000?Math.sign(r.score)*sgn:null;
  return{cp:mate?null:r.score*sgn,mate,best:u,pv:[u],depth:r.depth,src:'eingebaute Engine (eingeschränkt)'};
 });
 SF.q=job.catch(()=>{});return job;
}
const WC=e=>{if(e.mate!==null&&e.mate!==undefined)return e.mate>0||(e.mate===0&&e.cp>0)?1:-1;const c=Math.max(-2000,Math.min(2000,e.cp||0));return 2/(1+Math.exp(-0.00368208*c))-1};
const fmtEval=e=>{if(!e)return'–';if(e.mate===0)return'Matt';if(e.mate!==null&&e.mate!==undefined)return(e.mate>0?'+':'-')+'M'+Math.abs(e.mate);return(e.cp>0?'+':'')+(e.cp/100).toFixed(1).replace('.',',')};
const isMateFor=(e,c)=>e&&e.mate!==null&&e.mate!==undefined&&e.mate!==0&&(c=='w'?e.mate>0:e.mate<0);

/* ---- Klassifizierung ---- */
const CL={best:['Bester Zug',ART.success],good:['Gut',ART.leaf49],inacc:['Ungenau',ART.gold],mist:['Fehler',ART.amber55],blun:['Patzer',ART.error],mmate:['Matt verpasst',ART.error]};
function classify(){
 GV.cls=GV.san.map((s,i)=>{
  const a=GV.an[i],b=GV.an[i+1];if(!a||!b)return null;
  const c=i%2==0?(GV.fens[0].split(' ')[1]=='w'?'w':'b'):(GV.fens[0].split(' ')[1]=='w'?'b':'w');
  const mover=GV.fens[i].split(' ')[1];
  const v=e=>mover=='w'?WC(e):-WC(e),drop=v(a)-v(b);
  const unsure=(a.depth<10&&a.src!='Regel')||(b.depth<10&&b.src!='Regel')||/eingebaut|keine/.test(a.src+b.src);
  if(a.best&&a.best==GV.uci[i])return{k:'best',drop:0,unsure};
  if(isMateFor(a,mover)&&!isMateFor(b,mover)&&!(b.mate===0))return{k:'mmate',drop,unsure};
  if(drop>=0.3)return{k:'blun',drop,unsure};if(drop>=0.2)return{k:'mist',drop,unsure};if(drop>=0.1)return{k:'inacc',drop,unsure};
  return{k:'good',drop,unsure};
 });
}
const myMove=i=>GV.fens[i].split(' ')[1]==GV.my;
const pvSan=(fen,pv,n)=>{const g=new Chess(fen),out=[];for(const u of pv.slice(0,n||6)){const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)break;out.push(m.san)}return out};
const sanNum=(fen,sans)=>{const p=fen.split(' ');let n=+p[5],w=p[1]=='w',s='';sans.forEach((x,k)=>{if(w)s+=n+'. ';else if(k==0)s+=n+'… ';s+=de(x)+' ';if(!w)n++;w=!w});return s.trim()};

/* ---- Analyse starten (Mensch startet, kann abbrechen) ---- */
let anStop=false;
async function analyse(force){
 if(GV.busy)return;
 if(GV.an.length&&!force){askConfirm('Vorhandene Analyse ersetzen? Die alte bleibt erhalten, falls du abbrichst.',()=>analyse(true));return}
 GV.busy=true;anStop=false;const oldAn=GV.an,oldCls=GV.cls,oldEng=GV.engineName;GV.an=[];GV.cls=[];log('Analyse','gestartet');
 $('gprog').classList.remove('hide');gRender();
 const t0=performance.now();let src='';
 for(let i=0;i<GV.fens.length;i++){
  if(anStop)break;
  const e=await evalPos(GV.fens[i],350);GV.an[i]=e;if(e.src!='Regel')src=e.src;
  $('gprogbar').style.width=((i+1)/GV.fens.length*100)+'%';$('gprogtx').textContent=`Analysiere Stellung ${i+1} von ${GV.fens.length} · ${src}`;
 }
 GV.busy=false;$('gprog').classList.add('hide');
 if(anStop){GV.an=oldAn;GV.cls=oldCls;GV.engineName=oldEng;log('Analyse','abgebrochen – vorherige Analyse behalten');msg(oldAn.length?'Analyse abgebrochen – die vorherige Analyse ist weiter da.':'Analyse abgebrochen.');gRender();draw();return}
 GV.engineName=src;classify();
 ls.set('ot-an-'+GV.id,JSON.stringify({an:GV.an,eng:src}));
 const unsure=GV.cls.filter(c=>c&&c.unsure).length,depth=Math.round(GV.an.reduce((s,e)=>s+(e.depth||0),0)/GV.an.length);
 trace(`Analyse fertig · ${GV.fens.length} Stellungen · ${src} · Ø Tiefe ${depth} · ${Math.round((performance.now()-t0)/1000)} s`);
 log('Analyse',`fertig · ${src} · Ø Tiefe ${depth} · ${unsure} unsichere Bewertungen · ${Math.round((performance.now()-t0)/1000)} s`);
 if(/eingebaut/.test(src))msg('Stockfish war nicht verfügbar – Analyse mit der eingebauten Engine (eingeschränkt). Ergebnisse sind als unsicher markiert.','bad');
 gRender();if(!/eingebaut/.test(src))msg('');if(window.__SERVER)srvAfterAnalysis();if(GV.intent=='puzzle')openPuzzle();else openZen();
}

/* ---- Ansicht ---- */
/* ================= Partieanalyse im Fokus-Modus ================= */
/* Startseite der Partie-Ansicht: Import → Farbe → Analyse → Fokus-Modus */
function gCur(){return GV.loaded?GV.fens[0]:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
function gOverlayItems(){return[]}
function gameTap(){}
function gRender(){
 const has=GV.loaded;
 $('gready').classList.toggle('hide',!has);$('gempty').classList.toggle('hide',has);
 if(!has){zSync();return}
 const H=GV.headers,me=GV.myKnown?GV.my:null;
 $('gplayers').textContent=`${H.White||'Weiß'}${H.WhiteElo?' ('+H.WhiteElo+')':''} – ${H.Black||'Schwarz'}${H.BlackElo?' ('+H.BlackElo+')':''}`;
 $('gmeta').textContent=[H.Result,GV.op?`Eröffnung: ${GV.op.line.name} – ${GV.op.dev===null?'Hauptvariante bis zum Ende gespielt':'Theorie verlassen in Zug '+GV.fens[GV.op.dev].split(' ')[5]+(myMove(GV.op.dev)?' (von dir)':' (vom Gegner)')}`:H.Opening,`${Math.ceil(GV.san.length/2)} Züge`].filter(Boolean).join(' · ');
 $('gcolor').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c==me));
 {const sh=!!me;$('gcolor').classList.add('hide');if($('gcolor').previousElementSibling)$('gcolor').previousElementSibling.classList.add('hide');document.querySelector('.gbig').classList.toggle('hide',!sh)}
 const ready=!!GV.cls.length;
 $('gstart').disabled=$('gpuzzle').disabled=!me||GV.busy;
 {loadPRes();const L=ready?puzzleList():[],solved=L.filter(k=>P.res[k]=='ok'||P.res[k]=='retry').length;$('gpuzzle').textContent=ready?`Fehler-Puzzle (${L.length})`:'Fehler-Puzzle';$('gpuzzle').title=ready?`${solved} von ${L.length} gelöst`:''}
 $('gstarthint').textContent=!me?'':ready?'':'Beim ersten Öffnen analysiert Stockfish die Partie (ca. 30–60 s).';
  if(ready){const c=countMine();$('gstats').innerHTML=['mmate','blun','mist','inacc'].map(k=>`<span><i data-ui="background" style="--ui-background:${CL[k][1]}"></i>${CL[k][0]}: <b>${c[k]||0}</b></span>`).join('')}
 else $('gstats').innerHTML='';
 zSync();
}
function countMine(){const c={};GV.cls.forEach((x,i)=>{if(x&&myMove(i))c[x.k]=(c[x.k]||0)+1});return c}

/* ---- Schlüsselmomente: deine Fehler + starke Züge ---- */
const BADGE={book:['T',ART.info],mmate:['#',ART.error],blun:['??',ART.error],mist:['?',ART.amber55],inacc:['?!',ART.gold],great:['!',ART.success],best:['★',ART.success],good:['✓',ART.leaf49]};
const LABEL={...Object.fromEntries(Object.entries(CL).map(([k,v])=>[k,v[0]])),great:'Stark',good:'Solide',book:'Theorie verlassen'};
const pov=(e,c)=>c=='w'?WC(e):-WC(e);
function kind(k){
 const c=GV.cls[k];if(!c)return null;
 if(GV.op&&GV.op.dev===k&&myMove(k)&&!['mmate','blun','mist'].includes(c.k))return'book';
 if(c.k=='best'&&k>0&&GV.an[k-1]&&myMove(k)){const me=GV.fens[k].split(' ')[1];if(pov(GV.an[k],me)-pov(GV.an[k-1],me)>=0.2)return'great'}
 return c.k;
}
function keyMoves(){return GV.cls.map((c,k)=>k).filter(k=>myMove(k)&&['book','mmate','blun','mist','inacc','great'].includes(kind(k)))}
const isBook=k=>kind(k)=='book';
const tgt=k=>isBook(k)?GV.op.line.uci[k]:GV.an[k].best;
const theoryLine=(k,n)=>sanNum(GV.fens[k],GV.op.line.san.slice(k,k+(n||4)));
const isErr=k=>k!==null&&k>=0&&myMove(k)&&['book','mmate','blun','mist','inacc'].includes(kind(k));

/* ---- Kommentare: sofort automatisch aus Stockfish-Daten, dann (optional) von Claude ---- */
GV.cm={};
function autoComment(k){
 if(isBook(k)){const L=GV.op.line,ex=L.ch?L.ch.m[k]:null;return{label:'Theorie',kurz:`Hier verlässt du die Hauptvariante ${L.name}.`,besser:theoryLine(k,3),warum:ex?`Der Theoriezug: ${ex}`:`Die Theorie spielt hier ${sanNum(GV.fens[k],[L.san[k]])}. Lern die Fortsetzung im Repertoire oder Katalog.`}}
 const kd=kind(k),a=GV.an[k],b=GV.an[k+1],fen=GV.fens[k],me=fen.split(' ')[1],played=sanNum(fen,[GV.san[k]]);
 const best=a&&a.best?sanNum(fen,pvSan(fen,[a.best],1)):null,line=a?.pv?.length?sanNum(fen,pvSan(fen,a.pv||[a.best],5)):best||'';
 const reply=b&&b.best?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv||[b.best],1)):null;
 const ev=x=>{const v=pov(x,me);return v>0.6?'klar besser':v>0.2?'etwas besser':v>-0.2?'ausgeglichen':v>-0.6?'etwas schlechter':'klar schlechter'};
 if(kd=='mmate')return{kurz:'Hier hattest du ein Matt.',besser:line,warum:`Mit ${played} lässt du das forcierte Matt aus.`};
 if(kd=='great')return{kurz:`Stark! ${played} bestraft den Fehler deines Gegners.`,besser:'',warum:`Deine Stellung ist jetzt ${ev(b)}.`};
 if(['blun','mist','inacc'].includes(kd)){
  const w=kd=='blun'?'ein grober Fehler':kd=='mist'?'ein Fehler':'ungenau';
  return{kurz:`${played} ist ${w}.`,besser:best||'',warum:`Vorher stand es für dich ${ev(a)}, danach ${ev(b)}.`+(reply?` Der Gegner kann jetzt ${reply} spielen.`:'')};
 }
 return{kurz:kd=='best'?`${played} ist der beste Zug.`:`${played} ist solide.`,besser:'',warum:''};
}
/* Kürzt auf ganze Sätze innerhalb einer Zeichengrenze (feste Regel außerhalb des Modells) */
function clip(s,max){s=String(s||'').replace(/\s+/g,' ').trim();if(s.length<=max)return s;const parts=s.match(/[^.!?]+[.!?]+/g)||[s];let out='';for(const p of parts){if((out+p).length>max)break;out+=p}return(out||s.slice(0,max-1)+'…').trim()}
function parseComment(txt){
 let o=null;const m=String(txt).match(/\{[\s\S]*\}/);if(m){try{o=JSON.parse(m[0])}catch(e){stErr(e)}}
 if(!o){const L=k=>{const x=String(txt).match(new RegExp(k+'\\s*:\\s*(.+)','i'));return x?x[1]:''};o={kurz:L('kurz'),besser:L('besser'),warum:L('warum')}}
 if(!o.kurz)return null;
 return{kurz:clip(o.kurz,110),besser:clip(o.besser,140),warum:clip(o.warum,240)};
}
async function claudeComment(k){
 if(!SAMPLE||GV.cm[k]&&GV.cm[k].src!='auto'||GV.cmPending)return;
 GV.cmPending=k;renderZen();
 const fen=GV.fens[k],a=GV.an[k],b=GV.an[k+1],kd=kind(k);
 const bookInfo=isBook(k)?`\nWICHTIG: Mit diesem Zug verlässt der Nutzer die Eröffnungs-Hauptvariante „${GV.op.line.name}“. Theoriezug wäre ${sanNum(fen,[GV.op.line.san[k]])}, Theorie-Fortsetzung ${theoryLine(k,4)}. Erkläre die Idee des Theoriezugs; nenne ihn unter „besser“.`:'';
 const data=`Zug des Nutzers: ${sanNum(fen,[GV.san[k]])} – Analyse: ${LABEL[kd]}.\nStellung vor dem Zug (FEN): ${fen}\n${asciiBoard(fen)}\nStockfish vor dem Zug: ${fmtEval(a)} (Sicht Weiß), beste Fortsetzung ${sanNum(fen,pvSan(fen,a.pv||[a.best],5))}\nStockfish nach dem Zug: ${fmtEval(b)}, beste Antwort des Gegners ${b&&b.pv?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv,3)):'–'}\nLetzte Züge: ${sanNum(GV.fens[Math.max(0,k-6)],GV.san.slice(Math.max(0,k-6),k))}${bookInfo}`;
 const prompt=`${SYS}\n\nKommentiere diesen Zug für eine Partieanalyse auf dem Handy. Antworte NUR mit JSON in genau dieser Form:\n{"kurz":"…","besser":"…","warum":"…"}\n- kurz: EIN Satz, höchstens 12 Wörter, die Kernaussage (z. B. was der Zug übersieht).\n- besser: der bessere Zug mit höchstens 2 Folgezügen und einem Halbsatz zur Idee, höchstens 15 Wörter. Leer bei starken Zügen.\n- warum: höchstens 2 kurze Sätze, du-Form, die Idee dahinter.\nNenne nur Züge aus den Stockfish-Daten. Erwähne keine Rechentiefe und keine Zahlenbewertung.\n\n${data}`;
 const t0=performance.now();
 try{
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),30000);
  const r=await SAMPLE(prompt,{signal:ac.signal,modelTier:'default'});clearTimeout(to);
  const pc=parseComment(r.text),dt=((performance.now()-t0)/1000).toFixed(1).replace('.',',');
  const v=pc?verifyMoves([pc.kurz,pc.besser,pc.warum].join(' '),k+1):{bad:['Format'],ok:[]};
  if(!pc){log('Claude',`Kommentar zu Zug ${k+1} verworfen – falsches Format`)}
  else if(v.bad.length){log('Claude',`Kommentar zu Zug ${k+1} verworfen – unbestätigte Züge: ${v.bad.join(', ')}`)}
  else{GV.cm[k]={...pc,src:'claude',meta:`${dt} s · ${v.ok.length} Züge geprüft`};ls.set('ot-cm2-'+GV.id,JSON.stringify(GV.cm));if(window.__SERVER)srvSave({comments:GV.cm});log('Claude',`Kommentar zu Zug ${k+1} · ${dt} s · ${prompt.length} Zeichen Kontext`)}
 }catch(e){log('Claude',`Kommentar nicht verfügbar (${e&&e.code||e&&e.name||'Fehler'}) – automatischer Kommentar bleibt`);if(e&&e.code=='not_granted')SAMPLE=null}
 GV.cmPending=null;renderZen();
}

/* ---- Fokus-Modus ---- */
const Z={open:false,i:0,st:'view',k:null,sel:null,tries:0,fen:null,flip:false,prev:null,msg:''};
function zSetMode(m){
 Z.summary=false;Z.busy=false;Z.check=null;ZV=null
 $('zshow').classList.remove('hide','pri')
 $('zgo').classList.add('pri')
 $('zgo').disabled=false
 $('zen').classList.remove('reviewSummary')
 $('zeval').style.visibility='visible'
 Z.mode=m;if(typeof renderList=='function'&&window.__SERVER)setTimeout(renderList,0);$('zen').classList.toggle('plain',m=='plain');$('zx').style.visibility=m=='puzzle'?'visible':'hidden';$('ztitletx').textContent=m=='puzzle'?'Fehler-Puzzle':m=='analysis'?'Partieanalyse':'Partie';$('gstart').classList.toggle('on',m=='analysis');$('gpuzzle').classList.toggle('on',m=='puzzle')}
function openZen(passive){
 if(!GV.cls.length){zPlain();return}
 zSetMode('analysis');$('zeval').style.visibility='visible';Z.open=view=='game';Z.flip=GV.my=='b';Z.prev=null;
 const keys=keyMoves();if(passive||!Z.solve||!keys.length){Z.open=true;goPos(0);Z.open=view=='game';return}goMove(keys[0]);
 log('Fokus','Fehleranalyse geöffnet');
}
function closeZen(){
 if(chatAbort)chatAbort.abort();
 P.busy=false;sheet(null);if(GV.cls.length&&GV.myKnown)openZen(true);else zPlain();gRender();
}
function goMove(k){ZV=null;Z.summary=false;Z.check=null;Z.busy=false;Z.hinted=false;Z.why=false;Z.hint=null;Z.st='view';Z.k=k;Z.i=k+1;Z.sel=null;Z.tries=0;Z.msg='';Z.fen=null;renderZen();if(isErr(k)||kind(k)=='great')claudeComment(k);if(Z.solve&&Z.mode=='analysis'&&isErr(k)&&tgt(k))zBetter()}
function zNavLbl(){if(ZV){$('zprev').disabled=false;$('zfirst').disabled=false;$('znext').disabled=true;$('zlast').disabled=false;$('zvlbl').textContent=T('var.lbl',{n:ZV.g.history().length});return}$('zfirst').disabled=$('zprev').disabled;$('zlast').disabled=$('znext').disabled;
 let t='';if(Z.mode=='puzzle'){const N=(P.list||[]).length;t=N?`Puzzle ${P.n+1} / ${N}`:''}else{const i=Z.i||0;t=i?`${Math.floor((i-1)/2)+1}${(i-1)%2?'…':'.'} ${de(GV.san[i-1]||'')}`:'Start'}
 $('zvlbl').textContent=t}
function goPos(i,summary=false){ZV=null;Z.summary=summary;Z.check=null;Z.busy=false;Z.why=false;Z.hinted=false;Z.hint=null;i=Math.max(0,Math.min(GV.san.length,i));Z.st='view';Z.i=i;Z.k=i>0?i-1:null;Z.sel=null;Z.msg='';Z.fen=null;renderZen()}
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function zPlain(){if(chatAbort)chatAbort.abort();sheet(null);zSetMode('plain');Z.st='view';Z.k=null;Z.fen=null;Z.sel=null;Z.flip=GV.my=='b';Z.i=Math.max(0,Math.min(GV.loaded?GV.san.length:0,Z.i||0));Z.open=view=='game';renderPlain()}
function zSync(){
 if(view!='game')return;Z.open=true;
 const ready=GV.loaded&&GV.cls.length&&GV.myKnown&&!GV.busy;
 if(Z.gid!==(GV.loaded?GV.id:'')){Z.gid=GV.loaded?GV.id:'';Z.i=0;if(ready)openZen(true);else zPlain();return}
 if(Z.mode=='plain'){if(ready)openZen(true);else renderPlain();return}
 if(!ready){zPlain();return}
 renderZen();
}
function renderPlain(){
 if(!Z.open)return;
 const has=GV.loaded,n=has?GV.san.length:0,fen=has?GV.fens[Z.i]:START_FEN,B=parse(fen.split(' ')[0]),last=has&&Z.i>0?GV.uci[Z.i-1]:null;
 renderAnalysisBoard({fen,flip:Z.flip,last,onTap:n=>{if(has&&GV.myKnown&&!GV.busy)zVarTap(n)}});
 $('zov').innerHTML='';$('zevaltx').textContent=has?`${Z.i}/${n}`:'';$('zevalfill').style.width='0';
 const ic=$('zicon'),num=$('znum'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc');ic.textContent='';ic.style.background='transparent';$('zev').textContent='';src.textContent='';tx.className='ztext';
 num.textContent=has&&Z.i>0?GV.fens[Z.i-1].split(' ')[5]+(GV.fens[Z.i-1].split(' ')[1]=='w'?'.':'…'):'';
 if(!has){lb.textContent=stT(['Noch keine Partie geöffnet','No game open yet']);tx.innerHTML=`${esc(stT(['Wähle eine Partie für die Analyse.','Choose a game to analyse.']))} <button type="button" class="btn sm" data-pvgo="">${esc(stT(['Meine Partien','My games']))}</button>`}
 else if(!GV.myKnown){lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Welche Farbe hattest du?';tx.innerHTML=`${Z.i>0?'Welche Farbe hattest du? ':''}Dann analysiert Stockfish deine Züge.<div class="zplainbtns"><button class="btn" data-zc="w">♔ Weiß</button><button class="btn" data-zc="b">♚ Schwarz</button></div>`;
  tx.querySelectorAll('[data-zc]').forEach(b=>b.onclick=()=>{const t=$('gcolor').querySelector(`[data-c=${b.dataset.zc}]`);if(t)t.click()})}
 else if(GV.busy){lb.textContent='Stockfish analysiert …';tx.textContent='Das dauert beim ersten Mal ca. 30–60 Sekunden. Den Fortschritt siehst du unten.'}
 else{lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Startstellung';tx.innerHTML=`Mit ‹ › gehst du durch die Partie.<div class="zplainbtns"><button class="btn pri" data-za="a">Fehleranalyse starten</button><button class="btn" data-za="p">Fehler-Puzzle</button></div>`;
  tx.querySelectorAll('[data-za]').forEach(b=>b.onclick=()=>$(b.dataset.za=='a'?'gstart':'gpuzzle').click())}
 $('ztrack').innerHTML=`<i class="zline"></i>`+(has?`<span class="zcur" data-ui="left" style="--ui-left:${n?Z.i/n*100:0}%"></span>`:'');
 $('zprev').disabled=!has||Z.i==0;$('znext').disabled=!has||Z.i==n;zNavLbl();
}
function zFen(){return Z.fen||GV.fens[Z.i]}
function zLast(){if(Z.st=='try')return null;if(Z.st=='show'||Z.st=='solved')return Z.u;return Z.i>0?GV.uci[Z.i-1]:null}
// Am Anfang und nach dem letzten Moment bleibt die Lösung verdeckt.
function zOverview(){
 return Z.mode==='analysis'&&(Z.k===null||Z.summary)
}
function zReviewCard(keys){
 const list=puzzleList()
 loadPRes()
 const next=list.find(k=>P.res[k]!=='ok')
 const message=!list.length?'clear':next===undefined?'clean':isBook(next)?'book':kind(next)==='mmate'?'mate':'focus'
 $('zicon').innerHTML=icon('chart')
 $('zicon').style.background='transparent'
 $('znum').textContent=''
 $('zlabel').textContent=T('review.title')
 $('zev').textContent=''
 $('ztext').className='ztext'
 $('ztext').textContent=T('review.'+message,{n:next===undefined?'':GV.fens[next].split(' ')[5]})
 $('zsrc').textContent=T('review.count',{n:keys.length,m:list.length})
 $('zshow').classList.toggle('hide',!list.length)
 $('zshow').classList.toggle('pri',!!list.length)
 $('zshow').disabled=!list.length
 $('zshow').textContent=T('review.practice')
 $('zgo').classList.toggle('pri',!list.length)
 $('zgo').textContent=T(keys.length?'review.moments':'review.replay')
}
function zAdvance(){
 if(zOverview()){
  const first=keyMoves()[0]
  if(first!==undefined)goMove(first)
  else goPos(1)
  return
 }
 const next=nextKey()
 if(next===null)goPos(GV.san.length,true)
 else goMove(next)
}
function renderZen(){
 if(ZV&&Z.open&&Z.mode!='puzzle'){renderVar();return}
 if(Z.open&&!chatAbort&&!$('zsheet').classList.contains('hide')&&Z.mode!='puzzle'){const i=ctxIdx();if(i!=null&&i!==GV.i){GV.i=i;setTimeout(()=>renderChat(),0)}}
 if(!Z.open)return;
 if(Z.mode=='plain'){renderPlain();return}
 if(!$('zsheet').classList.contains('hide')){GV.i=Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k);renderChat()}
 if(Z.mode=='puzzle'){renderPuzzle();return}
 const fen=zFen(),B=parse(fen.split(' ')[0]),last=zLast();
 // Brett
 const badgeSq=(!zOverview()&&Z.st=='view'&&Z.k!==null)?GV.uci[Z.k].slice(2,4):null,bk=Z.k!==null?kind(Z.k):null;const bdg={};if(badgeSq&&bk&&BADGE[bk]&&bk!='good')bdg[badgeSq]=`<span class="badge" data-ui="background" style="--ui-background:${BADGE[bk][1]}">${BADGE[bk][0]}</span>`;
 const mk={};if(Z.hint)mk[Z.hint]='hint';
 renderAnalysisBoard({fen,flip:Z.flip,last,sel:Z.sel,marks:mk,badges:bdg,onTap:zTap});const zb=$('zboard');
 zAnimate();
 // Pfeile
 let arrows=[];
 if(Z.st=='show'&&Z.k!==null)arrows=[['x',GV.uci[Z.k].slice(0,4)],['b',tgt(Z.k).slice(0,4)]];
 const sv=$('zov');
 sv.innerHTML=arrows.length?'<defs>'+['x','b'].map(k=>`<marker id="z${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL[k]}"/></marker>`).join('')+'</defs>'+arrows.map(([k,v])=>{const p=s=>{const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(Z.flip?7-f:f)+.5,(Z.flip?r:7-r)+.5]};const[x1,y1]=p(v.slice(0,2)),[x2,y2]=p(v.slice(2,4)),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);return`<line x1="${x1}" y1="${y1}" x2="${x2-dx/L*.3}" y2="${y2-dy/L*.3}" stroke="${COL[k]}" stroke-width=".14" stroke-linecap="round" opacity=".85" marker-end="url(#z${k})"/>`}).join(''):'';
 // Bewertung (aus deiner Sicht)
 $('zeval').style.visibility=Z.st==='try'?'hidden':'visible'
 const e=Z.st=='try'?GV.an[Z.k]:GV.an[Z.i];
 if(e){const v=pov(e,GV.my);$('zevalfill').style.width=((v+1)/2*100)+'%';const mine={cp:e.cp===null||e.cp===undefined?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate===null||e.mate===undefined?null:(GV.my=='w'?e.mate:-e.mate)};$('zevaltx').textContent=fmtEval(mine)}
 // Karte
 $('zen').classList.toggle('reviewSummary',zOverview())
 if(!zOverview())zCard();
 // Zeitleiste
 const n=GV.san.length,keys=keyMoves();
 $('ztrack').innerHTML=`<i class="zline"></i>`+keys.map(k=>`<button class="zdot" data-k="${k}" data-ui="left background" style="--ui-left:${(k+1)/n*100}%;--ui-background:${BADGE[kind(k)][1]}" aria-label="Zug ${GV.fens[k].split(' ')[5]}: ${LABEL[kind(k)]}"></button>`).join('')+`<span class="zcur" data-ui="left" style="--ui-left:${Z.i/n*100}%"></span>`;
 $('ztrack').querySelectorAll('.zdot').forEach(b=>b.onclick=()=>goMove(+b.dataset.k));
 // Knöpfe
 $('zbetter').classList.add('hide')
 $('zsolvet').textContent=Z.solve?T('menu.solve.off'):T('menu.solve.on')
 if(zOverview())zReviewCard(keys)
 else{
  const canTry=isErr(Z.k)&&!!tgt(Z.k)&&Z.st!=='solved'
  $('zshow').classList.toggle('hide',!canTry)
  $('zshow').classList.remove('pri')
  $('zshow').disabled=!canTry||!!Z.busy
  $('zshow').textContent=Z.st==='show'?(Z.solve?'Nochmal':'Zurück'):Z.st==='try'?(Z.hinted?'Lösung':'Tipp'):T('review.try')
  $('zgo').classList.toggle('pri',Z.st!=='try')
  $('zgo').textContent=Z.st==='try'?stT(['Überspringen','Skip']):nextKey()===null?stT(['Zur Übersicht','Back to overview']):stT(['Weiter','Next'])
  const index=keys.indexOf(Z.k)
  if(index>=0)$('znum').textContent=T('review.index',{n:index+1,m:keys.length})+' · '+$('znum').textContent
 }
 $('zprev').disabled=Z.st!='view'||Z.i==0;$('znext').disabled=Z.st!='view'||Z.i==n;zNavLbl();
}
function zCard(){
 const k=Z.k,ic=$('zicon'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc'),num=$('znum'),ev=$('zev');
 if(k===null||Z.summary)return
 const kd=kind(k)||'good',fen=GV.fens[k],mine=myMove(k);
 num.textContent=fen.split(' ')[5]+(fen.split(' ')[1]=='w'?'.':'…');
 ic.textContent=BADGE[kd][0];ic.style.background=BADGE[kd][1];
 lb.textContent=mine?LABEL[kd]:'Zug des Gegners';
 ev.textContent=Z.st=='view'&&GV.an[k+1]?fmtEval({cp:GV.an[k+1].cp===null?null:(GV.my=='w'?GV.an[k+1].cp:-GV.an[k+1].cp),mate:GV.an[k+1].mate===null?null:(GV.my=='w'?GV.an[k+1].mate:-GV.an[k+1].mate)}):'';
 if(Z.st=='try'){lb.textContent=isBook(k)?T('review.try'):'Finde den besseren Zug';tx.textContent=(Z.msg||(isBook(k)?T('review.book',{n:fen.split(' ')[5]}):`In der Partie hast du ${de(GV.san[k])} gespielt. Welcher Zug ist besser?`));src.textContent=Z.tries?`${Z.tries} Versuch${Z.tries>1?'e':''}`:'';tx.className='ztext'+(Z.msgBad?' bad':'');return}
 tx.className='ztext';
 if(Z.st=='solved'||Z.st=='show'){const a=GV.an[k];if(Z.st=='solved'){lb.textContent='Gelöst';ic.textContent='✓';ic.style.background='var(--art-success)'}renderComment(tx,{label:isBook(k)?'Theorie':'',kurz:Z.msg||(isBook(k)?'So geht die Theorie:':'So geht es besser:'),besser:isBook(k)?theoryLine(k,4):sanNum(fen,pvSan(fen,a.pv||[a.best],4)),warum:''});src.textContent='Stockfish';return}
 if(!mine){tx.textContent=`${sanNum(fen,[GV.san[k]])}${GV.op&&GV.op.dev===k?' – dein Gegner verlässt hier die Hauptvariante '+GV.op.line.name+'.':''}${GV.cls[k]&&['blun','mist','mmate'].includes(GV.cls[k].k)?' – ein Fehler deines Gegners. Achte darauf, ihn zu bestrafen.':''}`;src.textContent='';return}
 const c=GV.cm[k],cc=c&&c.src=='claude'?{...c,label:isBook(k)?'Theorie':''}:autoComment(k);renderComment(tx,cc);
 if(c&&c.src=='claude'){src.textContent='Kommentar: Claude · geprüft mit Stockfish'}
 else{src.textContent=GV.cmPending===k?'Claude schreibt einen Kommentar …':(GV.cls[k]&&GV.cls[k].unsure?'Automatischer Kommentar · Bewertung unsicher':'Automatischer Kommentar aus Stockfish-Daten')}
}
function renderComment(el,c){
 el.innerHTML='';
 const p=document.createElement('p');p.className='zk';p.textContent=c.kurz;el.appendChild(p);
 if(c.besser){const b=document.createElement('p');b.className='zbt';const l=document.createElement('span');l.className='zl';l.textContent=c.label||'Besser';b.appendChild(l);b.appendChild(document.createTextNode(c.besser.replace(/^besser( war)?:?\s*/i,'')));el.appendChild(b)}
 if(c.warum){const open=Z.why;const w=document.createElement('p');w.className='zw'+(open?'':' hide');w.textContent=c.warum;
  const t=document.createElement('button');t.className='zwhy';t.setAttribute('aria-expanded',String(!!open));t.textContent=open?'Weniger':'Warum?';t.onclick=()=>{Z.why=!Z.why;renderComment(el,c);el.querySelector('.zwhy')?.focus({preventScroll:true})};if(open){el.appendChild(w);el.appendChild(t)}else{el.appendChild(t);el.appendChild(w)}}
}
function nextKey(){const keys=keyMoves();const cur=Z.k===null?-1:Z.k;const nx=keys.find(k=>k>cur);return nx===undefined?null:nx}
/* Animation für den Fokus-Modus */
function zAnimate(){
 const key=Z.st+'|'+Z.k,now={key,i:Z.i,u:zLast()},pv=Z.prev;Z.prev=now;
 if(REDUCED||!pv||!now.u)return;
 let from,to;
 if(Z.st=='view'&&pv.key.startsWith('view')&&now.i==pv.i+1){from=now.u.slice(0,2);to=now.u.slice(2,4)}
 else if((Z.st=='show'||Z.st=='solved')&&pv.key!=key){from=now.u.slice(0,2);to=now.u.slice(2,4)}
 else return;
 const size=$('zboard').clientWidth/8,col=s=>{const f=s.charCodeAt(0)-97;return Z.flip?7-f:f},row=s=>{const r=+s[1]-1;return Z.flip?r:7-r};
 const sq=$('zboard').querySelector(`.sq[data-s="${to}"]`),p=sq&&sq.querySelector('.pc');if(!p)return;
 sq.style.overflow='visible';sq.style.zIndex=5;p.style.transition='none';p.style.transform=`translate(${(col(from)-col(to))*size}px,${(row(from)-row(to))*size}px)`;void p.offsetWidth;
 p.style.transition='transform .28s cubic-bezier(.25,.8,.25,1)';p.style.transform='translate(0,0)';p.addEventListener('transitionend',()=>{sq.style.overflow='';sq.style.zIndex=''},{once:true});
}
/* Zeigen / Besser */
function zShow(){
 if(!isErr(Z.k))return;
 if(Z.st=='show'){goMove(Z.k);return}
 const b0=tgt(Z.k),g=new Chess(GV.fens[Z.k]);g.move({from:b0.slice(0,2),to:b0.slice(2,4),promotion:b0[4]});
 if(Z.st=='try')zRecord(Z.k,'fail');Z.st='show';Z.u=b0;Z.fen=g.fen();Z.i=Z.k;Z.msg='';renderZen();
}
function zBetter(){
 if(zOverview()){if(puzzleList().length){ZV=null;openPuzzle(true)}return}
 if(!isErr(Z.k)||!tgt(Z.k))return;
 if(Z.st=='try'){if(Z.hinted){zShow();return}const b=tgt(Z.k);Z.hinted=true;Z.hint=b.slice(0,2);Z.msg='Tipp: Diese Figur zieht. Nochmal tippen zeigt die Lösung.';Z.msgBad=false;renderZen();return}
 if(Z.st=='show'){goMove(Z.k);return}
 Z.hinted=false;
 Z.st='try';Z.fen=GV.fens[Z.k];Z.i=Z.k;Z.sel=null;Z.tries=0;Z.hint=null;Z.msg='';Z.msgBad=false;renderZen();
}
async function zTap(n){
 if(Z.st=='view'&&!Z.busy){zVarTap(n);return}
 if(Z.st!='try'||Z.busy)return;
 const g=new Chess(Z.fen),p=g.get(n);
 if(p&&p.color==g.turn()){Z.sel=Z.sel==n?null:n;renderZen();return}
 if(!Z.sel)return;
 const legal=g.moves({square:Z.sel,verbose:true}).filter(m=>m.to==n);if(!legal.length){Z.sel=null;renderZen();return}
 const m=g.move({from:Z.sel,to:n,promotion:legal.some(x=>x.promotion)?'q':undefined}),u=m.from+m.to+(m.promotion||''),k=Z.k,a=GV.an[k],me=GV.fens[k].split(' ')[1];
 Z.sel=null;Z.tries++;
 if(u==tgt(k)){zSolved(u,isBook(k)?'Richtig – das ist der Theoriezug!':'Richtig – das ist der beste Zug!');return}
 if(isBook(k)&&u!=GV.uci[k]){Z.msg=`${de(m.san)} ist nicht der Theoriezug. Versuch es nochmal${Z.tries>=2?' oder nimm einen Tipp':''}.`;Z.msgBad=true;renderZen();return}
 if(u==GV.uci[k]){Z.msg='Das ist der Zug aus deiner Partie – such einen besseren.';Z.msgBad=true;renderZen();return}
 Z.busy=true;Z.msg='Prüfe deinen Zug …';Z.msgBad=false;renderZen();
 const check=Z.check={}
 let e
 try{e=await evalPos(g.fen(),500)}catch(err){stErr(err)}
 if(Z.check!==check||!Z.open||Z.mode!=='analysis'||Z.st!=='try'||Z.k!==k)return
 Z.busy=false;Z.check=null;
 if(!e||e.src=='keine'||(e.depth<8&&e.src!='Regel')){Z.msg='Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';Z.msgBad=true;log('Üben','Prüfung unsicher → nicht gewertet');renderZen();return}
 const drop=pov(a,me)-pov(e,me),ok=isMateFor(a,me)?(isMateFor(e,me)||e.mate===0):drop<0.08;
 if(ok){zSolved(u,'Auch gut – fast so stark wie der beste Zug.');return}
 Z.msg=`${de(m.san)} ist nicht besser (${fmtEval(e)}). Versuch es nochmal${Z.tries>=2?' oder nimm einen Tipp':''}.`;Z.msgBad=true;renderZen();
}
function zRecord(k,r){if(!puzzleList().includes(k))return;loadPRes();P.res[k]=r;savePRes()}
function zSolved(u,text){setTimeout(()=>boardOk($('zboard'),u.slice(2,4)),30);zRecord(Z.k,Z.hinted||Z.tries>1?'retry':'ok');Z.hint=null;const g=new Chess(GV.fens[Z.k]);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});Z.st='solved';Z.u=u;Z.fen=g.fen();Z.msg=text+(Z.tries>1?` (${Z.tries} Versuche)`:'');log('Üben',`Zug ${Z.k+1}: gelöst nach ${Z.tries} Versuch(en)`);renderZen()}
/* Bodenblätter: Chat, Protokoll */
function sheet(id){$('zlogsheet').classList.toggle('hide',id!='zlogsheet');$('zsheet').classList.toggle('hide',id!='zsheet');$('zen').classList.toggle('chat-on',id=='zsheet');$('zmenu').classList.add('hide');if(id=='zlogsheet'){renderLog();if(window.__SERVER)srvUsage()}if(id=='zsheet')renderChat();}

/* ================= Fehler-Puzzle (gleicher Fokus-Rahmen wie die Analyse) ================= */
const P={list:[],n:0,res:{},k:null,fen:null,pv:[],step:0,state:'try',tries:0,hint:null,usedHelp:false,sel:null,busy:false,msg:'',bad:false,last:null,anim:null,why:false};
function puzzleList(){return GV.cls.map((c,k)=>k).filter(k=>myMove(k)&&GV.cls[k]&&(isBook(k)||(!GV.cls[k].unsure&&['mmate','blun','mist'].includes(kind(k))&&GV.an[k]?.best&&GV.an[k].pv?.[0]===GV.an[k].best)))}
function loadPRes(){try{P.res=JSON.parse(ls.get('ot-pz-'+GV.id,'{}'))||{}}catch(e){P.res={}}}
function savePRes(){ls.set('ot-pz-'+GV.id,JSON.stringify(P.res));if(window.__SERVER)srvSave({puzzles:P.res,summary:srvSummary()})}
function openPuzzle(onlyFailed){
 if(!GV.cls.length)return;
 loadPRes();let L=puzzleList();if(onlyFailed){const f=L.filter(k=>P.res[k]!='ok');if(f.length)L=f}
 if(!L.length){$('gstarthint').textContent='Keine Fehler-Puzzles – in dieser Partie gibt es keine klaren Fehler.';return}
 zSetMode('puzzle');Z.open=true;Z.flip=GV.my=='b';
 P.list=L;startP(0);log('Puzzle',`${L.length} Puzzles gestartet${onlyFailed?' (nur nicht gelöste)':''}`);
}
// Jede geöffnete Aufgabe erhält eine eigene Kennung für verspätete Antworten.
function pCurrent(turn){return P.turn===turn&&Z.open&&Z.mode==='puzzle'&&P.state==='try'}
function startP(n){
 P.turn={}
 const k=P.list[n];Object.assign(P,{hinted:false,n,k,fen:GV.fens[k],pv:isBook(k)?GV.op.line.uci.slice(k):GV.an[k].pv.slice(),step:0,state:'try',tries:0,hint:null,usedHelp:false,sel:null,busy:false,msg:'',bad:false,last:k>0?GV.uci[k-1]:null,anim:null,why:false});
 renderPuzzle();
}
const pMe=()=>GV.fens[P.k].split(' ')[1];
const pMate=()=>kind(P.k)=='mmate';
function pApply(u){const g=new Chess(P.fen);const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)return null;P.fen=g.fen();P.last=u;P.anim=u;return{g,m}}
async function pTap(n){
 if(P.state!='try'||P.busy)return;
 const g=new Chess(P.fen),p=g.get(n);
 if(p&&p.color==g.turn()){P.sel=P.sel==n?null:n;renderPuzzle();return}
 if(!P.sel)return;
 const legal=g.moves({square:P.sel,verbose:true}).filter(m=>m.to==n);if(!legal.length){P.sel=null;renderPuzzle();return}
 const m=g.move({from:P.sel,to:n,promotion:legal.some(x=>x.promotion)?'q':undefined}),u=m.from+m.to+(m.promotion||'');
 P.sel=null;
 const expected=P.pv[P.step];let ok=u==expected||g.in_checkmate();
 if(!ok&&isBook(P.k)&&u!=GV.uci[P.k]){P.tries++;P.msg=`${de(m.san)} ist nicht der Theoriezug.${P.tries>=2?' Nimm einen Tipp.':' Versuch es nochmal.'}`;P.bad=true;renderPuzzle();return}
 if(!ok&&P.step==0&&u==GV.uci[P.k]){P.tries++;P.msg='Das war dein Zug aus der Partie – such einen besseren.';P.bad=true;renderPuzzle();return}
 if(!ok){
  P.busy=true;P.msg='Prüfe deinen Zug …';P.bad=false;renderPuzzle();
  const turn=P.turn
  let e
  try{e=await evalPos(g.fen(),500)}catch(err){stErr(err)}
  if(!pCurrent(turn))return
  P.busy=false;
  if(!e||e.src=='keine'||(e.depth<8&&e.src!='Regel')){P.msg='Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';P.bad=true;log('Puzzle','Prüfung unsicher → nicht gewertet');renderPuzzle();return}
  const me=pMe(),ref=P.step==0?GV.an[P.k]:null;
  if(pMate())ok=isMateFor(e,me)||e.mate===0;
  else if(ref)ok=pov(ref,me)-pov(e,me)<0.08;
  if(ok){P.pv=P.pv.slice(0,P.step).concat([u]).concat(e.pv||[])}
 }
 if(!ok){P.tries++;P.msg=`${de(m.san)} ist nicht der richtige Zug.${P.tries>=2?' Nimm einen Tipp.':' Versuch es nochmal.'}`;P.bad=true;renderPuzzle();coFly('nachdenklich',m.to,{board:$('zboard'),flip:Z.flip,text:L2(`${de(m.san)} ist es nicht – nochmal?`,`${m.san} isn't it – again?`)});return}
 const r=pApply(u);P.step++;P.msg='';P.bad=false;P.hint=null;setTimeout(()=>boardOk($('zboard'),u.slice(2,4)),30);
 if(!pMate()||r.g.in_checkmate()||P.step>=P.pv.length){pDone(true);return}
 // Antwort des Gegners
 P.busy=true;P.msg='Richtig! Der Gegner antwortet …';renderPuzzle();
 const turn=P.turn
 setTimeout(async()=>{
  if(!pCurrent(turn))return
  let rep=P.pv[P.step];if(!rep){const e=await evalPos(P.fen,400);if(!pCurrent(turn))return;rep=e.best;P.pv=P.pv.concat(e.pv||[])}
  if(rep){pApply(rep);P.step++}
  P.busy=false;P.msg='Und jetzt?';renderPuzzle();
 },550);
}
function pDone(solved){
 P.state=solved?'solved':'failed';P.why=false;try{cofCancel();P.mood=solved?(P.tries||P.usedHelp?'stolz':'begeistert'):'besorgt'}catch(e){stErr(e)}
 P.res[P.k]=!solved?'fail':(P.tries||P.usedHelp)?'retry':'ok';savePRes();
 log('Puzzle',`Puzzle ${P.n+1}: ${P.res[P.k]=='ok'?'auf Anhieb gelöst':P.res[P.k]=='retry'?'mit Versuchen gelöst':'Lösung angesehen'}`);
 renderPuzzle();claudeComment(P.k);
}
function pHint(){
 if(P.state!='try'||P.busy)return;const u=P.pv[P.step];if(!u)return;
 if(P.hinted){pSolution();return}
 P.usedHelp=true;P.hinted=true;P.hint=u.slice(0,2);P.msg='Tipp: Diese Figur zieht. Nochmal tippen zeigt die Lösung.';P.bad=false;renderPuzzle();
}
function pSolution(){
 if(P.state!='try'||P.busy)return;
 P.busy=true;P.hint=null;P.sel=null;
 const steps=pMate()?P.pv.slice(P.step):[P.pv[P.step]];let i=0;
 const turn=P.turn
 const tick=()=>{if(!pCurrent(turn))return;if(i>=steps.length){P.busy=false;pDone(false);return}if(!pApply(steps[i])){P.busy=false;pDone(false);return}P.step++;i++;renderPuzzle();setTimeout(tick,650)};
 tick();
}
function pNext(){if(P.n+1<P.list.length)startP(P.n+1);else{P.state='done';renderPuzzle();log('Puzzle','Runde beendet')}}
function renderPuzzle(){
 if(!Z.open||Z.mode!='puzzle')return;
 if(!$('zsheet').classList.contains('hide'))renderChat();
 const done=P.state=='done',fen=done?GV.fens[P.list[P.list.length-1]]:P.fen,B=parse(fen.split(' ')[0]);
 const bdg={};if((P.state=='solved'||P.state=='failed')&&P.last)bdg[P.last.slice(2,4)]=`<span class="badge" data-ui="background" style="--ui-background:${P.state=='solved'?ART.success:ART.error}">${P.state=='solved'?'✓':'✗'}</span>`;
 const mk={};if(P.hint)mk[P.hint]='hint';
 renderAnalysisBoard({fen,flip:Z.flip,last:!done&&P.last?P.last:null,sel:P.sel,marks:mk,badges:bdg,onTap:pTap});const zb=$('zboard');$('zov').innerHTML='';
 if(P.anim&&!REDUCED){const u=P.anim;P.anim=null;const size=zb.clientWidth/8,col=s=>{const f=s.charCodeAt(0)-97;return Z.flip?7-f:f},row=s=>{const r=+s[1]-1;return Z.flip?r:7-r};const sq=zb.querySelector(`.sq[data-s="${u.slice(2,4)}"]`),pc=sq&&sq.querySelector('.pc');
  if(pc){sq.style.overflow='visible';sq.style.zIndex=5;pc.style.transition='none';pc.style.transform=`translate(${(col(u.slice(0,2))-col(u.slice(2,4)))*size}px,${(row(u.slice(0,2))-row(u.slice(2,4)))*size}px)`;void pc.offsetWidth;pc.style.transition='transform .28s cubic-bezier(.25,.8,.25,1)';pc.style.transform='translate(0,0)'}}
 else P.anim=null;
 // Bewertungsbalken im Puzzle verbergen (würde die Lösung verraten)
 $('zeval').style.visibility=P.state=='try'?'hidden':'visible';
 if(P.state!='try'&&!done){const e=GV.an[P.k],v=pov(e,GV.my);$('zevalfill').style.width=((v+1)/2*100)+'%';$('zevaltx').textContent=fmtEval({cp:e.cp===null||e.cp===undefined?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate===null||e.mate===undefined?null:(GV.my=='w'?e.mate:-e.mate)})}
 // Karte
 const ic=$('zicon'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc'),num=$('znum');$('zev').textContent='';
 const N=P.list.length;
 if(done){
  const ok=P.list.filter(k=>P.res[k]=='ok').length,retry=P.list.filter(k=>P.res[k]=='retry').length;
  ic.textContent='🏁';ic.style.background='var(--art-success)';num.textContent='';lb.textContent='Runde geschafft';
  renderCommentP(tx,{kurz:`${ok} von ${N} auf Anhieb gelöst${retry?`, ${retry} mit Hilfe`:''}.`,besser:'',warum:''});src.textContent='';
 }else{
  num.textContent=`${P.n+1}/${N}`;const me=pMe()=='w'?'Weiß':'Schwarz';
  if(P.state=='try'){
   ic.textContent='?';ic.style.background='var(--art-info)';lb.textContent=`${me} am Zug`;
   const a=GV.an[P.k],mate=pMate()&&a.mate?Math.abs(a.mate):0;
   {const av=$('zcoav');if(av)av.classList.add('hide')}
   renderCommentP(tx,{kurz:P.msg||(isBook(P.k)?`Finde den Theoriezug (${GV.op.line.name}).`:mate?`Finde das Matt in ${mate}.`:'Finde den besten Zug.'),bad:P.bad,besser:'',warum:`In deiner Partie hast du hier ${sanNum(GV.fens[P.k],[GV.san[P.k]])} gespielt – ${LABEL[kind(P.k)]}.`});
   src.textContent=P.tries?`${P.tries} Fehlversuch${P.tries>1?'e':''}`:'';
  }else{
   const s=P.state=='solved';ic.textContent=s?'✓':'✗';ic.style.background=s?ART.success:ART.error;
   lb.textContent=s?(P.res[P.k]=='ok'?'Gelöst!':'Gelöst'):'Lösung angesehen';
   // Reaktion des Trainers im Ergebnisfeld neben „Gelöst!“ – nie über der Stellung.
   {let av=$('zcoav');if(!av){lb.insertAdjacentHTML('afterend','<span class="zcoav" id="zcoav" aria-hidden="true"></span>');av=$('zcoav')}const id=coach().id;av.style.backgroundImage=`url(${HJ_IMG}p-${id}-${P.mood||'stolz'}.jpg),url(${HJ_IMG}p-${id}.jpg)`;av.classList.remove('hide')}
   const c=GV.cm[P.k],cc=c&&c.src=='claude'?c:autoComment(P.k),fen0=GV.fens[P.k];
   renderCommentP(tx,{kurz:cc.kurz,lehr:s?pMateLesson(pEndFen()):'',besser:sanNum(fen0,pvSan(fen0,P.pv,pMate()?P.step:3)),warum:cc.warum});
   src.textContent=c&&c.src=='claude'?'Kommentar: Claude · geprüft mit Stockfish':GV.cmPending===P.k?'Claude schreibt einen Kommentar …':'Automatischer Kommentar aus Stockfish-Daten';
  }
 }
 // Fortschritt
 const col={ok:ART.success,retry:ART.gold,fail:ART.error};
 $('ztrack').innerHTML=`<i class="zline"></i>`+P.list.map((k,i)=>`<button class="zdot pz" data-n="${i}" data-ui="left background opacity" style="--ui-left:${N==1?50:(i/(N-1))*100}%;--ui-background:${col[P.res[k]]||'var(--mute)'};--ui-opacity:${P.res[k]?1:.35}" aria-label="Puzzle ${i+1}"></button>`).join('')+(done?'':`<span class="zcur" data-ui="left" style="--ui-left:${N==1?50:(P.n/(N-1))*100}%"></span>`);
 $('ztrack').querySelectorAll('.zdot').forEach(b=>b.onclick=()=>{if(!P.busy)startP(+b.dataset.n)});
 $('zprev').disabled=done||P.n==0||P.busy;$('znext').disabled=done||P.n>=N-1||P.busy;zNavLbl();
 // Knöpfe
 const t=P.state=='try';
 $('zshow').textContent=done?'Alle nochmal':(P.hinted?'Lösung':'Tipp');$('zbetter').textContent=done?'Nur ungelöste':'Chat';$('zgo').textContent=done?'Schließen':(t?'Überspringen':(P.n+1<N?'Nächstes':'Fertig'));
 $('zbetter').classList.toggle('hide',!done);$('zshow').disabled=!done&&(!t||P.busy);$('zbetter').disabled=!done&&!SAMPLE;$('zbetter').classList.toggle('on',!done&&!$('zsheet').classList.contains('hide'));$('zgo').disabled=P.busy;
 $('zgo').classList.toggle('pri',!t||done);
}
/* Eng begrenzter Lehrsatz nur für das belegte Muster: Schwarz setzt mit der Dame auf h4 matt, weißer König e1,
   Diagonale h4–g3–f2–e1 frei. Geprüft wird die tatsächliche Endstellung – keine Partien-ID, Zugnummer oder Beispiel-FEN. */
function pMateLesson(fen){try{const g=new Chess(fen);if(!g.in_checkmate()||g.turn()!=='w')return'';const q=g.get('h4'),k=g.get('e1');
 if(!q||q.type!=='q'||q.color!=='b'||!k||k.type!=='k'||k.color!=='w'||g.get('g3')||g.get('f2'))return'';
 return stT(['Die Dame gibt auf h4 Schach. Auf der Diagonale zum König ist f2 frei.','The queen gives check on h4. On the diagonal to the king, f2 is free.'])}catch(e){stErr(e);return''}}
function pEndFen(){try{const g=new Chess(GV.fens[P.k]);for(const u of P.pv||[]){if(g.in_checkmate())break;if(!mvUci(g,u))break}return g.fen()}catch(e){stErr(e);return''}}
function renderCommentP(el,c){
 el.innerHTML='';const p=document.createElement('p');p.className='zk'+(c.bad?' bad':'');p.textContent=c.kurz;el.appendChild(p);
 if(c.lehr){const l=document.createElement('p');l.className='zlehr';l.textContent=c.lehr;el.appendChild(l)}
 if(c.besser){const b=document.createElement('p');b.className='zbt';const l=document.createElement('span');l.className='zl';l.textContent='Lösung';b.appendChild(l);b.appendChild(document.createTextNode(c.besser));el.appendChild(b)}
 if(c.warum){const w=document.createElement('p');w.className='zw'+(P.why?'':' hide');w.textContent=c.warum;const t=document.createElement('button');t.className='zwhy';t.textContent=P.why?'Weniger':(P.state=='try'?'Was war in der Partie?':'Warum?');t.onclick=()=>{P.why=!P.why;renderPuzzle()};if(P.why){el.appendChild(w);el.appendChild(t)}else{el.appendChild(t);el.appendChild(w)}}
}

let SAMPLE=null;
(async()=>{try{const c=window.claude;if(c&&c.use){SAMPLE=await c.use('sample')}}catch(e){SAMPLE=null}$('gchat').classList.toggle('hide',!SAMPLE);$('gchatoff').classList.toggle('hide',!!SAMPLE);$('zchatb').classList.toggle('dim',!SAMPLE)})();
function asciiBoard(fen){const B=parse(fen.split(' ')[0]);let s='';for(let r=7;r>=0;r--){s+=(r+1)+' ';for(let f=0;f<8;f++)s+=(B[sqn(f,r)]||'.')+' ';s+='\n'}return s+'  a b c d e f g h'}
function gContext(){
 const i=GV.sub=='drill'&&GV.drill?GV.drill.i:GV.i,fen=GV.fens[i],a=GV.an[i];
 const prev=i>0?`Letzter Zug: ${sanNum(GV.fens[i-1],[GV.san[i-1]])}${GV.cls[i-1]?' (Bewertung der Analyse: '+CL[GV.cls[i-1].k][0]+')':''}`:'Startstellung';
 const nxt=i<GV.san.length?`In der Partie folgte: ${sanNum(fen,[GV.san[i]])}${GV.cls[i]?' ('+CL[GV.cls[i].k][0]+')':''}`:'Partie zu Ende';
 const eng=a?`Stockfish: ${fmtEval(a)} (Sicht Weiß), bester Zug ${a.best?sanNum(fen,pvSan(fen,[a.best],1)):'–'}, Hauptlinie ${sanNum(fen,pvSan(fen,a.pv,6))}`:'Keine Engine-Bewertung vorhanden (Tool engine_analyse nutzen).';
 const from=Math.max(0,i-10),moves=(from>0?'… ':'')+sanNum(GV.fens[from],GV.san.slice(from,i));
 return `Spieler: Weiß ${GV.headers.White||'?'} (${GV.headers.WhiteElo||'?'}), Schwarz ${GV.headers.Black||'?'} (${GV.headers.BlackElo||'?'}). Der Nutzer spielt ${GV.my=='w'?'Weiß':'Schwarz'}.\nLetzte Züge bis hier: ${moves||'(keine)'}\nAktuelle Stellung (FEN): ${fen}\n${asciiBoard(fen)}\n${prev}\n${nxt}\n${eng}`;
}
const SYS=aiLang('Du bist ein geduldiger Schachtrainer für einen Anfänger (ca. 800 Elo). Antworte auf Deutsch, sehr kurz: höchstens 2 Sätze, maximal 40 Wörter, kein Einleitungssatz, mit deutscher Notation (K, D, T, L, S, Bauernzüge ohne Buchstaben). Stütze jede Aussage über Züge und Bewertungen auf die mitgelieferten Engine-Daten oder rufe das Tool engine_analyse auf – erfinde keine Varianten. Wenn die Rechentiefe gering ist oder du dir unsicher bist, sag das ausdrücklich. Du kannst nichts auf dem Brett verändern, nur erklären. Erkläre Ideen (Drohung, Plan, Figur hängt, Matt-Muster) statt nur Züge aufzuzählen.');
const chatTools=[{name:'engine_analyse',description:'Bewertet eine Schachstellung mit Stockfish. Eingabe: fen (FEN-String), optional zug (Zug in SAN oder UCI, der vorher ausgeführt wird). Liefert Bewertung aus Sicht von Weiß, besten Zug und Hauptlinie in SAN.',inputSchema:{type:'object',properties:{fen:{type:'string'},zug:{type:'string'}},required:['fen']},
 execute:async inp=>{if(GV.toolCalls>=4)throw new Error('Limit: höchstens 4 Engine-Abfragen pro Frage');const g=new Chess();if(!g.load(String(inp.fen||'')))throw new Error('Ungültige FEN');GV.toolFens.push(g.fen());if(inp.zug){const m=g.move(String(inp.zug),{sloppy:true});if(!m)throw new Error('Zug nicht erlaubt: '+inp.zug)}
  GV.toolCalls++;const tt=performance.now(),e=await evalPos(g.fen(),600);GV.toolLog.push(`engine_analyse(${inp.zug?esc(String(inp.zug))+' in ':''}…${g.fen().split(' ')[0].slice(-14)}) → ${fmtEval(e)} · ${Math.round(performance.now()-tt)} ms`);log('Tool',GV.toolLog[GV.toolLog.length-1]);return{fen:g.fen(),bewertung_weiss:fmtEval(e),bester_zug:e.best?pvSan(g.fen(),[e.best],1)[0]:null,hauptlinie:pvSan(g.fen(),e.pv,6).join(' '),rechentiefe:e.depth,quelle:e.src}}}];
const DE2EN={K:'K',D:'Q',T:'R',L:'B',S:'N'};
function verifyMoves(text,i){
 const toks=[...new Set((text.match(/(?:^|[\s(,;:„"'])((?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[DTLS])?|[a-h][18]=[DTLS]|O-O(?:-O)?|0-0(?:-0)?)[+#]?)/g)||[]).map(s=>s.trim().replace(/^[\s(,;:„"']+/,'')))];
 if(!toks.length)return{ok:[],bad:[]};
 const fens=new Set();const add=f=>f&&fens.add(f);
 for(let k=Math.max(0,i-3);k<=Math.min(GV.fens.length-1,i+3);k++)add(GV.fens[k]);
 [i-1,i,i+1].forEach(k=>{const a=GV.an[k];if(a&&a.pv){const g=new Chess(GV.fens[k]);a.pv.slice(0,8).forEach(u=>{if(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}))add(g.fen())})}});
 (GV.toolFens||[]).forEach(add);
 const ok=[],bad=[];
 toks.forEach(tk=>{const en=tk.replace(/^[KDTLS]/,c=>DE2EN[c]).replace(/=([DTLS])/,(m,c)=>'='+DE2EN[c]).replace(/0/g,'O');let legal=false;for(const f of fens){const g=new Chess(f);if(g.move(en,{sloppy:true})){legal=true;break}}(legal?ok:bad).push(tk)});
 return{ok,bad};
}
let chatAbort=null;
const MAXQ=3;
// Fragen zählen je Zug (Stellung): beim Weiterklicken in der Analyse gibt es für den nächsten Zug wieder neue Fragen
function ctxIdx(){return Z.open?(Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k)):GV.i}
function ctxKey(){return Z.open&&Z.mode=='puzzle'?'p'+P.k:'a'+ctxIdx()}
const qLeft=()=>MAXQ-GV.chat.filter(m=>m.role=='user'&&!m.failed&&m.key==ctxKey()).length;
async function ask(q){
 q=(q||'').trim();if(!q||!SAMPLE||chatAbort)return;if(qLeft()<=0){renderChat();return}
 if(q.length>600)q=q.slice(0,600);
 const i=GV.sub=='drill'&&GV.drill?GV.drill.i:GV.i,where=i>0?'nach '+sanNum(GV.fens[i-1],[GV.san[i-1]]):'Startstellung';
 const key=ctxKey();GV.chat.push({role:'user',content:q,shown:q.replace(/^\(Puzzle-Modus:[^)]*\)\s*/,''),where,key});
 const ctx=gContext(),hist=GV.chat.filter(m=>m.key==key).slice(-6);
 const msgs=hist.map((m,k)=>({role:m.role,content:m.role=='user'&&k==hist.length-1?`${SYS}${coPersona()}\n\n--- Partie-Kontext ---\n${ctx}\n--- Frage ---\n${m.content}`:(m.role=='assistant'?m.content.slice(0,400):m.content)}));
 const ctxChars=msgs.reduce((s,m)=>s+m.content.length,0);
 const ans={role:'assistant',content:'',shown:'Denke nach …',pending:true,where,key};GV.chat.push(ans);renderChat();
 chatAbort=new AbortController();GV.toolCalls=0;GV.toolLog=[];GV.toolFens=[];const t0=performance.now();let timedOut=false;
 const to=setTimeout(()=>{timedOut=true;chatAbort&&chatAbort.abort()},180000);
 log('Claude',`Frage gesendet · ${ctxChars} Zeichen Kontext · ${hist.length} Nachrichten`);
 try{
  const r=await SAMPLE(msgs,{signal:chatAbort.signal,cache:false,tools:chatTools,modelTier:'default',onText:({text})=>{ans.shown=text;renderChat(true)}});
  ans.content=clip(((r.text.replace(/\s+/g,' ').match(/[^.!?]+[.!?]+/g)||[r.text]).slice(0,2).join('')),280);ans.shown=ans.content;
  const v=verifyMoves(r.text,i);ans.check=v;
  const dt=((performance.now()-t0)/1000).toFixed(1).replace('.',',');
  ans.meta=`${dt} s · ${GV.toolCalls} Engine-Abfrage${GV.toolCalls==1?'':'n'} · ${ctxChars} Zeichen Kontext${r.modelApplied?' · '+r.modelApplied:''}`;
  ans.trace=[...GV.toolLog,`Züge in der Antwort geprüft: ${v.ok.length} legal${v.bad.length?', '+v.bad.length+' nicht bestätigt':''}`,'Tokenkosten: von der Seite nicht messbar'];
  log('Claude',`Antwort · ${dt} s · ${GV.toolCalls} Tool-Aufrufe · ${v.bad.length} unbestätigte Züge`);
 }catch(e){
  const code=e&&e.code;
  if(timedOut||code=='aborted'||(e&&e.name=='AbortError')){ans.content=ans.shown=='Denke nach …'?'':ans.shown;ans.shown=(ans.content||'')+(timedOut?' (Ich habe zu lange gebraucht – frag gern nochmal.)':' (Abgebrochen.)');log('Claude',timedOut?'Zeitüberschreitung (60 s)':'vom Nutzer abgebrochen')}
  else{log('Claude',`Fehler: ${code||'unbekannt'}`);
   if(code=='not_granted'){GV.chat.pop();GV.chat.pop();$('gchat').classList.add('hide');$('gchatoff').classList.remove('hide');}
   else{ans.failed=true;GV.chat[GV.chat.length-2].failed=true;ans.content='';ans.shown=code=='rate_limited'?'Gerade ist viel los – frag gleich nochmal.':coach().off}}
 }
 clearTimeout(to);ans.pending=false;chatAbort=null;renderChat();
}
function renderChat(streaming){
 const el=$('gmsgs');el.innerHTML='';
 const key=ctxKey(),left=qLeft();
 $('gtitle').textContent=`${coach().e} ${coach().n}`;
 GV.chat.filter(m=>m.key==key).forEach(m=>{
  if(m.role=='user'){const u=document.createElement('p');u.className='cqu';u.textContent='Du ('+m.where+'): '+m.shown;el.appendChild(u);return}
  const w=document.createElement('div');w.innerHTML=coBubHTML(esc(m.shown),m.pending?'think':'');const d=w.firstChild.querySelector('.cotx');
  if(m.check&&m.check.bad.length){const w=document.createElement('div');w.className='warn';w.textContent='⚠ Nicht bestätigt: '+m.check.bad.join(', ')+' – diese Züge sind in den betrachteten Stellungen nicht legal oder nicht eindeutig. Im Zweifel gilt Stockfish.';d.appendChild(w)}
  if(m.meta){const det=document.createElement('details');det.className='tr';const s=document.createElement('summary');s.textContent=m.meta;det.appendChild(s);(m.trace||[]).forEach(x=>{const l=document.createElement('div');l.textContent=x;det.appendChild(l)});d.appendChild(det)}
  el.appendChild(w.firstChild)});
 $('gsend').textContent=chatAbort?'Stopp':'Fragen';
 const lock=left<=0&&!chatAbort;
 if($('gleft'))$('gleft').textContent=left>0?`${left}/${MAXQ} Fragen übrig`:'Limit erreicht';$('gquick').classList.toggle('hide',lock);$('gq').disabled=lock;$('gq').placeholder=lock?'Limit erreicht – weiter zur nächsten Stellung':'Deine Frage …';document.querySelectorAll('#gquick button').forEach(b=>b.disabled=lock||!!chatAbort);$('gsend').disabled=lock;
 if(!el.children.length){const h=document.createElement('div');h.className='hint';h.innerHTML=coBubHTML(esc(coach().ask));el.appendChild(h.firstChild)}
 if(!streaming)el.scrollTop=el.scrollHeight;
}

/* ---- Brett-Eingabe in der Partie-Ansicht ---- */

function zAsk(q){GV.sub='review';if(Z.open&&Z.mode=='puzzle'){GV.i=P.k;if(P.state=='try'&&q)q='(Puzzle-Modus: Ich suche gerade selbst den besten Zug. Verrate die Lösung nicht, gib mir nur einen Denkanstoß.) '+q}else GV.i=Z.open?(Z.st=='view'?Z.i:Z.k):GV.i;ask(q)}
function gTab(tb){
 $('gt-list').classList.remove('hide');$('zmenu').classList.add('hide');
 if(tb=='list'){$('impw').classList.add('hide');document.body.classList.remove('modal-on');return}
 if(tb=='imp')tb='pgn' // alte Sprungziele: PGN-Import
 $('gt-imp').classList.toggle('hide',tb!='pgn');$('gt-acc').classList.toggle('hide',tb!='acc');$('gt-exp').classList.toggle('hide',tb!='exp');$('gt-sync').classList.toggle('hide',tb!='sync');
 $('imptitle').textContent=tb=='sync'?T('menu.sync'):tb=='pgn'?stT(['PGN einfügen oder Datei öffnen','Paste PGN or open a file']):tb=='acc'?stT(['Spielkonten','Game accounts']):'Partien exportieren';
 if(tb=='sync')syncOpen();
 $('impw').classList.remove('hide');document.body.classList.add('modal-on');
 if(tb=='pgn'){$('gerr').textContent='';setTimeout(()=>$('gpgn').focus(),0)}
 if(tb=='acc'){$('glsetmsg').textContent='';setTimeout(()=>$('gli').focus(),0)}
}
/* Mehrere Partien in einem PGN trennen (z. B. White-Pawn-Export) */
function splitPgn(txt){
 const out=[];let cur=[],moves=false,tags=new Set();
 const flush=()=>{const s=cur.join('\n').trim();if(s)out.push(s);cur=[];moves=false;tags=new Set()};
 for(const ln of String(txt).replace(/\r\n?/g,'\n').split('\n')){
  const m=ln.match(/^\s*\[(\w+)\s+".*"\]\s*$/);
  if(m&&(moves||tags.has(m[1])))flush();
  if(m)tags.add(m[1]);else if(ln.trim())moves=true;
  cur.push(ln);
 }
 flush();return out;
}
function curPgn(){
 const H=GV.headers,g=new Chess();if(H.FEN)g.load(H.FEN);GV.san.forEach(s=>g.move(s));
 ['Event','Date','White','Black','Result','WhiteElo','BlackElo','Opening'].forEach(k=>{if(H[k])g.header(k,H[k])});
 return g.pgn()+'\n';
}
function openParsed(txt,src){
 const err=loadGame(txt);if(err){$('gerr').textContent=err;log('Import','abgelehnt: '+err);return false}
 $('gerr').textContent='';msg('');gRender();gTab('list');window.scrollTo({top:0,behavior:'smooth'});
 if(window.__SERVER&&src)srvAddCurrent(src,txt);return true;
}
async function importText(txt){
 $('gerr').textContent='';$('gimpmsg').textContent='';$('gpick').classList.add('hide');
 const games=splitPgn(txt);
 if(!games.length){$('gerr').textContent='Bitte zuerst ein PGN einfügen oder eine Datei wählen.';return}
 if(games.length==1){openParsed(games[0],'pgn');return}
 if(games.length>1000){$('gerr').textContent='Zu viele Partien in einer Datei (max. 1000).';return}
 if(window.__SERVER){
  $('gimpmsg').textContent=`Importiere ${games.length} Partien …`;
  try{const j=await api('/api/games/bulk',{method:'POST',body:JSON.stringify({pgn:txt})});
   const m=`${j.new} neu importiert`+(j.dup?` · ${j.dup} schon vorhanden`:'')+(j.skipped?` · ${j.skipped} übersprungen (leer, zu kurz oder unvollständig)`:'');
   $('gimpmsg').textContent=m;log('Import',m);if(j.new||j.dup)srvShowSource('pgn');await loadList(true);if(j.new||j.dup)gTab('list');$('glmsg').textContent=m}
  catch(e){$('gerr').textContent='Import fehlgeschlagen: '+e.message}
  return}
 // ohne Server: Auswahl, welche Partie geöffnet wird
 const seen=new Set(),rows=[];
 games.forEach(gtx=>{const p=previewGame(gtx);if(!p)return;if(seen.has(p.key))return;seen.add(p.key);rows.push(p)});
 const ok=rows.filter(r=>r.ok).length;
 $('gimpmsg').textContent=`${games.length} Partien in der Datei · ${ok} vollständig. Wähle eine aus:`;
 $('gpick').innerHTML=rows.map((p,i)=>`<div class="gpk-row ${p.ok?'':'bad'}" data-i="${i}"><div class="gpk-t"><b>${esc(p.white)} – ${esc(p.black)}</b><span>${esc(p.date)} · ${esc(p.result)} · ${p.ok?p.n+' Halbzüge':esc(p.why)}</span></div></div>`).join('');
 $('gpick').classList.remove('hide');
 $('gpick').querySelectorAll('.gpk-row').forEach(el=>el.onclick=()=>{const p=rows[+el.dataset.i];if(p.ok)openParsed(p.txt,null)});
}
function previewGame(gtx){
 const H={};(gtx.match(/\[(\w+)\s+"([^"]*)"\]/g)||[]).forEach(h=>{const m=h.match(/\[(\w+)\s+"([^"]*)"\]/);H[m[1]]=m[2]});
 let body=cleanPgn(gtx.replace(/\[[^\]]*\]/g,' ')).replace(/\d+\.(\.\.)?/g,' ');
 const toks=body.split(/\s+/).filter(x=>x&&!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
 const g=new Chess();if(H.FEN&&!g.load(H.FEN))return{ok:false,why:'ungültige Startstellung',white:H.White||'?',black:H.Black||'?',date:H.Date||'',result:H.Result||'',key:gtx};
 let n=0;for(const tk of toks){if(!g.move(tk,{sloppy:true}))return{ok:false,why:n?'unvollständig':'beginnt mitten in der Partie',white:H.White||'?',black:H.Black||'?',date:H.Date||'',result:H.Result||'',key:gtx};n++}
 return{ok:n>=4,why:n?'zu kurz':'keine Züge',n,txt:gtx,white:H.White||'Weiß',black:H.Black||'Schwarz',date:(H.Date||'').replace(/\?/g,''),result:H.Result||'',key:(H.White||'')+(H.Black||'')+g.history().join(' ')};
}
function gInit(){
 $('gimport').onclick=()=>importText($('gpgn').value);
 $('gfile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5e6){$('gerr').textContent='Die Datei ist zu groß (max. 5 MB).';return}
  const rd=new FileReader();rd.onload=()=>{$('gpgn').value=String(rd.result);importText(String(rd.result))};rd.readAsText(f);e.target.value=''};
 $('gtabs').querySelectorAll('button').forEach(b=>b.onclick=()=>gTab(b.dataset.t));
 $('gexpcur').onclick=async()=>{if(!GV.loaded){$('gexpmsg').textContent='Es ist keine Partie geöffnet.';return}const p=curPgn();$('gexptx').value=p;
  try{await navigator.clipboard.writeText(p);$('gexpmsg').textContent='Kopiert ✓'}catch(err){$('gexptx').classList.remove('hide');$('gexptx').focus();$('gexptx').select();$('gexpmsg').textContent='Markiert – jetzt kopieren.'}};
 $('gcolor').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(GV.busy)return;GV.my=b.dataset.c;GV.myKnown=true;ls.set('ot-my',GV.my);const H=GV.headers,nm=GV.my=='w'?H.White:H.Black;if(nm)ls.set('ot-myname',nm);GV.cm={};ls.set('ot-cm2-'+GV.id,'{}');if(GV.an.length)classify();if(window.__SERVER)srvSave({my_color:GV.my,summary:GV.cls.length?srvSummary():undefined});gRender()});
 $('gstart').onclick=()=>{if(GV.busy)return;if(GV.cls.length){openZen();return}GV.intent='analysis';analyse()};
 $('gpuzzle').onclick=()=>{if(GV.busy)return;if(GV.cls.length){openPuzzle();return}GV.intent='puzzle';analyse()};
 $('gstop').onclick=()=>{anStop=true};
 $('greanalyse').onclick=()=>{GV.cm={};ls.set('ot-cm2-'+GV.id,'{}');analyse(true)};
 $('zx').onclick=closeZen;
 $('zgo').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done'){closeZen();return}if(P.state=='try')P.res[P.k]=P.res[P.k]||'fail',savePRes();pNext();return}zAdvance()};
 $('zfirst').onclick=()=>{if(ZV){zVarExit();return}if(Z.mode=='puzzle'){if(!P.busy)startP(0);return}goPos(0)};$('zlast').onclick=()=>{if(ZV){zVarExit();return}if(Z.mode=='puzzle'){if(!P.busy&&P.list)startP(P.list.length-1);return}goPos(GV.san.length)};
$('zprev').onclick=()=>{if(ZV){ZV.g.undo();ZV.ev=null;ZV.sel=null;if(!ZV.g.history().length){zVarExit();return}zVarEval();renderZen();return}if(Z.mode=='puzzle'){if(P.n>0&&!P.busy)startP(P.n-1);return}goPos(Z.i-1)};$('znext').onclick=()=>{if(Z.mode=='puzzle'){if(P.n<P.list.length-1&&!P.busy)startP(P.n+1);return}goPos(Z.i+1)};
 $('zshow').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done')openPuzzle(false);else pHint();return}zBetter()};$('zbetter').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done')openPuzzle(true);else{GV.i=P.k;sheet($('zsheet').classList.contains('hide')?'zsheet':null);renderPuzzle()}return}GV.i=Z.st=='view'?Z.i:Z.k;sheet($('zsheet').classList.contains('hide')?'zsheet':null);renderZen()};
 $('zsolvet').onclick=()=>{Z.solve=!Z.solve;ls.set('ot-zsolve',Z.solve?'1':'0');$('zmenu').classList.add('hide');if(Z.mode!='analysis')return;if(!Z.solve&&Z.k!==null&&Z.st!='view')goMove(Z.k);else if(Z.solve&&!zOverview()&&Z.st=='view'&&isErr(Z.k))zBetter();else renderZen()};
Z.solve=ls.get('ot-zsolve','0')=='1';
function tapZone(el,prev,next){el.addEventListener('click',e=>{if(e.target.closest('button,a,summary,input,select,textarea,label,details,.confirm'))return;if(getSelection&&String(getSelection()).length)return;const r=el.getBoundingClientRect(),b=$(e.clientX-r.left<r.width/2?prev:next);if(b&&!b.disabled&&!b.closest('.hide'))b.click()})}
tapZone($('ocard'),'bp','bn');tapZone(document.querySelector('#zen .zcard'),'zprev','znext');
$('zchatb').onclick=()=>{GV.i=Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k);sheet($('zsheet').classList.contains('hide')?'zsheet':null);if(Z.mode=='puzzle')renderPuzzle()};
 $('zjourney').onclick=()=>{$('zmenu').classList.add('hide');hjSettings()}
 if(!window.__NC){
  const b=document.createElement('button')
  b.type='button'
  b.id='zmore'
  b.className='zbtn hide'
  b.setAttribute('aria-label',trRaw('Einstellungen'))
  b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="4" stroke-linecap="round"/></svg>'
  b.onclick=()=>$('zmenub').click()
  document.querySelector('.otop').appendChild(b)
 }
 $('zmenub').onclick=e=>{e.stopPropagation();if(window.__NC){hjSettings();return}const gm=!$('gmain').classList.contains('hide');['zsolvet','zflip','zlog'].forEach(id=>$(id).classList.toggle('hide',!gm));$('zexpo').classList.toggle('hide',gm||view=='spiel'||view=='gegner');$('zmenu').classList.toggle('hide')};
 document.addEventListener('click',e=>{if(!e.target.closest('#zmenu')&&!e.target.closest('#zmenub,#zmore'))$('zmenu').classList.add('hide')});
 $('zsync').onclick=()=>gTab('sync');if(typeof api!='function')$('zsync').classList.add('hide');$('zexp').onclick=()=>gTab('exp');$('impx').onclick=()=>gTab('list');$('impw').onclick=e=>{if(e.target.id=='impw')gTab('list')};
 $('zflip').onclick=()=>{Z.flip=!Z.flip;Z.prev=null;$('zmenu').classList.add('hide');renderZen()};
 $('zlog').onclick=()=>sheet('zlogsheet');
 document.querySelectorAll('.zclose').forEach(b=>b.onclick=()=>sheet(null));
 $('glogcopy').onclick=async()=>{const txt=LOG.map(e=>`${e.t}\t${e.kind}\t${e.text}`).join('\n');try{await navigator.clipboard.writeText(txt);$('glogcopy').textContent='Kopiert ✓'}catch(e){$('glogcopy').textContent='Kopieren nicht möglich'}setTimeout(()=>$('glogcopy').textContent='Protokoll kopieren',2000)};
 $('gsend').onclick=()=>{if(chatAbort){chatAbort.abort();return}const q=$('gq').value;$('gq').value='';zAsk(q)};
 $('gq').addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();$('gsend').click()}});
 document.querySelectorAll('#gquick button').forEach(b=>b.onclick=()=>zAsk(b.textContent));
 document.addEventListener('keydown',e=>{if(!Z.open||e.target.tagName=='TEXTAREA')return;if(e.key=='Escape'){if(!$('zsheet').classList.contains('hide')||!$('zlogsheet').classList.contains('hide'))sheet(null);else closeZen()}if(Z.mode=='puzzle')return;if(Z.st=='view'&&e.key=='ArrowRight')goPos(Z.i+1);if(Z.st=='view'&&e.key=='ArrowLeft')goPos(Z.i-1)});
 const last=ls.get('ot-lastpgn','');if(last&&!loadGame(last)){GV.showImport=false}
}

/* ===== Server-Modus: Meine Partien (Liste, Import, Speichern) ===== */
const L={offset:0,total:0,source:'',busy:false,rows:[],show:3};
async function api(path,opt){
 const r=await fetch(String(path).replace(/^\//,''),Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}));
 if(r.status==401){window.top.location.reload();throw new Error('nicht angemeldet')}
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.detail||j.message||('Fehler '+r.status));
 return j;
}
const SRC={lichess:'Lichess',chesscom:'Chess.com',pgn:'PGN',trainer:'Trainer'};
function rowHTML(g){
 const me=g.my_color,opp=me=='w'?[g.black,g.black_elo]:me=='b'?[g.white,g.white_elo]:null;
 const title=opp?stT(['Gegen {n}','Against {n}']).replace('{n}',(opp[0]||'?')+(opp[1]?' ('+opp[1]+')':'')):`${g.white||stT(['Weiß','White'])} – ${g.black||stT(['Schwarz','Black'])}`;
 let res=g.result||'';if(me&&res){res=res=='1/2-1/2'?stT(['Remis','Draw']):res=='*'?stT(['offen','open']):((res=='1-0')==(me=='w')?stT(['Sieg','Win']):stT(['Niederlage','Loss']))}
 const d=g.played_at?new Date(g.played_at*1000).toLocaleDateString(LANG||'de',{day:'numeric',month:'short',year:'numeric'}):'';
 const meta=[d,SRC[g.source]||g.source,me=='w'?stT(['Weiß','White']):me=='b'?stT(['Schwarz','Black']):'',g.time_control||''].filter(Boolean).join(' · ');
 const s=g.summary;let badge=`<span class="gl-na">${esc(stT(['noch nicht analysiert','not analysed yet']))}</span>`;
 if(s){const parts=[['mmate','#'],['blun','??'],['mist','?'],['inacc','?!']].filter(([k])=>s[k]).map(([k,sym])=>`<span class="gl-b" data-ui="background" style="--ui-background:${CL[k][1]}">${s[k]} ${sym}</span>`);
  badge=parts.length?parts.join(''):`<span class="gl-ok">${esc(stT(['fehlerfrei','no mistakes']))}</span>`}
 const sel=GV.loaded&&GV.srvId==g.id;
 return `<div class="trow glrow${sel?' sel':''}" data-id="${g.id}"><div class="tgh"><b>${icon('knight')}<span>${esc(title)}</span></b><small>${esc(meta)}</small><small class="gl-bs">${badge}</small></div>
  ${res?`<span class="gl-res">${esc(res)}</span>`:''}<div class="tgb"><button type="button" class="btn tl sm" data-an="${g.id}">${esc(stT(['Analysieren','Analyse']))}</button><button type="button" class="btn tl sm glopt" aria-label="${esc(stT(['Optionen','Options']))}" data-del="${g.id}">⋯</button></div></div>`;
}
async function loadList(reset){
 if(L.busy&&!reset)return;
 const request=L.request={};L.busy=true;
 const offset=reset?0:L.offset;
 $('glmsg').textContent=reset?'Lade Partien …':'';
 try{const j=await api(`api/games?offset=${offset}&limit=20&source=${L.source}`);
  if(request!==L.request)return
  L.total=j.total;L.rows=reset?j.games:L.rows.concat(j.games);L.offset=offset+j.games.length
  if(reset)L.show=3
  $('glmsg').textContent=L.total?'':L.source?stT(['Für diese Quelle gibt es noch keine Partien.','There are no games from this source yet.']):''}
 catch(e){if(request!==L.request)return;$('glmsg').textContent=stT(['Liste nicht verfügbar: {e}. Eine PGN kannst du trotzdem analysieren.','List not available: {e}. You can still analyse a PGN.']).replace('{e}',e.message)}
 L.busy=false;renderList();pvEmpty();try{tvGamesRow()}catch(e){stErr(e)}
}
/* Leere Liste: Hinweis in der Liste, Filter ohne Treffer setzt man mit „Alle anzeigen“ zurück */
function pvEmpty(){
 const e=$('glempty');if(!e)return
 const none=!L.total&&!L.busy
 {const ld=$('pvlead');if(ld)ld.classList.toggle('hide',!none)}
 e.classList.toggle('hide',!none)
 if(!none)return
 e.innerHTML=L.source?`<button type="button" class="btn" id="glall">${esc(stT(['Alle anzeigen','Show all']))}</button>`:`${icon('book')}<b>${esc(stT(['Noch keine Partien','No games yet']))}</b><p class="hint">${esc(stT(['Deine gespeicherten Partien erscheinen hier. Wähle eine für die Analyse aus.','Your saved games appear here. Choose one to analyse.']))}</p>`
 const a=$('glall');if(a)a.onclick=()=>$('glfilter').querySelector('[data-s=""]').click()
}
function renderList(){
 $('glfilter').classList.toggle('hide',!L.total&&!L.source)
 $('glcount').textContent=L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):'';$('gempty').classList.toggle('hide',GV.loaded);
 let vis=L.rows.slice(0,L.show);const cur=GV.loaded&&(L.rows.find(g=>g.id==GV.srvId)||(L.current?.id==GV.srvId&&L.current));
 if(cur&&(!L.source||cur.source===L.source)&&!vis.includes(cur))vis=[cur,...vis];
 $('glrows').innerHTML=vis.map(rowHTML).join('');
 $('glmore').classList.toggle('hide',L.show>=L.rows.length&&L.offset>=L.total);
 $('glrows').querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>pvAnalyse(+b.dataset.an));
 $('glrows').querySelectorAll('.glopt').forEach(b=>b.onclick=e=>{e.stopPropagation();const row=b.closest('.glrow');
  const old=document.querySelector('.gl-menu');if(old){const same=old.parentNode==row;old.remove();if(same)return}
  if(row.querySelector('.gl-conf'))return;const id=+b.dataset.del,g=L.rows.find(x=>x.id==id)||(L.current?.id==id&&L.current)||{};
  const mn=document.createElement('div');mn.className='gl-menu';
  const om=g.my_color=='w'?[g.black]:g.my_color=='b'?[g.white]:[];
  mn.innerHTML=(g.summary?'<button data-a="re">Neu analysieren</button>':'')+(g.my_color?`<button data-a="col">Ich hatte ${g.my_color=='w'?'Schwarz':'Weiß'}</button>`:'')+(om[0]&&(g.source=='lichess'||g.source=='chesscom')?`<button data-a="prep">${esc(stT(['Gegner vorbereiten','Prepare for opponent']))}</button>`:'')+'<button data-a="del" class="dang">Löschen</button>';
  row.appendChild(mn);mn.onclick=async ev=>{ev.stopPropagation();const a=ev.target.dataset.a;if(!a)return;mn.remove();
   if(a=='prep'){prepFromList(g.source,om[0]);return}
   if(a=='re'||a=='col'){if(a=='re'){await pvAnalyse(id)}else if(GV.srvId!=id||!GV.loaded)await openSrvGame(id);if(GV.srvId!=id)return;
    if(a=='re')$('greanalyse').click();else{const c=GV.my=='w'?'b':'w';const btn=$('gcolor').querySelector(`[data-c="${c}"]`);if(btn)btn.click();g.my_color=c;renderList()}return}
   delAsk()};
  setTimeout(()=>document.addEventListener('click',function cl(){mn.remove();document.removeEventListener('click',cl)}),0);
  function delAsk(){const c=document.createElement('div');c.className='gl-conf';
  c.innerHTML='<span>Partie löschen?</span><button class="btn">Ja</button><button class="btn">Nein</button>';row.appendChild(c);
  const [y,n]=c.querySelectorAll('button');n.onclick=ev=>{ev.stopPropagation();c.remove()};
  y.onclick=async ev=>{ev.stopPropagation();try{await api('api/games/'+b.dataset.del,{method:'DELETE'});log('Partie','gelöscht');if(GV.srvId==+b.dataset.del)GV.srvId=null;if(ls.get('ot-lastsrv','')==b.dataset.del)ls.set('ot-lastsrv','');loadList(true)}catch(err){c.querySelector('span').textContent=err.message}}}});
}
async function openSrvGame(id){
 if(GV.busy)return;
 try{
  $('glmsg').textContent='Öffne Partie …';
  const g=await api('api/games/'+id);
  const err=loadGame(g.pgn);if(err){$('glmsg').textContent=err;return}
  L.current=g;GV.srvId=id;GV.showImport=false;
  if(g.my_color){GV.my=g.my_color;GV.myKnown=true}
  if(g.analysis&&g.analysis.an&&g.analysis.an.length==GV.fens.length){GV.an=g.analysis.an;GV.engineName=g.analysis.eng||''}
  if(GV.an.length)classify(); // immer mit der richtigen Farbe neu einordnen
  ls.set('ot-lastsrv',String(id));
  if(g.comments)GV.cm=g.comments;
  if(g.puzzles){P.res=g.puzzles;ls.set('ot-pz-'+GV.id,JSON.stringify(P.res))}
  if(GV.cls.length){const sm=srvSummary();if(JSON.stringify(sm)!=JSON.stringify(g.summary||null))srvSave({summary:sm})} // ältere, falsch eingeordnete Zusammenfassungen berichtigen
  $('glmsg').textContent='';gRender();renderList();window.scrollTo({top:0,behavior:'smooth'});
  log('Partie',`aus der Liste geöffnet (#${id})`);
 }catch(e){if(+ls.get('ot-lastsrv','0')==id)ls.set('ot-lastsrv','');$('glmsg').textContent='Partie konnte nicht geöffnet werden: '+e.message}
}
const pendingEdits=new Map();
function srvSave(part){
 const id=GV.srvId
 if(!id)return
 const edit=pendingEdits.get(id)||{body:{}}
 pendingEdits.set(id,edit)
 Object.assign(edit.body,part)
 clearTimeout(edit.timer)
 edit.timer=setTimeout(async()=>{
  pendingEdits.delete(id)
  try{
   await api('api/games/'+id,{method:'PUT',body:JSON.stringify(edit.body)})
   // Nach bestätigter Analyse auch bei offenem Tab den nächsten Tagesplan versorgen.
   const game=TV.data?.games?.find(g=>g.id===id)
   if(game&&edit.body.summary){
    game.summary=edit.body.summary
    if(edit.body.my_color)game.my_color=edit.body.my_color
    delete game.bad
    TV.sk=null
   }
  }
  catch(e){log('Speichern','fehlgeschlagen: '+e.message);msg('Speichern auf dem Server fehlgeschlagen – lokal bleibt alles erhalten.','bad')}
 },700)
}
// Gleiche Motive und Übungsdaten wie in der serverseitigen Analyse.
function srvMotifs(s){
 if(!GV.myKnown)return
 const mot={hang:0,mate:0,mated:0,other:0},ex=[]
 let assessed=0
 GV.cls.forEach((c,i)=>{
  if(!c||c.unsure||!myMove(i))return
  const a=GV.an[i],b=GV.an[i+1]
  if(![a,b].every(e=>e&&(e.src==='Regel'||e.depth>=10)))return
  assessed++
  let type
  if(c.k==='mmate')type='mate'
  else if(c.k==='blun'||c.k==='mist'){
   if(isMateFor(b,GV.my==='w'?'b':'w'))type='mated'
   else{
    const target=b.best&&new Chess(GV.fens[i+1]).get(b.best.slice(2,4))
    type=target?.color===GV.my?'hang':'other'
   }
  }else return
  mot[type]++
  if(i>0&&a.best&&a.best===a.pv?.[0]&&a.best!==GV.uci[i]&&ex.length<12)
   ex.push({t:type,ply:i,fen:GV.fens[i-1],pre:GV.uci[i-1],best:a.best,mine:GV.uci[i],loss:Math.round(Math.max(0,c.drop)*50)})
 })
 if(assessed)Object.assign(s,{src:'app',mot})
 if(ex.length)s.ex=ex
}
function srvSummary(){const c=countMine();const s={mmate:c.mmate||0,blun:c.blun||0,mist:c.mist||0,inacc:c.inacc||0};
 {const L=puzzleList(),r=P.res||{};s.pz=L.length;s.ok=L.filter(k=>r[k]=='ok').length;s.retry=L.filter(k=>r[k]=='retry').length;s.fail=L.filter(k=>r[k]=='fail').length}
 if(GV.op&&GV.op.dev!==null&&myMove(GV.op.dev))s.book=GV.fens[GV.op.dev].split(' ')[5];
 try{const ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},acc=[];
  const phase=i=>{if(i<20)return'o';const b=GV.fens[i].split(' ')[0];return(b.match(/[qrbnQRBN]/g)||[]).length<=6?'e':'m'};
  for(let i=0;i<GV.san.length;i++){if(!myMove(i))continue;const p=ph[phase(i)],x=GV.cls[i];p[3]++;
   if(x&&(x.k=='blun'||x.k=='mmate'))p[0]++;else if(x&&x.k=='mist')p[1]++;else if(x&&x.k=='inacc')p[2]++;
   const a=GV.an[i],b=GV.an[i+1];if(a&&b){const d=Math.max(0,pov(a,GV.my)-pov(b,GV.my))*50;acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)))}}
  s.ph=ph;srvMotifs(s);if(acc.length)s.acc=Math.round(acc.reduce((x,y)=>x+y,0)/acc.length)}catch(e){stErr(e)}
 return s}
function srvAfterAnalysis(){
 const keys=keyMoves().filter(k=>isErr(k));const thumb=keys.length?GV.fens[keys[0]]:GV.fens[GV.fens.length-1];
 srvSave({analysis:{an:GV.an,eng:GV.engineName},summary:srvSummary(),thumb:thumb.split(' ')[0]});
 setTimeout(()=>loadList(true),1200);
}
function srvShowSource(source){
 if(!L.source||L.source===source)return
 L.source=''
 $('glfilter').querySelectorAll('button').forEach(b=>b.classList.toggle('on',!b.dataset.s))
}
// Nur noch nicht bestätigte Partien puffern, getrennt nach Nextcloud-Konto.
// Wie gespeicherte Partien bleiben sie bei einem Lernfortschritts-Reset erhalten.
const gameWrites=new Map()
function srvPendingUI(){
 const box=$('glpending'),failed=[...gameWrites.values()].filter(x=>x.error)
 box.classList.toggle('hide',!failed.length)
 box.querySelector('span').textContent=failed.length?T('game.unsaved',{n:failed.length})+' '+failed[0].error:''
}
function srvPendingInit(user){
 if(!user)return
 L.pendingPrefix='ot-pgn-pending:'+encodeURIComponent(user)+':'
 try{
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(L.pendingPrefix))continue
   const data=JSON.parse(localStorage.getItem(key))
   if(data?.pgn&&!gameWrites.has(data.pgn))gameWrites.set(data.pgn,{key,data,error:T('game.noConfirmation')})
  }
 }catch(e){stErr(e)}
 srvPendingUI()
}
function srvStoreGame(data){
 let item=gameWrites.get(data.pgn)
 if(item?.sending)return item.sending
 if(!item){
  item={data,current:GV.fens}
  gameWrites.set(data.pgn,item)
  if(L.pendingPrefix){
   item.key=L.pendingPrefix+(crypto.randomUUID?.()||Date.now()+'-'+Math.random())
   ls.set(item.key,JSON.stringify(data))
  }
 }
 item.sending=(async()=>{
  try{
   const j=await api('api/games',{method:'POST',body:JSON.stringify(item.data)})
   if(!(Number(j.id)>0))throw new Error(T('game.noConfirmation'))
   gameWrites.delete(data.pgn)
   if(item.key)try{localStorage.removeItem(item.key)}catch(e){stErr(e)}
   return j
  }catch(e){
   item.error=e.message||T('game.noConfirmation')
   log('Speichern',item.error)
   if(view==='spiel')msg(T('game.unsaved',{n:gameWrites.size}),'bad')
   return null
  }finally{
   item.sending=null
   srvPendingUI()
  }
 })()
 return item.sending
}
async function srvArchiveTrainer(pgn,color,archive){
 const saved=await srvStoreGame({pgn,source:'trainer',my_color:color})
 if(!saved)return
 archive.saved=saved
 srvShowSource('trainer')
 await loadList(true)
}
async function srvAddCurrent(source,pgn,saved){
 const current=GV.fens
 const j=saved||await srvStoreGame({pgn,source,my_color:GV.myKnown?GV.my:null})
 if(!j)return
 if(current===GV.fens){
  GV.srvId=j.id;ls.set('ot-lastsrv',String(j.id))
  srvShowSource(source)
  // Auch ältere Importe anzeigen, wenn sie außerhalb der ersten Seite liegen.
  try{
   const g=await api('api/games/'+j.id)
   if(current===GV.fens){
    L.current=g
    if(!GV.an.length&&g.analysis?.an?.length===GV.fens.length){GV.an=g.analysis.an;GV.engineName=g.analysis.eng||'';classify();gRender()}
   }
  }catch(e){stErr(e)}
 }
 await loadList(true)
}
async function srvUsage(){try{const j=await api('api/me');$('glogn').textContent=`Claude heute: ${j.claude.used}/${j.claude.limit} Anfragen · ${j.claude.tokens_in} Token rein · ${j.claude.tokens_out} Token raus`}catch(e){stErr(e)}}
async function srvInit(){
 const retry=$('glpending').querySelector('button')
 retry.onclick=async()=>{
  retry.disabled=true
  try{
   for(const {data,error,current} of [...gameWrites.values()]){
    if(!error)continue
    const saved=await srvStoreGame(data)
    if(!saved)continue
    srvShowSource(data.source)
    if(data.source==='pgn'&&current===GV.fens)await srvAddCurrent(data.source,data.pgn,saved)
   }
   await loadList(true)
  }finally{retry.disabled=false}
 }
 $('gld').classList.remove('hide');$('gexpsrv').classList.remove('hide');$('gback').classList.remove('hide')
 /* „Meine Partien“ lebt im Profil: Liste einmal dorthin umziehen, am Analysebrett bleibt nur der Rückweg */
 $('pvlist').appendChild($('gld'));$('glrows').classList.add('tbox')
 if(!$('glempty')){const e=document.createElement('div');e.id='glempty';e.className='gcard glempty hide';$('glrows').after(e)}
 try{const j=await api('api/me');$('gli').value=j.user.lichess||'';$('gcc').value=j.user.chesscom||'';$('gluser').textContent=j.user.name;srvPendingInit(j.user.name);
  L.names={lichess:j.user.lichess||'',chesscom:j.user.chesscom||''};window.__MYNAMES=[j.user.lichess,j.user.chesscom].filter(Boolean)}catch(e){stErr(e)}
 try{const st=await api('/api/state');impMerge(st&&st.imp)}catch(e){stErr(e)}
 if(PV.on)pvRender()
 setTimeout(pvAuto,1500)
 // Zuletzt geöffnete Partie vom Server holen (mit Farbe und Ergebnissen), statt nur die lokale Kopie zu zeigen
 {const last=+ls.get('ot-lastsrv','0');if(last){try{await openSrvGame(last)}catch(e){ls.set('ot-lastsrv','')}}}
 $('glsave').onclick=async()=>{const li=$('gli').value.trim(),cc=$('gcc').value.trim();try{await api('api/settings',{method:'PUT',body:JSON.stringify({lichess:li,chesscom:cc})});L.names={lichess:li,chesscom:cc};window.__MYNAMES=[li,cc].filter(Boolean)
   /* Automatik je Konto: ausdrücklich ein- oder ausschalten. Beim Einschalten einmal sofort abrufen. */
   const x=impGet(),fresh=[]
   for(const [k,box] of [['lichess','gliauto'],['chesscom','gccauto']]){const o=impSrc(x,k),on=!!(L.names[k]&&$(box).checked);if(on&&!o.auto){o.try=0;fresh.push(k)}if(o.auto!==on){o.auto=on;o.set=Date.now()}}
   impPut(x)
   $('glsetmsg').textContent=stT(['Gespeichert','Saved']);pvRender();setTimeout(()=>{gTab('list');$('pvacct').focus();if(fresh.length&&window.__NCIMP)pvFetch(fresh,true)},600)}catch(e){$('glsetmsg').textContent=e.message}};
 $('pvgo').onclick=()=>{if(!pvHasNames()){gTab('acc');return}const r=$('pvgo').dataset.retry;pvFetch(r?r.split(','):null)};
 $('pvacct').addEventListener('click',()=>{const x=impGet();$('gliauto').checked=!!impSrc(x,'lichess').auto;$('gccauto').checked=!!impSrc(x,'chesscom').auto})
 $('gback').onclick=pvReturn;
 $('glmore').onclick=()=>{if(L.show<L.rows.length){L.show+=10;renderList()}else{L.show+=10;loadList(false)}};
 $('glfilter').querySelectorAll('button').forEach(b=>b.onclick=()=>{L.source=b.dataset.s;$('glfilter').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));loadList(true)});
 loadList(true);
}

/* ---- Profil → Meine Partien: Konten, Abruf, Analysieren und Rückweg ---- */
/* Abrufstatus je Anbieter (ot-imp, geräteübergreifend als state „imp“):
   {lichess:{name,auto,set,try,ok,n,err}, chesscom:{…}}. try = letzter Versuch, ok = letzter Erfolg (auch ohne neue Partie).
   Automatik nur nach Aktivierung, nur im Browser (window.__NCIMP), frühestens 12 Stunden nach dem letzten Versuch. */
const IMP_SRC=['lichess','chesscom'],IMP_GAP=12*3600e3,IMP_LOCK=120e3;
function impGet(){try{return JSON.parse(ls.get('ot-imp','{}'))||{}}catch(e){return{}}}
function impPut(x){ls.set('ot-imp',JSON.stringify(x));if(window.__SERVER&&typeof api=='function')api('/api/state',{method:'PUT',body:JSON.stringify({k:'imp',v:x})}).catch(()=>{})}
/* Kontoname geändert: alter Status gilt nicht für den neuen Namen */
function impSrc(x,src){const name=(L.names||{})[src]||'';let o=x[src];if(!o||o.name!==name)o=x[src]={name,auto:!!(o&&o.name===name&&o.auto)};return o}
function impMerge(server){
 const x=impGet();let ch=false
 for(const k of IMP_SRC){const a=x[k],b=server&&server[k];if(!b)continue
  const t=o=>Math.max(o.set||0,o.try||0);if(!a||t(b)>t(a)){x[k]=b;ch=true}}
 if(ch)ls.set('ot-imp',JSON.stringify(x))
 return x
}
function impDue(now){
 now=now||Date.now();const x=impGet()
 return IMP_SRC.filter(k=>{const n=(L.names||{})[k];const o=x[k];return n&&o&&o.name===n&&o.auto&&now-(o.try||0)>=IMP_GAP})
}
function impAutoOn(){const x=impGet();return IMP_SRC.some(k=>(L.names||{})[k]&&x[k]&&x[k].name===(L.names||{})[k]&&x[k].auto)}
/* Zeitpunkt als „heute um 09:14“, „gestern um 19:42“ oder „am 3. Dez. um 08:00“ */
function impWhen(ts){
 const d=new Date(ts),t=d.toLocaleTimeString(LANG||'de',{hour:'2-digit',minute:'2-digit'}),day=x=>new Date(x).toDateString()
 const y=new Date();y.setDate(y.getDate()-1)
 const w=day(ts)===day(Date.now())?stT(['heute um {t}','today at {t}']):day(ts)===day(y)?stT(['gestern um {t}','yesterday at {t}']):stT(['am {d} um {t}','on {d} at {t}']).replace('{d}',d.toLocaleDateString(LANG||'de',{day:'numeric',month:'short'}))
 return w.replace('{t}',t)
}
const impCap=s=>s.charAt(0).toUpperCase()+s.slice(1)
function pvHasNames(){return!!(L.names&&(L.names.lichess||L.names.chesscom))}
function impLast(){const x=impGet();return IMP_SRC.map(k=>(L.names||{})[k]&&x[k]&&x[k].name===L.names[k]?x[k]:null).filter(Boolean)}
function srvPvSub(){
 const n=L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):'',ok=Math.max(0,...impLast().map(o=>o.ok||0))
 return[n,ok?stT(['{w} geholt','fetched {w}']).replace('{w}',impWhen(ok)):''].filter(Boolean).join(' · ')
}
/* Status je Anbieter: gemeinsam, wenn alle gleich ausgingen, sonst getrennt */
function pvStatus(){
 const el=$('pvstat'),x=impGet(),N=L.names||{},rows=IMP_SRC.filter(k=>N[k]&&x[k]&&x[k].name===N[k]&&(x[k].try||x[k].ok)).map(k=>[k,x[k]])
 if(L.importing){el.classList.remove('err');el.innerHTML=`<b>${icon('download')}<span>${esc(stT(['Partien werden geholt …','Fetching games …']))} ${esc(L.importing.map(k=>SRC[k]).join(', '))}</span></b><small>${esc(stT(['Deine gespeicherten Partien bleiben nutzbar.','Your saved games stay usable.']))}</small>`;return}
 if(!rows.length){el.innerHTML='';return}
 const bad=rows.filter(([,o])=>o.err),good=rows.filter(([,o])=>!o.err&&o.ok)
 const news=good.reduce((n,[,o])=>n+(o.n||0),0),latest=Math.max(0,...good.map(([,o])=>o.ok))
 const detail=good.filter(([,o])=>o.n).map(([k,o])=>`${o.n} ${SRC[k]}`).join(', ')
 let title,sub
 if(bad.length){
  title=bad.length===rows.length?stT(['Abruf fehlgeschlagen. Deine gespeicherten Partien bleiben verfügbar.','Fetch failed. Your saved games stay available.']):bad.map(([k])=>stT(['{s} nicht erreichbar','{s} not reachable']).replace('{s}',SRC[k])).join(' · ')
  sub=good.length?good.map(([k,o])=>`${SRC[k]} · ${o.n?stT(['{n} neu {w}','{n} new {w}']).replace('{n}',o.n):stT(['geprüft {w}','checked {w}'])}`.replace('{w}',impWhen(o.ok))).join(' · '):bad.map(([k,o])=>`${SRC[k]}: ${o.err}`).join(' · ')
 }else{
  title=impCap((news?stT(['{w} geholt','fetched {w}']):stT(['{w} geprüft','checked {w}'])).replace('{w}',impWhen(latest)))
  sub=news?(news==1?stT(['1 neue Partie','1 new game']):stT(['{n} neue Partien','{n} new games']).replace('{n}',news))+(good.filter(([,o])=>o.n).length>1?' · '+detail:''):stT(['Keine neuen Partien','No new games'])
 }
 el.classList.toggle('err',!!bad.length)
 el.innerHTML=`<b>${icon(bad.length?'warn':'check')}<span>${esc(title)}</span></b><small>${esc(sub)}</small>`
}
function srvPvRender(){
 const N=L.names||{},rows=[['lichess','Lichess'],['chesscom','Chess.com']].filter(([k])=>N[k]),x=impGet()
 const failed=IMP_SRC.filter(k=>N[k]&&x[k]&&x[k].name===N[k]&&x[k].err)
 $('pvnames').innerHTML=rows.length?rows.map(([k,n])=>`<span>${n} · ${esc(N[k])}</span>`).join(''):`<p class="hint">${esc(stT(['Verbinde dein Spielkonto oder öffne eine PGN-Datei ohne Konto.','Connect your game account or open a PGN file without an account.']))}</p>`
 $('pvauto').textContent=rows.length&&impAutoOn()?stT(['Automatischer Abruf aktiv','Automatic fetch on']):''
 const go=$('pvgo');go.classList.remove('hide');$('pvacct').classList.toggle('hide',!rows.length)
 go.disabled=!!L.importing
 go.textContent=L.importing?stT(['Partien werden geholt …','Fetching games …']):rows.length?(failed.length?stT(['Erneut versuchen','Try again']):stT(['Partien holen','Fetch games'])):stT(['Konto hinzufügen','Add account'])
 go.dataset.retry=failed.join(',')
 pvStatus()
}
/* Ein Abruf für die gewählten Anbieter. Parallele Tabs verhindert eine kurze Sperre in ot-implock. */
async function pvFetch(sources,auto){
 if(L.importing)return
 const N=L.names||{};sources=(sources||IMP_SRC).filter(k=>N[k]);if(!sources.length)return
 if(auto&&(!navigator.onLine||document.visibilityState!=='visible'))return
 const lock=+ls.get('ot-implock','0');if(lock&&Date.now()-lock<IMP_LOCK)return
 ls.set('ot-implock',String(Date.now()))
 const names=Object.fromEntries(sources.map(k=>[k,N[k]])),t0=Date.now()
 L.importing=sources;srvPvRender()
 let j=null,fail=''
 try{j=await api('api/import',{method:'POST',body:JSON.stringify({sources})})}catch(e){fail=e.message||String(e)}
 const x=impGet()
 for(const k of sources){
  if((L.names||{})[k]!==names[k])continue // Konto wurde inzwischen geändert: Antwort verwerfen
  const o=impSrc(x,k);o.try=t0
  const err=fail||(j&&j.errors&&j.errors[k])
  if(err)o.err=String(err)
  else{o.err='';o.ok=Date.now();o.n=+((j&&j.new&&j.new[k])||0)}
 }
 impPut(x)
 ls.set('ot-implock','')
 L.importing=false
 log('Import',sources.map(k=>SRC[k]+': '+(!x[k]?'verworfen':x[k].err||(x[k].n+' neu'))).join(' · '))
 await loadList(true)
 srvPvRender()
}
/* Beim Öffnen: fällige Konten still im Hintergrund holen. Kein Dialog, keine Navigation, Brett bleibt frei. */
function pvAuto(){
 if(!window.__NCIMP)return
 const due=impDue();if(!due.length)return
 if(document.visibilityState!=='visible'){document.addEventListener('visibilitychange',function v(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',v);pvAuto()}});return}
 pvFetch(due,true)
}
async function pvAnalyse(id){
 PV.sel=id;PV.y=window.scrollY
 setView('game')
 await openSrvGame(id)
 window.scrollTo(0,0)
}
/* Zurück aus der Analyse: Profil-Unterseite, gleiche Liste, Fokus auf der gewählten Zeile */
function pvReturn(){
 goPartien()
 const id=PV.sel,y=PV.y
 setTimeout(()=>{window.scrollTo(0,y||0);const b=id&&document.querySelector('#glrows [data-an="'+id+'"]');if(b)b.focus({preventScroll:true})},0)
}
function prepFromList(site,name){guard(async()=>{ls.set('ot-usub','gegner');await loadBots();
 const b=SP.bots.find(x=>x.site==site&&x.name.toLowerCase()==name.toLowerCase());
 if(b&&b.status=='ready'){ls.set('ot-gegner','b'+b.id);setView('gegner');return}
 setView('gegner');openPicker('gegner');pkPage(true);
 if(b&&(b.status=='queued'||b.status=='running'))$('bmsg').textContent=`${name} wird gerade gebaut – danach kannst du dich vorbereiten.`;
 setTimeout(()=>{if(!(b&&(b.status=='queued'||b.status=='running'))){SP.site=site;$('bsite').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.s==site));$('bname').value=name;
   $('bmsg').textContent=`Tippe auf „Bot erstellen“: Der Trainer lädt die Partien von ${name} (${site=='chesscom'?'Chess.com':'Lichess'}), analysiert sie und baut daraus deinen Gegner zum Vorbereiten.`;$('bgo').focus()}
  $('addopp').scrollIntoView({behavior:'smooth',block:'center'})},250)})}

/* ---------- Bedienelemente ---------- */
const gnav=f=>{if(mode!='game')return false;if(GV.sub!='review'||!GV.loaded)return true;GV.i=Math.max(0,Math.min(GV.san.length,f(GV.i)));gRender();draw();return true};
$('bp').onclick=()=>navGo(-1);$('bn').onclick=()=>navGo(1);$('bf').onclick=()=>navGo('f');$('bl').onclick=()=>navGo('l');
$('flip').onclick=()=>{flip=!flip;draw()};
$('hint').onclick=()=>{if(!myDrill())return;openingHints++;if(olActive())OTRAIN.hinted.add(ply);const m=line.uci[ply];hintSq=hintSq==m.slice(0,2)?m.slice(2,4):m.slice(0,2);msg('Tipp: Das blau markierte Feld.');draw()};
$('restart').onclick=()=>setMode('drill',true);
$('rnd').onclick=()=>{const r=REP[Math.floor(Math.random()*REP.length)];$('rep').value=REP.indexOf(r);W=r.w;line=r.line;side=r.side;info();setMode('drill',true)};
$('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m==mode)return;guard(()=>setMode(m,true))});
$('col').querySelectorAll('button').forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(c==side)return;guard(()=>{side=c;setMode(mode,true)})});
const curRep=()=>view=='man'?'custom':String(Math.max(0,REP.findIndex(r=>r.line===line)));
$('rep').onchange=()=>{const v=$('rep').value;$('rep').value=curRep();guard(()=>{OTRAIN=null;$('rep').value=v;if(v=='custom'){setView('man');pickOpen(true);return}ls.set('ot-rep',v);if(view!='auto'){setView('auto');return}const r=REP[+v];W=r.w;line=r.line;side=r.side;info();setMode(mode,true)})};
$('pickedit').onclick=()=>pickOpen(true);
/* ================= Heldenreise ================= */
const HJ_IMG=(window.__NC&&window.__NC.img)||'img/hero/';
const HJ={s:null,me:null,open:null,board:null,read:null,det:null,mgIntro:null};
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
  goal:'Tagesziel',goalx:'heute {n} von {g} Übungen',streak:'🔥 {n} Tag',streaks:'🔥 {n} Tage',goaldone:'Tagesziel geschafft!',streakmsg:'Serie: {n} Tage',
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
  goal:'Daily goal',goalx:'today {n} of {g} exercises',streak:'🔥 {n} day',streaks:'🔥 {n} days',goaldone:'Daily goal reached!',streakmsg:'Streak: {n} days',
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
function hjSave(){try{stgCalc()}catch(e){}try{HJ.s.ch=HCH.filter(hjChDone).length;HJ.s.st=Object.values(HJ.s.stars).reduce((a,b)=>a+b,0);const a=hjActive();HJ.s.cur=a?a.k:'';HJ.s.last=Date.now()}catch(e){stErr(e)}ls.set('ot-hero',JSON.stringify(HJ.s));
 if(window.__SERVER&&typeof api=='function'){
  clearTimeout(hjSaveT)
  const pending=setTimeout(async()=>{
   try{await api('/api/hero',{method:'PUT',body:JSON.stringify(HJ.s)})}
   catch(e){stErr(e)}
   finally{if(hjSaveT===pending)hjSaveT=0}
  },700)
  hjSaveT=pending
 }
}
async function hjSync(){
 if(!window.__SERVER||typeof api!='function')return;
 try{const j=await api('/api/hero');HJ.me=j.me||null;if(HJ.me&&HJ.me.name)ls.set('ot-hjname',HJ.me.name);const h=j.hero;
  // Bei gleichem Spielstand dürfen spätere Analysefenster keine Wappen zurückstufen.
  if(h&&typeof h==='object'&&(h.rst||0)===(HJ.s.rst||0)){
   if(h.trainDays||HJ.s.trainDays){
    const days=trainingCounts(trainingDay(Date.now()),h.trainDays,HJ.s.trainDays)
    h.trainDays=HJ.s.trainDays=days
    ls.set('ot-hero',JSON.stringify(HJ.s))
   }
   const levels={...HJ.s.learningCrests}
   for(const [key,n] of Object.entries(h.learningCrests||{})){
    if(Number.isInteger(n)&&n>=1&&n<=3)levels[key]=Math.max(n,levels[key]||0)
   }
   if(Object.keys(levels).length){
    h.learningCrests=HJ.s.learningCrests=levels
    ls.set('ot-hero',JSON.stringify(HJ.s))
   }
  }
  const sx=s=>(s.ngp||0)*1e9+(s.xp||0)+(s.eloN||0);
  if(h&&typeof h=='object'&&((h.rst||0)>(HJ.s.rst||0)||sx(h)>sx(HJ.s))){HJ.s=hjNorm(h);hjFix();ls.set('ot-hero',JSON.stringify(HJ.s));try{stgInit();stgCalc();stgApply()}catch(e){stErr(e)}}
  else if(h&&typeof h==='object'&&!hjSaveT&&['prof','pub'].some(k=>typeof h[k]==='boolean'&&h[k]!==HJ.s[k])){
   for(const k of ['prof','pub'])if(typeof h[k]==='boolean')HJ.s[k]=h[k]
   ls.set('ot-hero',JSON.stringify(HJ.s))
  }
  if(sx(HJ.s)>(h?sx(h):-1)&&(HJ.s.rst||0)>=((h&&h.rst)||0))hjSave()}catch(e){stErr(e)}
}
const hjName=()=>(HJ.me&&HJ.me.name)||(window.__NC&&window.__NC.name)||ls.get('ot-hjname','')||HJT('hero');
const hjNm=t=>String(t).replace(/\{n\}/g,esc(hjName()));
const hjLvl=()=>1+Math.floor((HJ.s.xp||0)/HJ_LVL);
const hjMentor=id=>COACHES.find(c=>c.id==id)||COACHES[0];
const hjToday=(o)=>{const d=new Date(Date.now()-(o||0)*HJ_DAY);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- Die Geschichte ---------- */
const HCH=[
 {"id":"dorf","act":"Akt I","act_en":"Act I","t":"Aufbruch","t_en":"Departure","ico":"🏡","boss":"lotte","g":[ART.amber74,ART.amber43],"steps":[
  {"k":"dorf1","t":"Die gewohnte Welt","t_en":"The ordinary world","m":"gustav","story":["In Bauernhain gehen die Uhren langsamer. Abends, wenn die Laternen angehen, klappern im Wirtshaus „Zum Schwarzen Springer“ die Figuren auf den Holztischen. Man spielt hier, wie man Suppe isst: schnell, laut und ohne viel nachzudenken.","Auch {n} sitzt fast jeden Abend hier. Und fast jeden Abend wartet Lotte am Fenstertisch – das schnellste Mädchen im Dorf, berühmt dafür, ihre Dame schon im dritten Zug auf Reisen zu schicken.","In der Ecke, wo das Licht nicht hinreicht, sitzt der blinde Gustav. Er spielt nie mehr. Er hört nur zu. Manche sagen, früher sei er der Beste weit und breit gewesen. Gefragt hat ihn nie jemand.","„Na, {n}? Eine Runde?“ Lotte stellt die Figuren auf, noch bevor du geantwortet hast. „Ich bin heute unschlagbar!“"],"story_en":["In Pawnhollow the clocks tick slower. In the evening, when the lanterns are lit, pieces clatter on the wooden tables of the “Black Knight” inn. People here play the way they eat soup: fast, loud and without much thought.","{n} sits here almost every evening. And almost every evening Lotte is waiting at the window table – the fastest girl in the village, famous for sending her queen on a trip by move three.","In the corner where the light does not reach sits blind Gustav. He never plays any more. He only listens. Some say he was once the best for miles around. Nobody ever asked him.","“Well, {n}? One game?” Lotte sets up the pieces before you have even answered. “I’m unbeatable today!”"],"task":{"type":"duel","bot":"lotte","need":"play","tc":"off","say":"Spiel einfach drauflos. Ich hör zu – das Ergebnis ist heute egal.","say_en":"Just play. I’m listening – the result doesn’t matter today."},"out":"Die Figuren fallen um, die Partie ist vorbei. Lotte zählt schon die nächste. Aber in der dunklen Ecke hat jemand den Kopf gehoben – als hätte er einen Zug gehört, den er lange nicht mehr gehört hat.","out_en":"The pieces topple, the game is over. Lotte is already setting up the next one. But in the dark corner someone has raised his head – as if he had heard a move he had not heard in a long time."},
  {"k":"dorf2","t":"Der Ruf","t_en":"The call","m":"gustav","story":["Als die meisten gegangen sind, klopft Gustav mit dem Stock zweimal auf den Boden. Das heißt: Komm her. Du setzt dich zu ihm. Seine runde dunkle Brille spiegelt die Kerze.","„Dein elfter Zug vorhin“, sagt er leise. „Der war kein Zufall. Du hast etwas gesehen, das hier sonst keiner sieht.“","Dann erzählt er, was er noch nie erzählt hat. Von Turmalin, dem Meister im schwarzen Turm hinter den Nebelbergen, den niemand besiegt. Und davon, dass er selbst einmal oben war. Vor vierzig Jahren. Und mit leeren Händen zurückkam.","Er legt dir etwas in die Hand: einen kleinen Holzbauern mit einer Kerbe am Kopf. „Den hatte ich damals in der Tasche. Bring ihn zu Ende, was ich nicht zu Ende gebracht habe.“","{n} lacht unsicher. Der Turm? Man hat ja nicht einmal Lotte sicher im Griff. Gustav lächelt nur. „Jeder Meister hat einmal verloren. Komm. Ich bring dich zu jemandem, der dir zeigt, wie man es seltener tut.“"],"story_en":["When most people have left, Gustav taps his cane twice on the floor. It means: come here. You sit down next to him. The candle flickers in his round dark glasses.","“Your eleventh move earlier,” he says quietly. “That was no accident. You saw something nobody else here sees.”","Then he tells you what he has never told anyone. About Turmalin, the master in the black tower beyond the Misty Mountains, whom nobody beats. And that he was up there himself. Forty years ago. And came back empty-handed.","He presses something into your hand: a small wooden pawn with a notch on its head. “I had this in my pocket back then. Finish what I didn’t.”","{n} laughs nervously. The tower? You can’t even beat Lotte reliably. Gustav just smiles. “Every master has lost. Come. I’ll take you to someone who will teach you to lose less often.”"],"task":{"type":"read","btn":"Ich mache mich auf den Weg","btn_en":"I’m on my way","say":"Ich hatte damals Angst, als es darauf ankam. Du wirst keine haben.","say_en":"I was afraid back then, when it mattered. You won't be."}},
  {"k":"dorf3","t":"Die Mentorin","t_en":"The mentor","m":"erna","story":["Gustav hakt sich bei dir unter. Er braucht keinen Weg – er zählt die Schritte. Zweiundvierzig bis zum Brunnen, links am Bäcker vorbei, dann das Kopfsteinpflaster hinauf bis zum letzten Haus, wo es nach Apfelkuchen riecht.","Er klopft dreimal. Die Tür geht auf, bevor er die Hand gesenkt hat. „Du bringst mir um diese Zeit Besuch, Bruder?“ Oma Erna mustert dich über ihre Brille hinweg. Dann sieht sie den Holzbauern in deiner Hand – und wird ganz still.","„Er hat ihn dir gegeben“, sagt sie. Kein Fragen. „Dann komm rein, Kind. Und setz dich.“ Gustav bleibt in der Tür stehen. „Sie ist strenger als ich“, sagt er zum Abschied. „Darum ist sie besser.“","Auf dem Küchentisch steht ein Brett mit abgegriffenen Holzfiguren. Erna tippt dreimal darauf: „Drei Regeln. Erstens: Hol deine Figuren raus, bevor du angreifst. Zweitens: Bring deinen König in Sicherheit. Drittens –“ sie hebt den Zeigefinger – „lass nie, niemals eine Figur hängen.“","„Das klingt einfach“, sagst du. „Ist es auch“, sagt Erna. „Darum vergessen es alle. Auch mein Bruder hat es einmal vergessen. Ganz oben im Turm.“"],"story_en":["Gustav takes your arm. He needs no path – he counts the steps. Forty-two to the well, left past the bakery, then up the cobbles to the last house, the one that smells of apple cake.","He knocks three times. The door opens before he has lowered his hand. “Bringing me a visitor at this hour, brother?” Grandma Erna studies you over her glasses. Then she sees the wooden pawn in your hand – and goes very quiet.","“He gave it to you,” she says. Not a question. “Then come in, child. Sit down.” Gustav stays in the doorway. “She’s stricter than me,” he says as he leaves. “That’s why she’s better.”","On the kitchen table stands a board with worn wooden pieces. Erna taps it three times: “Three rules. First: bring your pieces out before you attack. Second: get your king to safety. Third –” she raises a finger – “never, ever leave a piece hanging.”","“That sounds easy,” you say. “It is,” says Erna. “That’s why everyone forgets. Even my brother forgot once. At the very top of the tower.”"],"task":{"type":"count","m":"line","n":1,"rep":0,"mode":"learn","go":"open","goT":"Zur Italienischen Partie","goT_en":"To the Italian Game","say":"Schau dir die Italienische Partie einmal an, mein Schatz – Zug für Zug, ich erkläre dir alles. Auswendig lernen musst du nichts. Merk dir nur drei Regeln: Mitte besetzen, Figuren raus, König in Sicherheit.","say_en":"Have a look at the Italian Game once, dear – move by move, I’ll explain everything. You don’t have to memorise anything. Just remember three rules: take the centre, develop, king to safety."},"out":"Erna nickt zufrieden und schiebt dir ein Stück Kuchen hin. „Morgen gehst du ins Wirtshaus und spielst gegen Lotte. Nicht, um zu gewinnen. Um zu sehen, ob die Regeln halten.“","out_en":"Erna nods, satisfied, and pushes a piece of cake towards you. “Tomorrow you go to the inn and play Lotte. Not to win. To see whether the rules hold.”"},
  {"k":"dorf4","t":"Die Schwelle","t_en":"The threshold","m":"erna","story":["Als du ins Wirtshaus kommst, wird es still. Es hat sich herumgesprochen: {n} war bei Gustav. Und bei Erna. Und trägt seitdem etwas in der Tasche, das niemand sehen darf.","Lotte sitzt am Fenstertisch, die Arme verschränkt. „Du willst also zum Turm.“ Sie stellt die Figuren auf, diesmal langsam. „Dann musst du erst an mir vorbei. Ich lass dich nicht gehen, nur weil der Alte dich mag.“","Das halbe Dorf drängt sich um den Tisch. Gustav sitzt in seiner Ecke und hat die Augen geschlossen, als würde er schlafen. Er schläft nicht.","Erste Regel, denkst du. Figuren raus."],"story_en":["When you walk into the inn, it goes quiet. Word has spread: {n} was at Gustav’s. And at Erna’s. And has carried something in a pocket ever since that nobody may see.","Lotte sits at the window table, arms folded. “So you want to go to the tower.” She sets up the pieces, slowly this time. “Then you have to get past me first. I won’t let you go just because the old man likes you.”","Half the village crowds around the table. Gustav sits in his corner with his eyes closed as if asleep. He is not asleep.","First rule, you think. Pieces out."],"task":{"type":"duel","bot":"lotte","need":"play","tc":"off","say":"Spiel die Partie zu Ende, Kind. Das Dorftor öffnet sich bei jedem Ergebnis.","say_en":"Finish the game, dear. The village gate opens whatever the result."},"reward":"Wanderer","reward_en":"Wanderer","outOther":"Lotte räumt die Figuren ein. „Versprich mir eine Revanche, wenn du zurück bist!“ Gemeinsam geht ihr zum offenen Dorftor.","outOther_en":"Lotte puts the pieces away. “Promise me a rematch when you get back!” Together you walk to the open village gate.","out":"Lotte starrt aufs Brett. Dann grinst sie und reicht dir die Hand. „Okay. Du darfst gehen. Aber du schreibst mir, wie der Turm von innen aussieht.“ Am nächsten Morgen bringt dich Erna bis zum Waldrand. Dort bleibt sie stehen. „Ab hier gehst du allein, Kind.“","out_en":"Lotte stares at the board. Then she grins and holds out her hand. “Okay. You can go. But you write and tell me what the tower looks like inside.” Next morning Erna walks you to the edge of the forest. There she stops. “From here you go alone, child.”"}]},
 {"id":"bruecke","act":"Akt II","act_en":"Act II","t":"Die Gambit-Brücke","t_en":"The Gambit Bridge","ico":"🌉","boss":"ben","g":[ART.amber60,ART.amber26],"steps":[
  {"k":"bru1","t":"Der Wächter der Brücke","t_en":"The keeper of the bridge","m":"erna","story":["Der Wald ist dichter, als er vom Dorf aus aussah. Nach einem halben Tag endet der Weg abrupt an einer Schlucht. Eine alte Holzbrücke schwankt im Wind. Davor steht ein Junge mit struppigen blonden Haaren, roter Weste und einem Holzschwert über der Schulter.","„Halt!“, ruft er. „Ich bin Ben, und das ist meine Brücke. Wer rüber will, muss meinen Angriff überstehen.“ Er grinst. „Bisher hat das keiner.“","Du greifst in die Tasche. Neben Gustavs Bauern knistert ein Zettel, den Erna dir heimlich eingesteckt hat: „Wer stürmisch angreift, lässt hinten die Tür offen. Erst verteidigen, Kind. Dann zurückschlagen.“","Ben hat dich beobachtet. „Was hast du da? Einen Glücksbringer?“ Du steckst den Bauern schnell weg. „Nur einen Bauern.“ – „Bauern“, sagt Ben verächtlich, „opfere ich zum Frühstück.“"],"story_en":["The forest is thicker than it looked from the village. After half a day the path ends abruptly at a gorge. An old wooden bridge sways in the wind. In front of it stands a boy with tousled blond hair, a red waistcoat and a wooden sword over his shoulder.","“Halt!” he shouts. “I’m Ben, and this is my bridge. Whoever wants to cross must survive my attack.” He grins. “So far nobody has.”","You reach into your pocket. Next to Gustav’s pawn rustles a note that Erna slipped in secretly: “Whoever attacks wildly leaves the back door open. Defend first, child. Then strike back.”","Ben has been watching you. “What’s that? A lucky charm?” You quickly put the pawn away. “Just a pawn.” – “Pawns,” Ben says scornfully, “I sacrifice for breakfast.”"],"task":{"type":"count","m":"tac","n":2,"th":["defensiveMove","hangingPiece"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei Rätsel, mein Schatz. Ben droht gern – und er verschenkt gern. Wer beides sieht, fällt nicht von der Brücke.","say_en":"Two puzzles, dear. Ben loves threats – and he loves giving things away. See both and you won’t fall off the bridge."},"out":"Ben wirbelt sein Holzschwert herum. „Du hast geübt? Gut. Dann wird’s wenigstens spannend.“","out_en":"Ben twirls his wooden sword. “You’ve been practising? Good. At least it’ll be exciting.”"},
  {"k":"bru2","t":"Sturm auf die Brücke","t_en":"Storming the bridge","m":"erna","story":["Ben stellt ein Brett mitten auf die Planken. Unter euch rauscht der Fluss. „Ich opfere, was ich will“, sagt er. „Bauern, Springer, egal. Hauptsache, dein König wackelt.“","Die Brücke schaukelt bei jedem seiner Züge ein wenig mehr. Du spürst den Holzbauern durch den Stoff an deinem Bein. Erste Regel: Figuren raus. Zweite Regel: König in Sicherheit."],"story_en":["Ben sets a board down in the middle of the planks. The river roars below you. “I sacrifice whatever I like,” he says. “Pawns, knights, whatever. As long as your king wobbles.”","The bridge sways a little more with each of his moves. You feel the wooden pawn through the cloth against your leg. First rule: pieces out. Second rule: king to safety."],"task":{"type":"duel","bot":"ben","need":"win","tc":"off","req":{"safe":4},"say":"Nimm seine Geschenke an, wenn sie nichts kosten – und dann mach die Tür zu.","say_en":"Accept his gifts if they cost nothing – and then shut the door."},"reward":"Brückengänger","reward_en":"Bridge Crosser","out":"Ben sitzt auf den Planken und lacht. „Du hast meinen Angriff einfach ausgehalten! Respekt.“ Er pfeift durch die Finger, und von der anderen Seite der Schlucht antwortet ein Pfiff. „Das war Theo, unten im Tal. Er trainiert alle, die zu Miras Festung wollen. Sag ihm, Ben schickt dich – dann musst du nicht erst beweisen, dass du was kannst.“","out_en":"Ben sits on the planks and laughs. “You just withstood my attack! Respect.” He whistles through his fingers, and a whistle answers from the other side of the gorge. “That was Theo, down in the valley. He trains everyone who wants to reach Mira’s fortress. Tell him Ben sent you – then you won’t have to prove yourself first.”"}]},
 {"id":"festung","act":"Akt II","act_en":"Act II","t":"Die geduldige Festung","t_en":"The patient fortress","ico":"🛡️","boss":"mira","g":[ART.grey63,ART.grey26],"steps":[
  {"k":"fes1","t":"Der Coach im Tal","t_en":"The coach in the valley","m":"theo","story":["Der Pfad hinter der Brücke führt steil hinab ins Tal, wo der Nebel liegt wie Milch in einer Schüssel. Am Ende des Pfads, vor einer grauen Steinfestung, sitzt ein Mann im senfgelben Pullover auf einem Klappstuhl, den Bleistift hinterm Ohr, ein Notizbuch auf den Knien.","„Du bist der von der Brücke“, sagt er, ohne aufzusehen. „Ben pfeift nur, wenn jemand durchgekommen ist. Ich bin Theo.“ Er blättert eine Seite um. „Mira tauscht alles ab, bis kaum noch etwas auf dem Brett steht. Dann wartet sie. Und irgendwann machst du einen Fehler, weil dir langweilig ist.“","Er zeigt auf zwei Bretter, auf denen fast nichts steht: zwei Könige, ein paar Bauern. „Hier wird entschieden, wer gewinnt. Nicht oben im Getümmel.“","Du denkst an Ernas Worte, an Gustavs Turm. Theo bemerkt den Blick. „Du willst ganz nach oben, was? Dann lern zuerst, unten nicht auszurutschen.“"],"story_en":["The path beyond the bridge leads steeply down into the valley, where the mist lies like milk in a bowl. At its end, in front of a grey stone fortress, a man in a mustard-yellow jumper sits on a folding chair, pencil behind his ear, notebook on his knees.","“You’re the one from the bridge,” he says without looking up. “Ben only whistles when someone gets through. I’m Theo.” He turns a page. “Mira trades everything off until hardly anything is left on the board. Then she waits. And sooner or later you blunder because you’re bored.”","He points at two boards with almost nothing on them: two kings, a few pawns. “This is where games are decided. Not up there in the scramble.”","You think of Erna’s words, of Gustav’s tower. Theo notices your look. “You want to go all the way up, eh? Then first learn not to slip down here.”"],"task":{"type":"count","m":"end","n":1,"eg":"kpk","go":"endspiel","goT":"Zum Bauernendspiel","goT_en":"To the pawn endgame","say":"Ein Endspiel: Bring den Bauern durch. Mira tauscht alles ab – am Ende entscheidet genau so eine Stellung. Dann klopfen wir an.","say_en":"One endgame: get the pawn through. Mira trades everything – in the end exactly this kind of position decides. Then we knock."},"out":"Theo klappt sein Notizbuch zu. „Gut. Und denk dran: Langeweile ist ihre stärkste Figur.“","out_en":"Theo snaps his notebook shut. “Good. And remember: boredom is her strongest piece.”"},
  {"k":"fes2","t":"Vor dem Tor","t_en":"At the gate","m":"theo","story":["Das Tor öffnet sich knarrend. Mira steht dahinter, ein großer runder Holzschild an ihrem Arm, der braune Zopf über der Schulter. „Ich habe keine Eile“, sagt sie ruhig. „Du?“","Ihr spielt im Innenhof. Sie tauscht Springer gegen Springer, Läufer gegen Läufer. Der Nebel kriecht über die Mauern. Theo sitzt am Rand und schreibt nicht mit. Das ist das erste Mal."],"story_en":["The gate creaks open. Mira stands behind it, a large round wooden shield on her arm, her brown braid over her shoulder. “I’m in no hurry,” she says calmly. “Are you?”","You play in the courtyard. She trades knight for knight, bishop for bishop. The mist creeps over the walls. Theo sits at the edge and is not taking notes. That is a first."],"task":{"type":"duel","bot":"mira","need":"win","tc":"off","req":{"end":4},"say":"Nicht nervös werden. Jeder Tausch ist eine Frage: Wer steht danach besser?","say_en":"Don’t get nervous. Every trade is a question: who stands better afterwards?"},"reward":"Festungsknacker","reward_en":"Fortress Breaker","out":"Mira senkt ihren Schild. „Du warst geduldiger als ich. Das passiert selten.“ Sie zeigt auf die Berge. „Am Donnerpass wartet Kai. Und Kai ist alles, nur nicht geduldig.“ Theo steht auf und klappt den Stuhl zusammen. „Ich komm mit. Den Pass geht man nicht allein.“","out_en":"Mira lowers her shield. “You were more patient than me. That rarely happens.” She points to the mountains. “Kai waits at Thunder Pass. And Kai is anything but patient.” Theo gets up and folds his chair. “I’m coming with you. Nobody crosses the pass alone.”"}]},
 {"id":"gewitter","act":"Akt II","act_en":"Act II","t":"Das Gewitter","t_en":"The storm","ico":"⚡","boss":"kai","g":[ART.sky60,ART.blue24],"steps":[
  {"k":"gew1","t":"Die Hütte am Pass","t_en":"The hut on the pass","m":"theo","story":["Drei Tage wandert ihr bergauf, Theo voraus, du hinterher. Abends am Feuer erzählt er von Schülern, die es weit geschafft haben – und von einem, den er nie vergessen hat: einem jungen Mann aus einem Dorf namens Bauernhain, der vor vierzig Jahren hier oben übernachtet hat. Du sagst nichts. Der Holzbauer in deiner Tasche wird plötzlich schwer.","Am Donnerpass steht eine Holzhütte, über der Tür ein verwittertes Schild: „Schachverein Gipfelsturm“. Drinnen riecht es nach Kaffee und Kreide. Theo hängt eine Tafel voller Pfeile und Diagramme an die Wand.","„Kai“, sagt er, „ist der Blitz vom Donnerpass. Er gewinnt nicht durch Geduld. Er gewinnt in einem einzigen Moment – mit einer Gabel, einer Fesselung, einem Schlag, den du nicht kommen siehst.“","Er dreht die Tafel um. „Wir trainieren genau diesen Moment. Bis du ihn siehst, bevor er kommt.“"],"story_en":["For three days you climb, Theo ahead, you behind. In the evenings by the fire he tells of pupils who went far – and of one he never forgot: a young man from a village called Pawnhollow who spent a night up here forty years ago. You say nothing. The wooden pawn in your pocket suddenly feels heavy.","At Thunder Pass stands a wooden hut with a weathered sign above the door: “Summit Storm Chess Club”. Inside it smells of coffee and chalk. Theo hangs a board full of arrows and diagrams on the wall.","“Kai,” he says, “is the lightning of Thunder Pass. He doesn’t win by patience. He wins in a single moment – with a fork, a pin, a blow you don’t see coming.”","He turns the board round. “We train exactly that moment. Until you see it before it comes.”"],"task":{"type":"count","m":"tac","n":2,"th":["fork","pin"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei schnelle Rätsel. Kai lebt von Gabeln und Fesselungen – finde sie vor ihm. Nicht raten: erst Schachs, Schläge, Drohungen.","say_en":"Two quick puzzles. Kai lives on forks and pins – find them before he does. Don’t guess: checks, captures, threats first."},"out":"Theo klappt sein Notizbuch zu. „Gut. Morgen zieht ein Gewitter auf. Kai liebt Gewitter.“","out_en":"Theo snaps his notebook shut. “Good. A storm is coming tomorrow. Kai loves storms.”"},
  {"k":"gew2","t":"Der Blitz vom Donnerpass","t_en":"The lightning of Thunder Pass","m":"theo","story":["Der Himmel ist schwarz, als du die Passhöhe erreichst. Auf einem flachen Felsen steht ein Brett, daneben eine Schachuhr. Kai lehnt dagegen, den sturmgrauen Umhang um die Schultern.","„Du bist also der aus dem Dorf.“ Ein Blitz zuckt über den Grat. „Zehn Minuten. Wer zuerst blinzelt, verliert.“","Der Donner rollt. Kai drückt die Uhr."],"story_en":["The sky is black when you reach the top of the pass. On a flat rock stands a board, next to it a chess clock. Kai leans against it, his storm-grey cloak around his shoulders.","“So you’re the one from the village.” Lightning flickers across the ridge. “Ten minutes. Whoever blinks first loses.”","Thunder rolls. Kai presses the clock."],"task":{"type":"duel","bot":"kai","need":"win","tc":"10+5","req":{"tac":5},"say":"Prüf bei jedem seiner Züge: Was droht er? Erst dann ziehst du.","say_en":"With each of his moves, check: what is he threatening? Only then do you move."},"reward":"Herausforderer","reward_en":"Challenger","out":"Als der Regen nachlässt, kippt Kai seinen König um. „Ich hab dich unterschätzt“, murmelt er. Dann zeigt er nach Westen. „Der Weg zum Turm führt unter dem Berg hindurch.“ Theo bleibt an der Hütte stehen. „Weiter gehe ich nicht. Da unten brauchst du jemanden, der genauer hinsieht als ich. Frag in der alten Bibliothek nach Fridolin. Und erschrick nicht – er ist so freundlich, wie er aussieht.“","out_en":"When the rain eases, Kai tips over his king. “I underestimated you,” he mutters. Then he points west. “The way to the tower runs under the mountain.” Theo stops at the hut. “I won’t go further. Down there you need someone who looks more closely than I do. Ask for Fridolin in the old library. And don’t be startled – he’s exactly as friendly as he looks.”"}]},
 {"id":"hoehle","act":"Akt II","act_en":"Act II","t":"Die tiefste Höhle","t_en":"The deepest cave","ico":"🕯️","boss":"schatten","g":[ART.blue38,ART.blue12],"steps":[
  {"k":"hoe1","t":"Der Prüfer","t_en":"The examiner","m":"fridolin","story":["Am Fuß der Nebelberge steht eine alte Bibliothek, halb in den Fels gebaut. Zwischen den Regalen wartet ein hagerer Herr mit Monokel und dunkelgrüner Weste: der spitzfindige Fridolin.","„Theo schickt Sie“, sagt er, ohne aufzusehen. „Er schickt mir alle, die er mag und nicht mehr weiterbringt. Sie haben Kai geschlagen. Und dennoch verlieren Sie Partien. Nicht wegen Ihrer Gegner, sondern wegen jemandem, den Sie sehr gut kennen.“","Er nimmt eine Laterne und führt dich durch eine Tür hinter dem letzten Regal. Eine Treppe, dann eine Höhle. An den Wänden schimmern Bretter – und auf jedem steht eine Stellung aus deinen eigenen Partien. Jede einzelne ein Fehler.","„Ihre Fehler“, sagt Fridolin. „Bitte sehr. Korrigieren Sie sie. Wer zum Turm will, muss zuerst an sich selbst vorbei.“"],"story_en":["At the foot of the Misty Mountains stands an old library, half built into the rock. Among the shelves waits a gaunt gentleman with a monocle and a dark green waistcoat: sharp-witted Fridolin.","“Theo sent you,” he says without looking up. “He sends me everyone he likes and can’t take any further. You beat Kai. And yet you lose games. Not because of your opponents, but because of someone you know very well.”","He takes a lantern and leads you through a door behind the last shelf. A staircase, then a cave. Boards shimmer on the walls – and on each one is a position from your own games. Every single one a mistake.","“Your mistakes,” says Fridolin. “There you are. Correct them. Whoever wants to reach the tower must first get past themselves.”"],"task":{"type":"count","m":"own","n":2,"go":"mist","goT":"Zwei eigene Fehler","goT_en":"Two of your mistakes","say":"Zwei Stellungen aus Ihren eigenen Partien – genau die, auf die Ihr Schatten wartet. Finden Sie den Zug, den Sie damals übersehen haben.","say_en":"Two positions from your own games – exactly the ones your shadow is waiting for. Find the move you missed back then.","hint":"Dafür braucht die App deine eigenen Partien: unter „Profil → Meine Partien“ holen und analysieren.","hint_en":"This needs your own games: fetch and analyse them under “Profile → My games”."},"out":"Die Bretter an den Wänden werden dunkel, eins nach dem anderen. Nur im hintersten Winkel der Höhle bewegt sich noch etwas.","out_en":"The boards on the walls go dark, one after another. Only in the farthest corner of the cave does something still move."},
  {"k":"hoe2","t":"Der Schatten","t_en":"The shadow","m":"fridolin","story":["Aus dem Dunkel tritt eine Gestalt. Sie hat deine Größe, deinen Umhang, deinen Gang – nur ihr Gesicht ist aus Rauch, und die Augen leuchten weiß.","„Dein Schatten“, sagt Fridolin leise. „Er spielt wie Sie an Ihrem schlechtesten Tag. Er kennt jede Figur, die Sie je haben hängen lassen.“","Der Schatten setzt sich ans Brett. Er sagt nichts. Er wartet nur auf deinen Fehler."],"story_en":["A figure steps out of the dark. It has your height, your cloak, your walk – only its face is made of smoke, and its eyes glow white.","“Your shadow,” Fridolin says quietly. “It plays like you on your worst day. It knows every piece you have ever left hanging.”","The shadow sits down at the board. It says nothing. It just waits for your mistake."],"task":{"type":"duel","bot":"schatten","need":"win","tc":"10+5","say":"Er wartet auf Ihre alten Fehler. Machen Sie keinen davon. Das ist alles.","say_en":"It is waiting for your old mistakes. Make none of them. That is all."},"reward":"Höhlenbezwinger","reward_en":"Cave Conqueror","out":"Der Schatten zerfällt zu Rauch, und durch einen Spalt in der Decke fällt Mondlicht. Fridolin putzt sein Monokel. „Nun. Das war – akzeptabel.“ Aus seinem Mund ist das ein Orden. Dann, nach einer Pause: „Ich begleite Sie noch ein Stück. Ich möchte sehen, wie das ausgeht.“","out_en":"The shadow crumbles into smoke, and moonlight falls through a crack in the ceiling. Fridolin polishes his monocle. “Well. That was – acceptable.” From him, that is a medal. Then, after a pause: “I shall accompany you a little further. I should like to see how this ends.”"}]},
 {"id":"weg","act":"Akt II","act_en":"Act II","t":"Der lange Weg","t_en":"The long road","ico":"🧭","boss":"vera","g":[ART.amber63b,ART.gold32],"steps":[
  {"k":"weg1","t":"Die Wanderin","t_en":"The wanderer","m":"fridolin","story":["Hinter der Höhle beginnt eine endlose Allee aus Pappeln. Ganz am Ende, winzig klein, siehst du zum ersten Mal den Turm. Er ist schwärzer, als Gustav ihn beschrieben hat.","Auf einem Meilenstein sitzt eine junge Frau mit dunklem Bob und olivgrüner Wanderjacke, eine Karte auf den Knien, einen Kompass an einer Kette. „Ich bin Vera“, sagt sie. „Den Weg zum Turm gehe ich jeden Tag. Ich bin noch nie gerannt.“","Fridolin räuspert sich. „Vera gewinnt nicht mit einem Schlag, sondern mit hundert kleinen Schritten. Kennen Sie Ihre Eröffnungen wirklich? Oder nur ungefähr?“"],"story_en":["Beyond the cave begins an endless avenue of poplars. At its very end, tiny, you see the tower for the first time. It is blacker than Gustav described.","On a milestone sits a young woman with a dark bob and an olive hiking jacket, a map on her knees, a compass on a chain. “I’m Vera,” she says. “I walk the road to the tower every day. I have never run.”","Fridolin clears his throat. “Vera does not win with one blow but with a hundred small steps. Do you really know your openings? Or only roughly?”"],"task":{"type":"count","m":"line","n":1,"rep":3,"count":3,"go":"open","goT":"Zum Damengambit","goT_en":"To the Queen’s Gambit","say":"Vera eröffnet mit dem Damengambit. Spielen Sie die ersten drei Züge mit Schwarz ohne Hilfe.","say_en":"Vera opens with the Queen’s Gambit. Play your first three moves as Black without help."},"out":"Vera faltet ihre Karte zusammen. „Gut vorbereitet. Dann lass uns ein Stück gemeinsam gehen.“","out_en":"Vera folds her map. “Well prepared. Then let’s walk a little way together.”"},
  {"k":"weg2","t":"Hundert kleine Schritte","t_en":"A hundred small steps","m":"fridolin","story":["Unter der letzten Pappel stellt Vera ein Brett auf einen Baumstumpf. Die Abendsonne wirft lange Schatten. „Ich spiele nicht auf Fallen“, sagt sie. „Ich spiele auf gute Felder. Am Ende hast du einfach keine mehr.“","Neben euch tickt ihre Uhr. Hinter ihr, so nah wie nie, ragt der schwarze Turm in den Himmel."],"story_en":["Under the last poplar Vera sets a board on a tree stump. The evening sun casts long shadows. “I don’t play for traps,” she says. “I play for good squares. In the end you simply have none left.”","Her clock ticks beside you. Behind her, closer than ever, the black tower rises into the sky."],"task":{"type":"duel","bot":"vera","need":"win","tc":"10+5","req":{"open":5,"mid":5},"say":"Machen Sie einen Plan. Und dann noch einen. Wer keinen Plan hat, gehört Vera.","say_en":"Make a plan. And then another. Whoever has no plan belongs to Vera."},"reward":"Wegfinder","reward_en":"Pathfinder","out":"Vera lächelt und legt dir ihren Kompass in die Hand. „Du brauchst ihn nicht mehr – aber nimm ihn trotzdem.“ Fridolin verabschiedet sich mit einer knappen Verbeugung. „Ab hier zählt nur noch, was Sie gelernt haben.“ Am Tor des Turms wartet jemand in einem dunkelblauen Mantel – mit einem Brief in der Hand.","out_en":"Vera smiles and places her compass in your hand. “You don’t need it any more – but take it anyway.” Fridolin takes his leave with a curt bow. “From here on, only what you have learned counts.” At the gate of the tower someone in a dark blue coat is waiting – with a letter in her hand."}]},
 {"id":"turm","act":"Akt III","act_en":"Act III","t":"Der Turm","t_en":"The tower","ico":"🏰","boss":"turm","g":[ART.sky32,ART.sky9],"steps":[
  {"k":"turm1","t":"Die eiserne Irina","t_en":"Iron Irina","m":"irina","story":["Der Turm ist höher, als Gustav erzählt hat. Schwarzer Stein, kein Fenster auf den ersten hundert Metern. Vor dem Tor steht eine Frau im dunkelblauen Mantel, silberne Brosche am Kragen.","„Irina“, sagt sie. Sie hält dir den Brief hin. Die Schrift ist krakelig, wie von jemandem, der nicht sieht, was er schreibt. „Von Gustav“, sagt Irina. „Er kam vor einer Woche an. Er schreibt, ein Kind aus Bauernhain trägt seinen Bauern. Und dass ich es diesmal besser machen soll als damals bei ihm.“","Du starrst sie an. Irina verzieht keine Miene. „Ich war seine Trainerin. Er war gut. Er hat im Endspiel gegen Turmalin einen einzigen Bauern hängen lassen – und ist nie wieder hier heraufgekommen.“","„Turmalin verliert nicht im Mittelspiel. Er verliert, wenn überhaupt, im Endspiel. Also lernst du Endspiele.“ Sie dreht sich um und geht die Treppe hinauf. Auf jedem Absatz steht ein Brett mit nur wenigen Figuren."],"story_en":["The tower is taller than Gustav said. Black stone, no window for the first hundred metres. At the gate stands a woman in a dark blue coat, a silver brooch at her collar.","“Irina,” she says. She holds out the letter. The handwriting is scrawly, like someone who cannot see what they write. “From Gustav,” says Irina. “It arrived a week ago. He writes that a child from Pawnhollow carries his pawn. And that this time I should do better than I did with him.”","You stare at her. Irina doesn’t move a muscle. “I was his coach. He was good. In the endgame against Turmalin he left a single pawn hanging – and never came up here again.”","“Turmalin does not lose in the middlegame. He loses, if ever, in the endgame. So you learn endgames.” She turns and climbs the stairs. On every landing stands a board with only a few pieces."],"task":{"type":"count","m":"end","n":1,"eg":"lucena","go":"endspiel","goT":"Zur Lucena-Stellung","goT_en":"To the Lucena position","say":"Lucena. Einmal. Sauber. Wer die Brücke nicht bauen kann, kommt nicht nach oben.","say_en":"Lucena. Once. Clean. Whoever cannot build the bridge will not reach the top."},"out":"Irina sieht auf das letzte Brett. Für einen Moment glaubst du, sie lächelt. „Morgen“, sagt sie. „Schlaf. Und nimm den Bauern mit nach oben.“","out_en":"Irina looks at the last board. For a moment you think she smiles. “Tomorrow,” she says. “Sleep. And take the pawn with you upstairs.”"},
  {"k":"turm2","t":"Die entscheidende Prüfung","t_en":"The final trial","m":"irina","story":["Ganz oben im Turm ist es still. Ein einziger Raum, ein einziges Brett, und dahinter eine Gestalt in nachtblauer Kapuzenrobe. Am Finger ein Ring mit dunkelrotem Stein.","Du stellst Gustavs Holzbauern neben das Brett. Turmalin sieht ihn lange an. „Die Kerbe“, sagt er leise. „Die hat er sich damals mit dem Fingernagel gemacht, während er nachgedacht hat. Vierzig Jahre.“","„Du bist weit gekommen, {n}“, sagt Turmalin. Seine Stimme ist ruhig, fast freundlich. „Von Bauernhain bis hierher. Das haben nicht viele geschafft.“ Irina stellt die Uhr auf den Tisch. Fünfzehn Minuten.","Alles um dich herum wird dunkel und still – nur das Brett bleibt. „Du musst nicht gewinnen“, sagt Turmalin. „Du musst nur alles zeigen, was du gelernt hast. Und keinen Bauern hängen lassen.“"],"story_en":["At the very top of the tower it is silent. A single room, a single board, and behind it a figure in a midnight-blue hooded robe. On one finger, a ring with a dark red stone.","You place Gustav’s wooden pawn beside the board. Turmalin looks at it for a long time. “The notch,” he says quietly. “He made it with his thumbnail back then, while he was thinking. Forty years.”","“You have come a long way, {n},” says Turmalin. His voice is calm, almost kind. “From Pawnhollow to here. Not many have made it.” Irina sets the clock on the table. Fifteen minutes.","Everything around you grows dark and still – only the board remains. “You don’t have to win,” says Turmalin. “You only have to show everything you have learned. And leave no pawn hanging.”"],"task":{"type":"duel","bot":"turm","need":"face","tc":"15+10","req":{"open":6,"mid":6,"end":6,"tac":6,"safe":6},"say":"Spiel. Jeder Zug zählt.","say_en":"Play. Every move counts."},"reward":"Meister","reward_en":"Master","out":"Turmalin legt den König sanft aufs Brett. Lange sagt niemand etwas. Dann nimmt er Gustavs Bauern, dreht ihn zwischen den Fingern und gibt ihn dir zurück. „Bring ihn heim. Sag ihm, es ist zu Ende gespielt.“ Den Ring legt er daneben. „Der Turm gehört jetzt auch dir.“","out_en":"Turmalin gently lays his king on the board. For a long time nobody speaks. Then he picks up Gustav’s pawn, turns it between his fingers and hands it back to you. “Take it home. Tell him it has been played to the end.” He lays the ring beside it. “The tower belongs to you now, too.”","outLose":"Turmalin setzt matt, ruhig wie immer. Aber er steht auf und verbeugt sich – vor dir und vor dem kleinen Holzbauern. „Du hast keinen hängen lassen, den man nicht verteidigen konnte. Komm wieder, wann immer du willst – die Tür bleibt offen.“ Irina legt dir die Hand auf die Schulter. „Gut gespielt“, sagt sie. Es ist das erste Mal.","outLose_en":"Turmalin delivers mate, calm as ever. But he rises and bows – to you and to the little wooden pawn. “You left nothing hanging that could have been defended. Come back whenever you like – the door stays open.” Irina puts her hand on your shoulder. “Well played,” she says. It is the first time."}]},
 {"id":"heim","act":"Akt III","act_en":"Act III","t":"Heimkehr","t_en":"Homecoming","ico":"🌅","boss":null,"g":[ART.amber71,ART.amber43b],"steps":[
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
function hjEvidence(s){return s.task.eg||s.task.th?.length||s.task.m==='own'}
function hjHits(s){
 const saved=HJ.s.proofs?.[s.k]
 if(saved)return saved
 // Preserve partial progress from pre-1.61 saves once, before the next counter change.
 const n=hjLegacyProgress(s)
 return Array.from({length:n},(_,i)=>({id:'legacy-'+i,theme:s.task.th?.[i%s.task.th.length]||null}))
}
function hjProg(s){
 if(s.task.type!=='count')return null
 if(HJ.s.done[s.k])return s.task.n
 return hjEvidence(s)?hjHits(s).length:hjLegacyProgress(s)
}
function hjLegacyProgress(s){if(s.task.type!='count')return null;const b=HJ.s.base[s.k];return Math.max(0,Math.min(s.task.n,(HJ.s.cnt[s.task.m]||0)-(b==null?(HJ.s.cnt[s.task.m]||0):b)))}
function hjTick(){const t=hjToday(),D=HJ.s.day;if(D.d!=t){D.d=t;D.n=0}D.n++;
 if(D.n==HJ_GOAL){const S=HJ.s.streak;if(S.last==t)return;S.n=S.last==hjToday(1)?S.n+1:1;S.last=t;try{hjBest()}catch(e){stErr(e)}HJ.s.xp+=25;setTimeout(()=>hjToast(HJT('goaldone')+' '+HJT(S.n==1?'streak':'streaks',{n:S.n}),25),1200)}}
function hjStreak(){const S=HJ.s.streak;return S.last==hjToday()||S.last==hjToday(1)?S.n:0}
function hjCount(k,event){
 hjArm()
 const targets=[hjActive(),...(typeof hjSideAll=='function'?hjSideAll():[])].filter(a=>a&&a.task.type==='count'&&a.task.m===k)
 for(const a of targets){
  if(!hjEvidence(a))continue
  const hits=hjHits(a)
  HJ.s.proofs=HJ.s.proofs||{}
  HJ.s.proofs[a.k]=HJ.train&&HJ.train!==a.k?hits:ST_LEARNING.missionHits(a.task,hits,event)
 }
 // Opening missions must match the requested line, side and exercise.
 if(k==='line'){
  const active=hjActive(),tk=active&&active.task;
  if(tk&&tk.m==='line'&&tk.rep!=null){
   const r=REP[tk.rep],o=olActive();
   if(line!==r.line||side!==r.side||mode!==(tk.mode||'drill'))return;
   if(mode==='drill'&&(errs||openingHints||o&&(o.stage!=='recall'||o.count<(tk.count||ST_LEARNING.ownCount(line,side)))))return;
  }
 }
 try{if(k=='end'&&HJ.s.wm&&HJ.s.wm.type=='endg')wmAdd(1,'endgame')}catch(e){stErr(e)}
 HJ.s.cnt[k]=(HJ.s.cnt[k]||0)+1;HJ.s.xp=(HJ.s.xp||0)+(HJ_XP[k]||0);hjTick();hjArm();
 let fin=[];[hjActive(),...(typeof hjSideAll=='function'?hjSideAll():[])].forEach(a=>{if(a&&a.task.type=='count'&&a.task.m==k&&hjProg(a)>=a.task.n&&(!HJ.train||a.k==HJ.train)){hjDone(a,20);fin.push(a)}});
 if(fin.length)hjBackShow(fin.find(a=>a.k==HJ.train)||fin[0]);
 hjSave();if(view=='held')hjRender();
}
function hjSkip(c){if(!hjCanSkip(c))return;c.steps.forEach(s=>{if(!HJ.s.done[s.k]){HJ.s.done[s.k]=Date.now();HJ.s.skip[s.k]=1;if(s.reward&&s.task.need!='face')HJ.s.title=HL(s,'reward')}});HJ.s.xp+=50;hjArm();hjSave();hjRender()}

/* ---------- Revanche und Neue Reise ---------- */
function hjRevs(){const now=Date.now();return HSTEPS.filter(s=>s.task.type=='duel'&&(s.task.need=='win'||s.k=='dorf4')&&HJ.s.done[s.k]&&!HJ.s.skip[s.k]&&(HJ.s.stars[s.k]||0)>0&&now-Math.max(HJ.s.done[s.k],HJ.s.rev[s.k]||0)>7*HJ_DAY)}
function hjBoost(id){try{const d=HJ.s.duel;return d&&d.bot==id?150*(HJ.s.ngp||0)+(d.rev?100:0):0}catch(e){return 0}}
function hjNgp(){const el=$('hview');const n=(HJ.s.ngp||0)+1;
 el.querySelector('#hjngp').innerHTML=`<p class="hint">${esc(HJT('ngpq'))}</p><div class="cobtns"><button class="btn pri" id="hjngpy">${esc(HJT('ngpgo'))}</button><button class="btn" id="hjngpn">${esc(HJT('ngpx'))}</button></div>`;
 $('hjngpy').onclick=()=>{HJ.s.journal=hjEntries();HJ.diary=false;Object.assign(HJ.s,{ngp:n,done:{},stars:{},base:{},proofs:{},res:{},skip:{},rev:{},duel:null});hjArm();hjSave();HJ.open=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})};
 $('hjngpn').onclick=()=>hjRender()}

/* ---------- Duelle ---------- */
function hjDuel(s,rev,again){
 const c=allOpp().find(x=>x.id==s.task.bot)||CHARS.find(x=>x.id==s.task.bot);if(!c)return;
 const prev=CK.tc;CK.tc=s.task.tc||'off';
 ngOpen({title:`${rev?HJT('rev'):HL(s,'t')} – ${c.n}`,noTime:true,btn:HJT('duelto'),hint:s.task.tc&&s.task.tc!='off'?HJT('tc',{t:s.task.tc.replace('+',' + ')}):HJT('notc'),
  go:col=>spGuard(()=>{HJ.s.duel={k:s.k,bot:c.id,prevTc:prev,rev:!!rev,again:!!again};hjSave();hjUseMentor(s);SP.c=c.id;ls.set('ot-char',c.id);side=col;if(view!='spiel')setView('spiel');setMode('play',true);hjCoachStart();window.scrollTo({top:0,behavior:'smooth'})})});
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
  if(need=='face'||s.k=='dorf4')HJ.s.res[s.k]=won?'win':draw?'draw':'loss';
  if(need=='face'&&(won||draw)&&s.reward)HJ.s.title=HL(s,'reward');
  hjDone(s,xp,won?HJT('win',{n:nm}):need=='face'?HJT('faced'):HJT('played'));
 }else{HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();hjToast(draw?HJT('drawm'):HJT('lost'),xp)}
}
function hjToast(t,b){let el=$('hjtoast');if(!el){el=document.createElement('div');el.id='hjtoast';el.className='hjtoast';document.body.appendChild(el)}
 if(typeof b!='string'){b=HJ.eloT&&Date.now()-HJ.eloT.ts<5000?HJ.eloT.s:'';HJ.eloT=null}
 if(!el.classList.contains('on'))HJ.tq=[];HJ.tq=(HJ.tq||[]).filter(x=>x.t!=t);HJ.tq.push({t,b});if(HJ.tq.length>3)HJ.tq.shift();
 el.innerHTML=`<span>${HJ.tq.map(x=>`${(()=>{const L=icLead(x.t);return L.ic+(L.ic?' ':'')+esc(L.t)})()}${x.b?` <b class="${x.b[0]=='−'?'neg':''}">${esc(x.b)}</b>`:''}`).join('<br>')}</span>${view!='held'?`<button class="btn pri" id="hjtgo">${esc(HJT('toj'))}</button>`:''}<button class="btn" id="hjtx" aria-label="${esc(HJT('close'))}">${icon('x')}</button>`;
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
 if(won&&!CO.used&&!HJ.s.duel&&!EX.on)try{studyGame(game,side)}catch(e){stErr(e)}
 trainingRecord();
 (HJ.s.eloH=HJ.s.eloH||[]).push({t:Date.now(),r:HJ.s.elo,d,o:c.id,s:sc});if(HJ.s.eloH.length>60)HJ.s.eloH.splice(0,HJ.s.eloH.length-60);
 try{hjGameAch(won,draw,c,R)}catch(x){}
 const txt=(d>=0?'+':'−')+Math.abs(d)+' Elo → '+HJ.s.elo;HJ.eloT={s:txt,ts:Date.now()};hjSave();return{d,won,draw,n:c.n,txt}}
function hjGameEnd(){const dl=HJ.s.duel;let e=null;try{e=hjEloGame()}catch(x){}try{hjEnd()}catch(x){}
 if(e&&!dl){HJ.eloT=null;hjToast(HJT(e.won?'elowin':e.draw?'elodraw':'eloloss',{n:e.n}),e.txt)}}
function hjEloD(d){return d==null?'':(d>=0?'+':'−')+Math.abs(d)}

/* ---------- Ansicht ---------- */
function hjImg(id,ico,g,cls){return`<div class="hjimg ${cls||''}" data-ui="background" style="--ui-background:linear-gradient(160deg,${g[0]},${g[1]})"><svg class="hjmt" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L0 80 L60 40 L110 75 L170 20 L240 85 L300 45 L360 80 L400 60 L400 120Z" fill="var(--art-grey0a38)"/><path d="M0 120 L0 100 L80 70 L150 95 L230 65 L320 100 L400 85 L400 120Z" fill="var(--art-grey0a51)"/></svg><span class="hjico">${ico}</span>${id?`<img alt="" data-src="${HJ_IMG}${id}.jpg">`:''}</div>`}
function hjImgs(root){root.querySelectorAll('img[data-src]').forEach(i=>{i.onerror=()=>{const p=i.parentNode;if(p.classList.contains('hjscn'))p.remove();else i.remove()};i.onload=()=>i.parentNode.classList.add('pic');i.src=i.dataset.src;i.removeAttribute('data-src')})}
function hjStars(n,max){return'<span class="hjst">'+'★'.repeat(n||0)+'<i>'+'★'.repeat(Math.max(0,(max||3)-(n||0)))+'</i></span>'}
async function hjOpen(){hjArm();hjRender();
 const ins=(async()=>{try{if(!TV.data&&window.__SERVER&&typeof api=='function'){TV.data=await api('/api/insights');TV.sk=null}}catch(e){stErr(e)}})();
 await Promise.all([hjSync(),tvRatings().catch(()=>{}),ins]);try{if(TV.data)TV.sk=tvSkills()}catch(e){stErr(e)}try{wmEnsure()}catch(e){stErr(e)}hjArm();if(view=='held')hjRender()}
function hjAgo(ts){if(!ts)return'–';const d=Math.floor((Date.now()-ts)/HJ_DAY);return d<=0?HJT('today'):d==1?HJT('yday'):HJT('daysago',{n:d})}

/* ================= Prolog „Der Brief“: kurzes Onboarding vor Kapitel 1 =================
   Fünf kurze Szenen mit Gustav: Brief → erster Zug → Rundgang durch die Reiter → Werkzeuge → eigene Konten (freiwillig).
   Erscheint beim ersten Öffnen der Reise (nur wenn noch nichts geschafft ist), jederzeit überspringbar,
   nochmal ansehen im Reisetagebuch. */
const HJP={i:0,el:null,g:null,sel:null};
function hjProT(de,en){return HJ_DE()?de:trRaw(en)}
function hjProScenes(){const n=esc(hjName());return[
 {img:'prolog',t:hjProT('Der Brief','The letter'),p:[hjProT(`Es ist ein ganz gewöhnlicher Abend im „Schwarzen Springer“. Doch auf deinem Platz liegt ein Brief, versiegelt mit rotem Wachs. Darauf: ein Turm. Und dein Name – <b>${n}</b>.`,`An ordinary evening at the “Black Knight”. But on your seat lies a letter, sealed with red wax. On it: a tower. And your name – <b>${n}</b>.`),
   hjProT('„Lies ihn ruhig später“, brummt der blinde Gustav. „Erst will ich sehen, wie du ziehst.“','“Read it later,” grumbles blind Gustav. “First I want to see how you move.”')],btn:hjProT('Zum Brett ›','To the board ›')},
 {board:true,t:hjProT('Der erste Zug','The first move'),p:[hjProT('Zieh deinen Königsbauern zwei Felder nach vorn – von <b>e2</b> nach <b>e4</b>. Tippe erst die Figur, dann das Zielfeld. Oder schieb sie mit dem Finger.','Move your king’s pawn two squares – from <b>e2</b> to <b>e4</b>. Tap the piece, then the target square. Or slide it with your finger.')],btn:hjProT('Weiter ›','Next ›')},
 {spot:'#sw',t:hjProT('Der Weg durchs Dorf','The way through the village'),tour:[['held',hjProT('<strong>Reise</strong> – hier bist du. Kapitel für Kapitel, Gegner für Gegner.','<strong>Journey</strong> – you are here. Chapter by chapter, opponent by opponent.')+' '+esc(T('journey.hint'))],
   ['heute',hjProT('<strong>Heute</strong> – dein Trainer sagt dir jeden Tag, was sich lohnt. Ein paar Minuten genügen.','<strong>Today</strong> – your coach tells you every day what is worth doing. A few minutes are enough.')],
   ['train','<strong>'+esc(T('tab.train'))+'</strong> – '+esc(T('train.tour'))],
   ['spielen',hjProT('<strong>Spielen</strong> – richtige Partien gegen Gegner mit Charakter. Ein Trainer schaut dir über die Schulter.','<strong>Play</strong> – real games against opponents with character. A coach watches over your shoulder.')]]},
 {spot:'#zmenub',t:hjProT('Deine Werkzeuge','Your tools'),p:[esc(T('header.tools'))]},
 {acc:true,t:hjProT('Deine Spuren','Your tracks'),p:[hjProT('„Hast du schon irgendwo gespielt?“ Gustav legt den Kopf schief. „Dann verrat mir deine Namen – ich lerne deine Partien kennen, und dein Schatten auch.“','“Have you played anywhere before?” Gustav tilts his head. “Tell me your names – I’ll get to know your games, and so will your shadow.”'),hjProT('Du kannst deine Partien später im Profil unter „Meine Partien“ holen. Auch ohne Konto kannst du eine PGN einfügen oder eine Datei öffnen.','You can fetch your games later in your profile under “My games”. Even without an account you can paste a PGN or open a file.')],btn:hjProT('Weiter ›','Next ›'),later:hjProT('Später','Later')},
 {img:'dorf1',t:hjProT('Die Tür geht auf','The door opens'),p:[hjProT('Gustav lächelt. „Du hast eine gute Hand. Und jetzt – Lotte wartet schon am Fenstertisch.“','Gustav smiles. “You have a good hand. And now – Lotte is already waiting at the window table.”'),hjProT('Den Brief steckst du ein. Er wird dich noch weit führen.','You pocket the letter. It will take you far.')],btn:hjProT('Kapitel 1 beginnen ›','Begin chapter 1 ›'),fin:true}]}
/* Fokusführung für Prolog-Karten und Rundgang (wie hjModal): benannter Dialog, Anfangsfokus, Tab bleibt drin,
   Hintergrund inert, Escape = Überspringen. Pro Schritt genau eine aktive Sperre. */
function hjProTrap(el,first,onEsc){hjProFree();
 const others=[...document.body.children].filter(x=>x!==el&&!x.inert);others.forEach(x=>x.inert=true);
 const key=e=>{if(e.key=='Escape'){e.preventDefault();e.stopPropagation();onEsc();return}
  if(e.key!='Tab')return;const f=[...el.querySelectorAll('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>x.getClientRects().length);if(!f.length)return;
  const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}else if(!el.contains(document.activeElement)){e.preventDefault();a.focus()}};
 document.addEventListener('keydown',key,true);HJP.free=()=>{document.removeEventListener('keydown',key,true);others.forEach(x=>x.inert=false)};
 try{(first||el).focus({preventScroll:false})}catch(e){stErr(e)}}
function hjProFree(){if(HJP.free){const f=HJP.free;HJP.free=null;f()}if(HJP.off){const f=HJP.off;HJP.off=null;f()}}
function hjProClose(done){hjProFree();try{const e=$('hjpro');if(e)e.remove();const sp=$('hjpspot');if(sp)sp.remove()}catch(e){}
 setTimeout(()=>{if($('hjpro')||$('hjpspot'))return;const h=document.querySelector('#hview h1,#hview h2,#hview h3');if(h&&view=='held'){if(!h.hasAttribute('tabindex'))h.tabIndex=-1;try{h.focus({preventScroll:true})}catch(e){stErr(e)}}},0);if(done&&!HJ.s.pro){HJ.s.pro=Date.now();if(done=='fin')HJ.s.xp=(HJ.s.xp||0)+25;hjSave()}}
function hjProlog(i){HJP.i=i||0;hjProClose();hjProShow()}
function hjProShow(){
 const S=hjProScenes(),sc=S[HJP.i];if(!sc){hjProClose('fin');return}
 const sp=$('hjpspot');if(sp)sp.remove();let ov=$('hjpro');
 if(!ov){ov=document.createElement('div');ov.id='hjpro';ov.className='hjpro';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','hjpro-t');document.body.appendChild(ov)}
 if(sc.spot){ov.classList.add('hide');hjProSpot(sc);return}
 ov.classList.remove('hide');
 const dots=S.map((_,k)=>`<i class="${k==HJP.i?'on':k<HJP.i?'ok':''}"></i>`).join('');
 let h=`<div class="hjpcard"><button class="hjpskip" id="hjpskip">${hjProT('Überspringen','Skip')} ${icon('x')}</button>`;
 if(sc.img)h+=`<div class="hjpimg" data-ui="background-image" style="--ui-background-image:url(${HJ_IMG}${sc.img}.jpg)"></div>`;
 h+=`<div class="hjpbody"><small class="hjpact">${hjProT('Prolog','Prologue')} · ${HJP.i+1}/${S.length}</small><h2 id="hjpro-t" tabindex="-1">${esc(sc.t)}</h2>${(sc.p||[]).map(x=>`<p>${x}</p>`).join('')}`;
 if(sc.board)h+=`<div class="hjpbw"><div class="hjpboard board" id="hjpboard"></div></div><div class="cobub mini hjpsay hide" id="hjpsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>Gustav</b><p id="hjpsayt"></p></div></div>`;
 if(sc.acc)h+=`<div class="hjpacc"><label>Lichess<input id="hjpli" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label><label>Chess.com<input id="hjpcc" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label></div>`;
 h+=`<div class="hjpbtns">${sc.later?`<button class="btn" id="hjplater">${esc(sc.later)}</button>`:''}${sc.btn?`<button class="btn pri" id="hjpnext"${sc.board?' disabled':''}>${esc(sc.btn)}</button>`:''}</div><div class="hjpdots">${dots}</div></div></div>`;
 ov.innerHTML=h;
 $('hjpskip').onclick=()=>{hjProClose(true);hjRender()};
 {const nx0=$('hjpnext');hjProTrap(ov,nx0&&!nx0.disabled?nx0:$('hjpro-t'),()=>$('hjpskip').click())}
 const nx=$('hjpnext');if(nx)nx.onclick=()=>{if(sc.acc)hjProAcc();if(sc.fin){hjProClose('fin');HJ.open=HCH[0].id;HJ.read=null;hjRender();window.scrollTo({top:0});return}HJP.i++;hjProShow()};
 const lt=$('hjplater');if(lt)lt.onclick=()=>{HJP.i++;hjProShow()};
 if(sc.board)hjProBoard();
 if(sc.acc){try{$('hjpli').value=$('gli').value||'';$('hjpcc').value=$('gcc').value||''}catch(e){}}
}
function hjProAcc(){const li=$('hjpli').value.trim(),cc=$('hjpcc').value.trim();if(!li&&!cc)return;
 try{$('gli').value=li;$('gcc').value=cc;if(window.__SERVER&&typeof api=='function')api('api/settings',{method:'PUT',body:JSON.stringify({lichess:li,chesscom:cc})}).then(()=>{try{hjToast(stT(['Konto gespeichert. Deine Partien holst du unter Profil → Meine Partien.','Account saved. Fetch your games under Profile → My games.']))}catch(e){stErr(e)}}).catch(e=>{stErr(e,'Prolog-Konten');try{hjToast(stT(['Konto nicht gespeichert. Später im Profil erneut versuchen.','Account not saved. Try again later in your profile.']))}catch(x){stErr(x)}})}catch(e){stErr(e)}}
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
 // Hinweis dort, wo Platz ist: unter dem Ziel, bei Platzmangel oder unterer Navigation darüber; Position begrenzt,
 // Text bei Bedarf intern scrollbar, „Weiter“ und „Überspringen“ stets sichtbar. Neu bei Größenänderung und Schrittwechsel.
 const place=()=>{const d=$('hjpspot');if(!d||!d.__tg)return;const tg=d.__tg,tip=d.querySelector('.hjptip'),hole=d.querySelector('.hjphole');
  const vv=window.visualViewport,vh=vv?vv.height:innerHeight,top0=vv?vv.offsetTop:0,m=8,gap=14,pad=6,r=tg.getBoundingClientRect();
  hole.style.setProperty('--ui-left',(r.left-pad)+'px');hole.style.setProperty('--ui-top',(r.top-pad)+'px');hole.style.setProperty('--ui-width',(r.width+2*pad)+'px');hole.style.setProperty('--ui-height',(r.height+2*pad)+'px');
  tip.style.removeProperty('--hjp-max');const below=top0+vh-m-(r.bottom+gap),above=r.top-gap-(top0+m);
  let h=tip.offsetHeight;const up=h>below&&above>below||r.top>top0+vh/2;const room=Math.max(120,up?above:below);
  if(h>room){tip.style.setProperty('--hjp-max',room+'px');h=tip.offsetHeight}
  let y=up?r.top-gap-h:r.bottom+gap;y=Math.max(top0+m,Math.min(y,top0+vh-m-h));tip.style.setProperty('--ui-top',y+'px');tip.classList.toggle('up',up)};
 const show=()=>{const old=$('hjpspot');if(old)old.remove();const [tab,txt]=steps[k];
  let tg=document.querySelector(sc.spot);if(tab){const b=document.querySelector(`#sw [data-v="${tab}"]`);if(b)tg=b}
  if(!tg||!tg.offsetParent){hjProFree();HJP.i++;hjProShow();return}
  tg.scrollIntoView({block:'nearest'});
  const d=document.createElement('div');d.id='hjpspot';d.className='hjpspot';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','hjpspot-t');d.__tg=tg;
  const last=k==steps.length-1,S=hjProScenes();
  d.innerHTML=`<div class="hjphole" data-ui="left top width height"></div>
   <div class="hjptip" data-ui="top"><div class="hjptb"><span class="hjptav"${hjAv('gustav')}></span><div class="hjpttx"><small id="hjpspot-t">${esc(sc.t)} · ${k+1}/${steps.length}</small><div class="hjptxt" aria-live="polite"><p>${txt}</p></div>
   <div class="hjptbt"><button class="btn" id="hjpsk2">${hjProT('Überspringen','Skip')}</button><button class="btn pri" id="hjpn2">${last?hjProT('Weiter ›','Next ›'):hjProT('Und weiter ›','Go on ›')}</button></div>
   <div class="hjpdots">${S.map((_,q)=>`<i class="${q==HJP.i?'on':q<HJP.i?'ok':''}"></i>`).join('')}</div></div></div></div>`;
  document.body.appendChild(d);place();
  // Hervorgehobenen Reiter sichtbar lassen (nicht inert), aber nicht bedienbar machen: Klicks gehen an die Überlagerung.
  $('hjpsk2').onclick=()=>{hjProClose(true);hjRender()};
  $('hjpn2').onclick=()=>{if(++k<steps.length)show();else{hjProFree();d.remove();HJP.i++;hjProShow()}};
  hjProTrap(d,$('hjpn2'),()=>$('hjpsk2').click());
  const re=()=>requestAnimationFrame(place);window.addEventListener('resize',re);try{window.visualViewport&&visualViewport.addEventListener('resize',re)}catch(e){stErr(e)}
  const prev=HJP.free;HJP.free=()=>{window.removeEventListener('resize',re);try{window.visualViewport&&visualViewport.removeEventListener('resize',re)}catch(e){stErr(e)}if(prev)prev()}};
 show();
}

function hjRender(){JourneyAtlas.unmount();try{hjBackHide()}catch(e){}
 if(view=='held'&&!HJ.open&&!HJ.s.pro&&!Object.keys(HJ.s.done||{}).length&&!$('hjpro')&&!$('hjpspot')){setTimeout(()=>{if(view=='held'&&!HJ.s.pro&&!$('hjpro'))hjProlog(0)},300)}
 const el=$('hview');if(!el)return;
 const focused=el.querySelector('[data-mg]:focus')?.dataset.mg
 const restore=()=>{if(focused)el.querySelector('[data-mg="'+focused+'"]')?.focus({preventScroll:true})}
 if(HJ.mgIntro&&MG[HJ.mgIntro]){nbIntro(el,HJ.mgIntro);return}
 HJ.mgIntro=null
 if(HJ.open){
  const chapter=HCH.find(c=>c.id==HJ.open)||(typeof HSIDE!='undefined'?HSIDE.find(c=>c.id==HJ.open):null)
  hjRenderCh(el,chapter)
  if(chapter)nbList(el,chapter.id)
  restore()
  return
 }
 hjOverview(el)
 restore()
}
function hjBind(el){
 el.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})});
 el.querySelectorAll('[data-hjrow]').forEach(b=>b.onclick=()=>{const i=+b.dataset.hjrow;HJ.det=HJ.det===i?null:i;const x=$('hjboard');if(x){x.innerHTML=hjBoardHTML();hjBind(x)}});
}
function hjRenderCh(el,c){
 if(!c){HJ.open=null;hjRender();return}
 const a=c.side?hjSideActive(c):hjActive();let h=`<button class="btn hjback" id="hjback">${esc(HJ.diary?T('journey.diary'):ls.get('ot-journey-view')==='classic'?T('journey.chapters'):HJT('back'))}</button>${hjImg(c.steps[0].k,c.ico,c.g,'big')}<p class="hjact">${esc(HL(c,'act'))} · ${c.side?esc(hjSideLbl(c)):HJT('chapter')+' '+(HCH.indexOf(c)+1)}</p><h2 class="hjtitle">${esc(HL(c,'t'))}</h2>`;
 c.steps.forEach(s=>{const done=HJ.s.done[s.k],cur=a&&a.k==s.k,show=cur||HJ.read==s.k,m=hjMentor(s.m);
  if(!done&&!cur){h+=`<div class="hjsc lock"><b>${icon('lock')} ${esc(HL(s,'t'))}</b></div>`;return}
  h+=`<div class="hjsc${cur?' cur':''}"><button class="hjsct" data-hjread="${s.k}"><b>${done?'✓ ':''}${esc(HL(s,'t'))}</b>${s.task.type=='duel'&&done?hjStars(HJ.s.stars[s.k]):''}<span>${show?'▴':'▾'}</span></button>`;
  if(show){if(s!==c.steps[0])h+=`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`;h+=HL(s,'story').map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join('');
   if(done){const o=s.outOther&&['loss','draw'].includes(HJ.s.res[s.k])?HL(s,'outOther'):s.task.need=='face'&&HJ.s.res[s.k]=='loss'?HL(s,'outLose'):HL(s,'out');if(o)h+=`<p class="hjp hjout">${hjNm(esc(o))}</p>`;
    if(s.task.type=='duel'&&s.task.need!='face'&&!HJ.s.skip[s.k]&&(HJ.s.stars[s.k]||0)<3){const de=HJ_DE();h+=`<div class="hjagain"><button class="btn" data-hjagain="${s.k}">↻ ${de?'Nochmal':'Again'}</button><small>${de?'3 Sterne: gewinnen · ohne den Trainer zu fragen · ohne Patzer (Trainer an). Dein Bestwert zählt.':'3 stars: win · without asking the coach · no blunders (coach on). Your best counts.'}</small></div>`}}
   if(cur){const t=s.task,pr=hjProg(s);let btn='',rq='';
    if(t.type=='duel'){const b=allOpp().find(x=>x.id==t.bot)||{};const R=hjReq(s);
     if(R){rq=R.miss.length?`<p class="hint hjreq">${esc(HJT('req',{m:m.n,l:R.miss.join(', ')}))}</p>`:R.unk==R.all?`<p class="hint">${esc(HJT('requnk'))}</p>`:`<p class="hint">${icon('check')} ${esc(HJT('reqok'))}</p>`}
     btn=`<button class="btn pri" data-hjduel="${s.k}">${esc(HJT('duel',{n:b.n||t.bot}))}</button>`}
    else if(t.type=='count')btn=`<div class="hjpr"><i data-ui="width" style="--ui-width:${Math.round(pr/t.n*100)}%"></i></div><small>${pr} / ${t.n}</small><button class="btn pri" data-hjgo="${t.go}">${esc(HL(t,'goT'))}</button>`;
    else btn=`<button class="btn pri" data-hjrd="${s.k}">${esc(HL(t,'btn'))}</button>`;
    h+=`<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(HL(t,'say')))}</p>${t.hint?`<p class="hint">${esc(HL(t,'hint'))}</p>`:''}${rq}<div class="cobtns hjbtns">${btn}</div></div></div>`}}
  h+='</div>'});
 if(hjChDone(c)&&!c.side){const i=HCH.indexOf(c),n=HCH[i+1];h+=n?`<button class="btn pri hjnext" data-hjch="${n.id}">${esc(HJT('nextch',{t:HL(n,'t')}))}</button>`:`<p class="hint">${esc(HJT('fin'))}</p>`}
 if(c.id==='bruecke'&&hjChDone(c)&&HJ_SEASON()){
  const winter=HSIDE.find(x=>x.id==='winter')
  if(winter&&!hjChDone(winter))h+=`<button class="btn hjnext" data-hjch="winter">${esc(HL(winter,'t'))}</button>`
 }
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
function hjMisTheme(){const s=hjMis('tac');if(!s||!s.task.th)return null;const th=s.task.th,hits=hjHits(s);return th.find(t=>!hits.some(h=>h.theme===t))||th[0]}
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
 if(g=='open'&&tk.rep===0&&tk.mode==='learn'){olStart({rep:0,count:3,stage:'see'},true);return}
 if(g=='open'&&tk.rep!=null){
  const r=REP[tk.rep],count=tk.count||ST_LEARNING.ownCount(r.line,r.side)
  const prior=ST_LEARNING.state(lmGet()[r.line.name],r.line,r.side,count)
  olStart({rep:tk.rep,count,mentor:st.m,stage:tk.count&&!prior.seen?'see':'recall'},true);return
 }
 if(g=='endspiel'&&tk.eg){const i=ENDG.findIndex(e=>e.id==tk.eg);if(i>=0){EG.i=i;ls.set('ot-egi',String(i))}}
 if(g=='open'){ls.set('ot-lsub','open');goTab('lernen');return}
 if(g==='taktik'){TC.own=null;TC.inject=null;TC.state='idle'}
 if(g=='mist'){tvGo('mist:hang');return}
 tvGo(g=='taktik'?'tac':g=='endspiel'?'end':g);
}
async function hjBoard(){if(!window.__SERVER||typeof api!='function')return;try{HJ.board=await api('/api/hero/board')}catch(e){HJ.board=null}const b=$('hjboard');if(b&&!b.hidden){b.innerHTML=hjBoardHTML();hjBind(b)}}
function hjBoardHTML(){
 const L=(HJ.board&&HJ.board.list)||null;
 if(!window.__SERVER)return`<p class="hint">${esc(HJT('rlonly'))}</p>`;
 if(!L)return`<p class="hint">${esc(HJT('load'))}</p>`;
 if(L.length<2)return`<p class="hint">${esc(HJT('alone'))}</p>`;
 return'<ol class="hjrank">'+L.map((r,i)=>{const cs=r.cur&&hjStep(r.cur),cc=cs&&HCH.find(c=>c.id==cs.ch),st=r.streak||0,c=r.cnt||{};
  const where=cs&&cc?`${HL(cc,'t')} – ${HL(cs,'t')}`:(r.ch>=HCH.length?HJT('finished'):'–');
  return`<li class="${r.me?'me':''}${HJ.det===i?' open':''}" data-hjrow="${i}"><div class="hjrl"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span>${cpNcAv(r,i)}<span class="hjrn"><b>${esc(r.name)}</b><small>${esc(r.title||HJT('appr2'))} ${r.ngp?' · ✦'+(r.ngp+1):''}${st?' · 🔥'+st:''}</small></span><span class="hjrx">${r.elo||'–'} ${HJT('elo')}${r.stars?`<small>★ ${r.stars}</small>`:''}</span></div>`+
   (HJ.det===i?`<div class="hjdet"><p><b>${esc(HJT('now'))}:</b> ${esc(where)}</p><p>${esc(HJT('stats',{t:c.tac||0,o:c.own||0,e:c.end||0,l:c.line||0}))}</p><p><b>${esc(HJT('last'))}:</b> ${esc(hjAgo(r.last))}${r.dayn!=null?` · ${esc(HJT('goalx',{n:Math.min(r.dayn,HJ_GOAL),g:HJ_GOAL}))}`:''}</p></div>`:'')+'</li>'}).join('')+'</ol>';
}
/* Die Karte und die Kapitelliste teilen Freischaltung, Fortschritt und Einstieg.
   Das Buch ist eine reine Rückschau, kein weiterer Weg zum Erwerb von XP. */
function hjOverview(el){
 const a=hjActive(),index=a?HCH.findIndex(c=>c.id===a.ch):HCH.length-1
 const progress=HCH.filter(hjChDone).length/HCH.length
 const tab=HJ.diary?'diary':ls.get('ot-journey-view','map')==='classic'?'chapters':'map'
 const title=esc(HJ.s.title||HJT('appr'))+(HJ.s.ngp?' · '+esc(HJT('ngptag',{n:HJ.s.ngp+1})):'')
 const label=esc(HL(HCH[index],'act'))+' · '+esc(HJT('chapter'))+' '+(index+1)+' / '+HCH.length
 const tabs=[['map','map'],['chapters','castle'],['diary','book']]
 let html=`<header class="jrHero"><span class="hjav"${hjAv('held')}>${esc(hjName().trim().slice(0,1))}</span>
 <div><b>${esc(hjName())}</b><small>${title}</small></div>
 <span class="jrProgress">${label}<i class="hhbar"><i data-ui="width" style="--ui-width:${progress*100}%"></i></i></span></header>
 <div class="jrTabs" role="group" aria-label="${esc(trRaw('Deine Reise'))}">
 ${tabs.map(([k,img])=>`<button type="button" aria-pressed="${k===tab}" data-journey="${k}">${icon(img)}<span>${esc(T('journey.'+k))}</span></button>`).join('')}</div>`
 if(tab==='diary')html+=hjDiary()
 else{
  if(!a)html+=`<section class="jrFinal"><p>${esc(HJT('fin'))}</p><div id="hjngp"><button class="btn pri" id="hjngpb">${esc(HJT('ngp',{n:(HJ.s.ngp||0)+2}))}</button></div></section>`
  if(tab==='map')html+='<section id="hjAtlas" class="hjAtlas"></section>'
  else html+=`<div id="hjJournal" class="hjmap">${HCH.filter(hjChOpen).reverse().map(c=>hjChapterTile(c,a)).join('')}</div>`
  const sk=HCH.find(hjCanSkip)
  if(sk)html+=`<p class="hint">${esc(HJT('canskip',{t:HL(sk,'t')}))} <button class="btn" data-hjskip="${sk.id}">${esc(HJT('skip'))}</button></p>`
 }
 el.innerHTML=html
 /* Karte und Kapitel: dieselbe Liste „Nebenabenteuer“ genau einmal unter dem Hauptinhalt */
 if(tab!=='diary')nbList(el)
 if(tab==='map')JourneyAtlas.mount()
 el.querySelectorAll('[data-journey]').forEach(b=>b.onclick=()=>{
  const selected=b.dataset.journey
  if(tab===selected)return
  HJ.diary=selected==='diary'
  if(!HJ.diary)ls.set('ot-journey-view',selected==='map'?'map':'classic')
  hjRender()
  el.querySelector('[aria-pressed="true"][data-journey]').focus({preventScroll:true})
 })
 hjImgs(el)
 hjBind(el)
 if(HJ.diary)hjDiaryBind(el)
 const skip=el.querySelector('[data-hjskip]')
 if(skip)skip.onclick=()=>hjSkip(HCH.find(c=>c.id===skip.dataset.hjskip))
 if($('hjngpb'))$('hjngpb').onclick=hjNgp
}

function hjChapterTile(c,a){
 const active=a?.ch===c.id,done=hjChDone(c)
 const stars=c.steps.reduce((n,s)=>n+(HJ.s.stars[s.k]||0),0)
 const head=esc(HL(c,'act'))+' · '+(c.side?esc(hjSideLbl(c)):esc(HJT('chapter'))+' '+(HCH.indexOf(c)+1))
 const state=done?HJT(c.steps.some(s=>HJ.s.skip[s.k])?'skipped':'done'):active&&!c.side?HJT('here'):HJT('open')
 const current=active&&!c.side
 return `<button type="button" class="hjch${current?' cur':''}${done?' done':''}" data-hjch="${c.id}">
 ${hjImg(current?a.k:c.steps[0].k,icx(c.ico),c.g,'sm')}
 <span class="hjcht"><small>${head}</small><b>${esc(HL(c,'t'))}</b>
 ${current?`<span class="jrTip"><strong>${esc(hjMentor(a.m).n)}</strong> · ${hjNm(esc(HL(a.task,'say')))}</span>
 <small>${esc(hjTaskLabel(c))}</small><strong class="jrStart">${esc(T('journey.resume'))}</strong>`:
 `<small>${esc(state)} ${stars?hjStars(stars,Math.max(3,stars)):''}</small>`}</span></button>`
}
function hjTaskLabel(c){
 return T('journey.tasks',{n:c.steps.filter(s=>HJ.s.done[s.k]).length,total:c.steps.length})
}

// Eine Zeile je gelesener Szene bleibt beim Start einer neuen Reise erhalten.
function hjEntries(){
 const entries={...HJ.s.journal}
 for(const s of HSTEPS){
  if(!HJ.s.done[s.k]||HJ.s.skip[s.k])continue
  const result=HJ.s.res[s.k]
  const won=s.task.type==='duel'&&(s.task.need==='win'||result==='win'||(s.task.need==='play'&&HJ.s.stars[s.k]>0))
  entries[s.k]={won:!!(entries[s.k]?.won||won),result}
 }
 return entries
}
function hjKnownOpenings(){
 const lm=lmGet()
 return REP.filter(r=>ST_LEARNING.sections(r.line,r.side).every(n=>
  ST_LEARNING.state(lm[r.line.name],r.line,r.side,n).days?.length>=2))
}
function hjKnowledge(){
 const end=egRes()
 const skills=[
  ...hjKnownOpenings().map(r=>['book',trRaw(r.line.name)]),
  ...ENDG.filter(e=>end[e.id]?.help===false).map(e=>['rook',trRaw(e.t)]),
  ...HJ_MOT.filter(([id])=>hjThN(id)>0).map(([id])=>['puzzle',tvTheme(id)])
 ]
 if(!skills.length)return ''
 return `<h3 class="gl-h">${esc(T('journey.learned'))}</h3><div class="jrKnowledge">${skills.map(([i,t])=>`<span>${icon(i)} ${esc(t)}</span>`).join('')}</div>`
}
function hjDiary(){
 const entries=hjEntries(),seen=HSTEPS.filter(s=>entries[s.k])
 const people=new Set(['gustav']),wins=new Set()
 for(const s of seen){
  people.add(s.m)
  if(s.task.bot)people.add(s.task.bot)
  if(entries[s.k].won)wins.add(s.task.bot)
 }
 const active=hjActive()
 if(active)people.add(active.m)
 const stamp=id=>{
  const p=COACHES.find(c=>c.id===id)||CHARS.find(c=>c.id===id)
  const name=esc(p?.n||id)
  return `<span class="jrPerson"><span class="hjav"${hjAv(id)}>${HJ_PORT.includes(id)?'':esc(p?.e||'♟')}</span>${name}${wins.has(id)?`<span class="jrWon">${icon('trophy')} ${esc(T('journey.won'))}</span>`:''}</span>`
 }
 const crests=tvLearningGoals().filter(g=>g.best)
 tvRecordCrests(crests)
 const badges=HJ.s.badges||[]
 const chapters=[...HCH,...HSIDE].map(c=>{
  const parts=c.steps.filter(s=>entries[s.k])
  if(!parts.length)return ''
  return `<section class="jrPage"><h3>${esc(HL(c,'t'))}</h3>${parts.map(s=>`<button data-memory="${s.k}"><img loading="lazy" alt="" src="${esc(HJ_IMG+s.k)}.jpg"><span>${esc(HL(s,'t'))}</span>${icon('book')}</button>`).join('')}</section>`
 }).join('')
 return `<article class="jrBook">
 <div class="jrFront"><h2>${esc(T('journey.diary'))}</h2><button class="btn sm" id="hjprolb">${icon('book')} ${esc(hjProT('Prolog nochmal ansehen','Watch the prologue again'))}</button></div>
 <h3 class="gl-h">${esc(T('journey.people'))}</h3>
 <div class="jrPeople">${[...people].filter(Boolean).map(stamp).join('')}<button class="btn sm" id="hjfigb">${esc(HJT('figs'))}</button></div>
 ${hjKnowledge()}
 ${crests.length||badges.length?`<h3 class="gl-h">${esc(stT(['Wappen','Crests']))}</h3><div class="jrSeals">
 ${crests.map(g=>`<button data-crest="${g.cat}">${tvLearningCrest(g)}<span>${esc(T('tv.net.'+g.cat))} · ${esc(tvMetal(g.best))}<b>${esc(g.title)}</b></span></button>`).join('')}
 ${badges.map(b=>{
  const t=WM_T[b.type]||WM_T.play
  return `<button data-badge>${hjCrest({ico:t.ico,col:t.col,ok:true},true)}<span>${esc(b.lbl||b.wk)}<b>${esc(trRaw(wmL(b.type,0)))}</b></span></button>`
 }).join('')}</div>`:''}
 <h3 class="gl-h">${esc(T('journey.chapters'))}</h3>
 ${chapters?`<div class="jrPages">${chapters}</div>`:`<p class="hint">${esc(T('journey.empty'))}</p>`}</article>`
}
function hjDiaryBind(el){
 $('hjprolb').onclick=()=>hjProlog(0)
 $('hjfigb').onclick=()=>hjImgs(hjModal('figw',esc(HJT('figs')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}figuren.jpg"></div>`))
 el.querySelectorAll('[data-crest]').forEach(b=>b.onclick=()=>tvCrestCollection(b.dataset.crest))
 el.querySelectorAll('[data-badge]').forEach(b=>b.onclick=hjAchOpen)
 el.querySelectorAll('[data-memory]').forEach(b=>b.onclick=()=>{
  const s=hjStep(b.dataset.memory),entry=hjEntries()[s.k]
  if(!entry)return
  const outcome=s.outOther&&['loss','draw'].includes(entry.result)?'outOther':s.task.need==='face'&&entry.result==='loss'?'outLose':'out'
  const pages=[...HL(s,'story'),HL(s,outcome)].filter(Boolean)
  const w=hjModal('jrScene',esc(HL(s,'t')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`+pages.map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join(''))
  hjImgs(w)
 })
}
function hjSettings(){
 const visible=window.__SERVER?`<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub!==false?' checked':''}> ${esc(HJT('pub'))}</label>
 <label class="hjpub"><input type="checkbox" id="hjprof"${HJ.s.prof?' checked':''}> ${esc(stT(['Meine Charakterseite für andere zeigen','Show my character page to others']))}</label>`:''
 const zen=window.__NC?`<label class="hjpub"><input type="checkbox" id="jrZen"${zenAllowed()?' checked':''}> ${esc(T('menu.zen'))}</label>`:''
 hjModal('jrPrefs',esc(stT(['Einstellungen','Settings'])),`${zen}<label class="hjpub"><input type="checkbox" id="jrMotion"${ls.get('ot-journey-motion','1')==='1'?' checked':''}> ${esc(T('journey.motion'))}</label>${visible}`)
 if($('jrZen'))$('jrZen').onchange=e=>setZenAllowed(e.target.checked)
 $('jrMotion').onchange=e=>{
  ls.set('ot-journey-motion',e.target.checked?'1':'0')
  if($('hjAtlas'))$('hjAtlas').classList.toggle('still',!hjMapMotion())
 }
 for(const key of ['pub','prof']){
  const b=$('hj'+key)
  if(b)b.onchange=()=>{
   HJ.s[key]=b.checked
   hjSave()
   const board=$('hjboard')
   if(board&&!board.hidden){
    board.hidden=true
    $('tvc-cloud').setAttribute('aria-expanded','false')
   }
  }
 }
}
function hjMapMotion(){return ls.get('ot-journey-motion','1')==='1'&&fxLevel()!=='aus'}
/* ---------- Porträts und Freischaltung über die Reise ---------- */
const HJ_PORT=['held','gustav','erna','theo','fridolin','irina','lotte','ben','mira','kai','vera','turm'];
const HJ_GATE={erna:'dorf2',ben:'dorf4',theo:'bru2',mira:'bru2',kai:'fes2',fridolin:'gew2',vera:'hoe2',irina:'weg2',turm:'weg2'};
function hjGateOn(){return ls.get('ot-hjlock','1')!='0'}
function hjLocked(id){try{if(!hjGateOn())return false;const k=HJ_GATE[id];return!!k&&!HJ.s.done[k]}catch(e){return false}}
function hjLockTx(id){try{const s=hjStep(HJ_GATE[id]),c=HCH.find(x=>x.id==s.ch),i=HCH.indexOf(c)+1,last=c.steps[c.steps.length-1]===s,nm=`${HJT('chapter')} ${i} · ${HL(c,'t')}`;return HJT('lockedby',{w:last?HJT('after',{c:nm}):nm})}catch(e){return HJT('lockedby',{w:HJT('later')})}}
/* Porträt nur zeigen, wenn es geladen werden kann – sonst bleibt das Emoji */
/* Porträts liegen der App bei: ein Bild prüfen statt alle beim Start zu laden – die Bilder selbst lädt der Browser erst, wenn sie zu sehen sind */
{const i=new Image();i.onload=()=>HJ_PORT.forEach(id=>document.documentElement.classList.add('av-'+id));i.src=HJ_IMG+'p-held.jpg'}
function hjAvEl(el,id){const p=id=='schatten'?'held':id;if(el&&HJ_PORT.includes(p)){el.dataset.av=p;el.style.backgroundImage=`url(${HJ_IMG}p-${p}.jpg)`;el.style.filter=id=='schatten'?'grayscale(1) brightness(.4) contrast(1.2)':''}else if(el){delete el.dataset.av;el.style.backgroundImage='';el.style.filter=''}}
/* Mentor der aktuellen Szene berät auch im Training und im Duell */
function hjUseMentor(s){try{if(!s||!s.m||hjLocked(s.m))return;CO.id=s.m;CO.on=true;ls.set('ot-coach',CO.id);ls.set('ot-coach-on','1');coMenu();coUi()}catch(e){stErr(e)}}
function hjAv(id){const p=id=='schatten'?'held':id,cp=` data-cp="${esc(String(id))}"`;if(!HJ_PORT.includes(p))return cp;return cp+` data-av="${p}" data-ui="background-image" style="--ui-background-image:url(${HJ_IMG}p-${p}.jpg)"`}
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
 for(const k of new Set([...Object.keys(lm),...Object.keys(sl)])){const merged=ST_LEARNING.merge(lm[k],sl[k]);if(JSON.stringify(merged)!==JSON.stringify(lm[k])){lm[k]=merged;chg=true}if(JSON.stringify(merged)!==JSON.stringify(sl[k]))up=true}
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
 dorf4:{start:['Du willst also zum Turm? Dann zeig mal, was Oma Erna dir beigebracht hat.'],win:['Das Tor ist offen. Komm gut über die Brücke!'],lose:['Okay … du darfst gehen. Grüß den Meister von mir!'],
  start_en:['So you want to go to the tower? Show me what Granny Erna taught you.'],win_en:['The gate is open. Cross the bridge safely!'],lose_en:['Okay … you may go. Say hello to the master for me!']},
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
function hjSay(c,k,sub){if(sub||!['start','win','lose'].includes(k))return null;const s=hjDuelCtx();if(!s)return null;const d=HJ_DS[s.k];if(!d)return null;if(s.k==='dorf4'&&k==='win')return [stT([d.win[0],d.win_en[0]])];const v=d[HJ_DE()?k:k+'_en']||d[k];return v?v.map(t=>t.replace(/\{n\}/g,hjName())):null}
/* Trainer bei Spielbeginn und Spielende */
function hjCoachStart(){const s=hjDuelCtx();if(!s)return;const m=hjMentor(s.m);setTimeout(()=>{try{if(hjDuelCtx()===s&&!game.history().length)coSay(hjNm(HL(s.task,'say')),'',[],{force:true})}catch(e){stErr(e)}},600)}
function hjCoachEnd(){const e=HJ.lastEnd;HJ.lastEnd=null;if(!e)return'';if(e.s.k==='dorf4'&&!e.won)return stT(['Das Tor ist offen. Komm gut über die Brücke!','The gate is open. Cross the bridge safely!']);const M=HJ_MS[e.s.m];if(!M)return'';return hjFillM(hjI(e.won?M.w:M.l),e.s,0)}
/* Training aus der Geschichte: Fortschritt im Ton des Mentors */
function hjTrainSay(m){try{const k=HJ.train;if(!k)return'';const s=hjStep(k);if(!s||s.task.type!='count'||s.task.m!=m)return'';const M=HJ_MS[s.m];if(!M)return'';
 if(HJ.s.done[k]){HJ.train=null;return hjFillM(hjI(M.d),s,0)}const left=s.task.n-(hjProg(s)||0);return hjFillM(hjI(M.p),s,left)}catch(e){return''}}
/* Für die KI-Fragen an den Trainer */
function hjAiCtx(){try{const s=hjDuelCtx()||(HJ.train&&hjStep(HJ.train));if(!s)return'';const c=HCH.find(x=>x.id==s.ch);
 return `\n--- Heldenreise ---\nDer Spieler ist auf der Heldenreise: Kapitel „${c.t}“, Szene „${s.t}“${hjBossOf(s)?`, Gegner ${hjBossOf(s)}`:''}. Ort: ${HJ_PLACE[s.ch][0]}. Du bist in dieser Geschichte sein Mentor. Beziehe dich in einem kurzen Halbsatz auf die Geschichte, bleib aber sachlich beim Schach.`}catch(e){return''}}
/* ================= Weekly Mission, Errungenschaften, Gegner-Steckbrief ================= */
const WM_T={
 hang:{ico:'🛡️',col:[ART.amber60b,ART.amber33],de:['Figurenretter','Rette {n}-mal eine angegriffene Figur.','Letzte Woche hast du {c}-mal eine Figur hängen lassen.','Typisch um {e}: Figuren bleiben ungedeckt stehen.'],en:['Piece Saver','Save an attacked piece {n} times.','Last week you left a piece hanging {c} times.','Typical around {e}: pieces are left undefended.']},
 mated:{ico:'🏰',col:[ART.sky62,ART.sky29],de:['Königswächter','Wehre {n}-mal eine Mattdrohung ab.','Letzte Woche hast du {c}-mal eine Mattdrohung übersehen.','Typisch um {e}: Mattdrohungen werden übersehen.'],en:['King’s Guard','Parry a mate threat {n} times.','Last week you missed a mate threat {c} times.','Typical around {e}: mate threats are missed.']},
 mate:{ico:'👑',col:[ART.amber55b,ART.amber27b],de:['Mattjäger','Setze {n}-mal matt.','Letzte Woche hast du {c}-mal ein Matt verpasst.','Typisch um {e}: Mattchancen werden nicht genutzt.'],en:['Mate Hunter','Deliver mate {n} times.','Last week you missed a mate {c} times.','Typical around {e}: mating chances are missed.']},
 other:{ico:'⚔️',col:[ART.red59,ART.red28],de:['Taktiker','Schlage {n}-mal eine ungedeckte Figur.','Letzte Woche hast du {c}-mal eine taktische Chance übersehen.','Typisch um {e}: Geschenkte Figuren werden nicht genommen.'],en:['Tactician','Win an undefended piece {n} times.','Last week you missed a tactical chance {c} times.','Typical around {e}: free pieces are not taken.']},
 dev:{ico:'🐎',col:[ART.amber56,ART.amber25],de:['Entwickler','Entwickle in {n} Partien bis zum 10. Zug mindestens drei Leichtfiguren.','Letzte Woche kamen deine Figuren zu langsam ins Spiel.','Typisch um {e}: Figuren bleiben zu lange zu Hause.'],en:['Developer','In {n} games, develop at least three minor pieces by move 10.','Last week your pieces came out too slowly.','Typical around {e}: pieces stay home too long.']},
 castle:{ico:'🏯',col:[ART.blue66,ART.blue30],de:['Burgherr','Rochiere in {n} Partien spätestens im 12. Zug.','Letzte Woche stand dein König zu lange in der Mitte.','Typisch um {e}: Der König bleibt in der Mitte stehen.'],en:['Castle Lord','Castle by move 12 in {n} games.','Last week your king stayed in the centre too long.','Typical around {e}: the king stays in the centre.']},
 fork:{ico:'🍴',col:[ART.teal57,ART.sky24],de:['Gabelmeister','Greife {n}-mal mit einem Zug zwei wertvolle Figuren gleichzeitig an.','Letzte Woche hast du {c}-mal eine Doppeldrohung verpasst.','Typisch um {e}: Doppelangriffe werden übersehen.'],en:['Fork Master','Attack two valuable pieces with one move {n} times.','Last week you missed a double attack {c} times.','Typical around {e}: double attacks are overlooked.']},
 endg:{ico:'♚',col:[ART.sky62b,ART.sky29b],de:['Endspiel-Profi','Spiele {n} Endspiele zu Ende – in Partien oder im Endspiel-Training.','Letzte Woche gingen Partien im Endspiel verloren.','Typisch um {e}: Gute Stellungen werden im Endspiel verschenkt.'],en:['Endgame Pro','Play {n} endgames to the end – in games or endgame training.','Last week games slipped away in the endgame.','Typical around {e}: good positions are thrown away in the endgame.']},
 clean:{ico:'✨',col:[ART.gold57,ART.gold24],de:['Saubermann','Spiele {n} Partien ohne eine Figur hängen zu lassen.','Letzte Woche hast du {c}-mal eine Figur eingestellt.','Typisch um {e}: Eine einzige eingestellte Figur entscheidet die Partie.'],en:['Clean Sheet','Play {n} games without leaving a piece hanging.','Last week you dropped a piece {c} times.','Typical around {e}: a single dropped piece decides the game.']},
 play:{ico:'♟️',col:[ART.leaf61,ART.leaf29],de:['Spieler','Spiele {n} Partien zu Ende.','Letzte Woche gab es kaum analysierte Partien – diese Woche wird gespielt.'],en:['Player','Finish {n} games.','Hardly any analysed games last week – this week is for playing.']}};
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
 ['line','open','📚',[ART.amber57b,ART.amber24],'Linienläufer','Line runner','Spiele Eröffnungs-Linien aus deinem Repertoire unter „Trainieren“ bis zum Ende durch. Alle 10 Linien gibt es eine Stufe mehr.','Play repertoire lines to the end under “Learn”. Every 10 lines earns another level.',10,()=>(HJ.s.cnt||{}).line||0],
 ['castle','open','🏯',[ART.blue66,ART.blue30],'Burgherr','Castle lord','Rochiere in einer Partie spätestens im 12. Zug – so steht dein König früh sicher. Alle 5 Partien eine Stufe.','Castle by move 12 in a game. Every 5 games a level.',5,()=>hjAcN('castle')],
 ['konter','mid','↩️',[ART.red60,ART.red27],'Konterkönig','Counter king','Schlage sofort auf dem Feld zurück, auf dem der Gegner gerade geschlagen hat – das Brett wird rot. Alle 5 Konter eine Stufe.','Recapture immediately on the square your opponent just captured on. Every 5 a level.',5,()=>hjAcN('konter')],
 ['q_b','mid','❗',[ART.leaf57,ART.pine24],'Scharfschütze','Sharpshooter','Ein Schlag, den Stockfish mit „!“ bewertet: der beste Zug und deutlich besser als alles andere. Alle 10 eine Stufe.','A capture Stockfish rates “!”. Every 10 a level.',10,()=>hjAcN('q_b')],
 ['q_bb','mid','‼️',[ART.pine58,ART.teal17],'Geniestreich','Stroke of genius','Ein brillanter Schlag „!!“: Du gibst Material her und stehst trotzdem besser – oder setzt mit dem Schlag matt. Jeder einzelne zählt.','A brilliant capture “!!”: you give up material and are still better. Every single one counts.',1,()=>hjAcN('q_bb')],
 ['end','end','♜',[ART.sky62b,ART.sky29b],'Endspiel-Profi','Endgame pro','Spiele Endspiele im Training sauber zu Ende. Alle 10 eine Stufe.','Finish endgame drills cleanly. Every 10 a level.',10,()=>(HJ.s.cnt||{}).end||0],
 ['promo','end','👸',[ART.amber55b,ART.amber24b],'Bauer wird Dame','Pawn to queen','Wandle in einer Partie einen Bauern um. Alle 3 Umwandlungen eine Stufe.','Promote a pawn in a game. Every 3 a level.',3,()=>hjAcN('promo')],
 ['tac','tac','🧩',[ART.teal57b,ART.teal24],'Rätselknacker','Puzzle cracker','Löse Taktik-Aufgaben. Alle 50 eine Stufe.','Solve tactics puzzles. Every 50 a level.',50,()=>((HJ.s.cnt||{}).tac||0)+((HJ.s.cnt||{}).own||0)],
 ['daily','tac','🌅',[ART.amber57bb,ART.amber30],'Früher Vogel','Early bird','Löse das Tagesrätsel – für alle in deiner Cloud dasselbe. Alle 7 eine Stufe.','Solve the daily puzzle. Every 7 a level.',7,()=>hjAcN('daily')],
 ['clean','safe','✨',[ART.gold57,ART.gold24],'Saubere Weste','Clean sheet','Spiele eine Partie (ab 10 Zügen), ohne eine Figur hängen zu lassen. Alle 3 Partien eine Stufe.','Play a game (10+ moves) without leaving a piece hanging. Every 3 a level.',3,()=>hjAcN('clean')],
 ['q_xx','safe','🙈',[ART.grey64,ART.grey29],'Patzer-Sammler','Blunder collector','Jeder Meister hat gepatzt. Diese Errungenschaft zählt deine „??“-Schläge – nicht als Strafe, sondern als Beweis, dass du spielst. Alle 10 eine Stufe.','Every master has blundered. Counts your “??” captures. Every 10 a level.',10,()=>hjAcN('q_xx')],
 ['dramaLoss','safe','🎭',[ART.indigo56,ART.indigo22],'Drama-Queen','Drama queen','Deine Dame oder dein Turm ist in einer Drama-Szene gefallen. Leiden gehört dazu. Alle 3 eine Stufe.','Your queen or rook fell in a drama scene. Every 3 a level.',3,()=>hjAcN('dramaLoss')],
 ['dramaWin','tac','🗡️',[ART.pink58,ART.pink29],'Damenjäger','Queen hunter','Du hast dem Gegner mit einem starken Schlag die Dame abgenommen – er hat seine letzten Worte gesprochen. Jede zählt.','You took the opponent’s queen with a strong capture. Each one counts.',1,()=>hjAcN('dramaWin')],
 ['win','game','🏆',[ART.amber55b,ART.amber24b],'Sieger','Winner','Gewinne Partien gegen deine Gegner. Alle 10 Siege eine Stufe.','Win games against your opponents. Every 10 wins a level.',10,()=>hjAcN('win')],
 ['upset','game','🪨',[ART.amber60bb,ART.amber22],'Riesentöter','Giant slayer','Besiege einen Gegner, der mindestens 200 Elo stärker ist als du. Jeder Sieg zählt.','Beat an opponent at least 200 Elo stronger. Each win counts.',1,()=>hjAcN('upset')],
 ['draw','game','🤝',[ART.sky62b,ART.sky29b],'Friedensstifter','Peacemaker','Spiele Remis. Alle 5 eine Stufe.','Draw games. Every 5 a level.',5,()=>hjAcN('draw')],
 ['loss','game','🌱',[ART.lime55,ART.lime24],'Steh wieder auf','Get back up','Jede Niederlage ist eine Lektion. Alle 10 Niederlagen eine Stufe – Hauptsache, du spielst weiter.','Every loss is a lesson. Every 10 a level.',10,()=>hjAcN('loss')],
 ['fast','game','⚡',[ART.amber55bb,ART.amber28],'Blitzsieg','Lightning win','Gewinne in höchstens 25 Zügen. Alle 3 eine Stufe.','Win in 25 moves or fewer. Every 3 a level.',3,()=>hjAcN('fast')],
 ['long','game','🏃',[ART.blue66,ART.blue30],'Marathon','Marathon','Spiele eine Partie mit mindestens 60 Zügen. Alle 3 eine Stufe.','Play a game of 60+ moves. Every 3 a level.',3,()=>hjAcN('long')],
 ['mate_p','game','♟',[ART.grey68,ART.grey26b],'Bauernmatt','Pawn mate','Setze mit einem Bauernzug matt – selten und wunderschön.','Deliver mate with a pawn move.',1,()=>hjAcN('mate_p')],
 ['mate_n','game','♞',[ART.grey68,ART.grey26b],'Springermatt','Knight mate','Setze mit dem Springer matt.','Deliver mate with a knight.',1,()=>hjAcN('mate_n')],
 ['mate_b','game','♝',[ART.grey68,ART.grey26b],'Läufermatt','Bishop mate','Setze mit dem Läufer matt.','Deliver mate with a bishop.',1,()=>hjAcN('mate_b')],
 ['mate_r','game','♜',[ART.grey68,ART.grey26b],'Turmmatt','Rook mate','Setze mit dem Turm matt.','Deliver mate with a rook.',1,()=>hjAcN('mate_r')],
 ['mate_q','game','♛',[ART.grey68,ART.grey26b],'Damenmatt','Queen mate','Setze mit der Dame matt.','Deliver mate with the queen.',1,()=>hjAcN('mate_q')],
 ['mate_k','game','♚',[ART.amber55b,ART.amber24b],'Königsmatt','King mate','Setze matt, indem dein König zieht – eine echte Rarität (meist per Abzugsschach oder Rochade).','Deliver mate with a king move – a real rarity.',1,()=>hjAcN('mate_k')],
 ['share','social','✉️',[ART.amber57b,ART.amber24],'Rätselbote','Puzzle messenger','Schicke Freunden eine Stellung als „Löse meine Stellung“. Alle 5 eine Stufe.','Send friends a “solve my position” puzzle. Every 5 a level.',5,()=>hjAcN('share')],
 ['crest','social','🛡️',[ART.lime62,ART.lime24b],'Wappenträger','Crest bearer','Schaffe eine Weekly Mission – jede Woche gibt es ein neues Wappen.','Complete a weekly mission – a new crest every week.',1,()=>(HJ.s.badges||[]).length]];
const HJ_CAT={open:['Eröffnung','Opening'],mid:['Mittelspiel','Middlegame'],end:['Endspiel','Endgame'],tac:['Taktik','Tactics'],safe:['Sicherheit','Safety'],game:['Partien','Games'],social:['Gemeinsam','Together'],story:['Reise und Meilensteine','Journey and milestones'],opp:['Siege gegen Gegner','Wins against opponents']};
function hjAch(){const S=HJ.s,de=HJ_DE(),A=[];
 HJ_RA.forEach(([id,cat,ico,col,td,te,xd,xe,step,src])=>{const c=src()||0,n=Math.floor(c/step);A.push({id,cat,ico,col,t:de?td:te,info:de?xd:xe,n,c,step,ok:n>0,p:step>1?c%step/step:0,d:n?(step>1?`${c%step} / ${step} ${de?'zur nächsten Stufe':'to next level'}`:(de?'erreicht':'earned')):(step>1?`${c} / ${step}`:(de?'noch offen':'not yet'))})});
 HJ_MOT.forEach(([k,n,ico,dt,de1,en1])=>{const c=hjThN(k),t=Math.floor(c/n);A.push({id:'mot_'+k,cat:'tac',ico,t:de?de1:en1,info:de?`Löse ${n} Aufgaben zum Motiv „${dt[0]}“ ohne Hilfe. Jede weitere ${n} gibt eine Stufe mehr.`:`Solve ${n} ${dt[1]} puzzles without help. Every ${n} more is another level.`,n:t,c,step:n,ok:t>0,p:c%n/n,d:`${c%n} / ${n} ${de?dt[0]:dt[1]}`,col:[ART.sky64,ART.sky25]})});
 HSTEPS.filter(s=>s.reward&&s.task.need!='face').forEach(s=>{const ch=HCH.find(c=>c.id==s.ch);A.push({id:'st_'+s.k,cat:'story',ico:ch.ico,t:HL(s,'reward'),info:(de?'Kapitel der Heldenreise: ':'Journey chapter: ')+HL(ch,'t'),d:HL(ch,'t'),ok:!!S.done[s.k]&&!S.skip[s.k],n:S.done[s.k]&&!S.skip[s.k]?1:0,col:[ART.amber57b,ART.amber24]})});
 A.push({id:'master',cat:'story',ico:'🏆',t:de?'Meister':'Master',info:de?'Besiege Turmalin im Turm oder spiele Remis gegen ihn.':'Beat or draw Turmalin.',d:de?'Turmalin geschlagen oder Remis':'Beat or drew Turmalin',ok:!!(S.res&&['win','draw'].includes(S.res.turm2)),n:S.res&&['win','draw'].includes(S.res.turm2)?1:0,col:[ART.amber55b,ART.amber24b]});
 const st=Math.max(S.bestStreak||0,hjStreak());[[7,'🔥'],[30,'☄️']].forEach(([n,i])=>A.push({id:'streak'+n,cat:'story',ico:i,t:de?`${n} Tage Serie`:`${n}-day streak`,info:de?`Schaffe dein Tagesziel (${HJ_GOAL} Aufgaben) an ${n} Tagen in Folge.`:`Reach your daily goal on ${n} days in a row.`,d:`${Math.min(st,n)} / ${n}`,ok:st>=n,n:st>=n?1:0,col:[ART.amber57bb,ART.amber30]}));
 [[1000,'⭐'],[1500,'🌟'],[2000,'💫']].forEach(([n,i])=>A.push({id:'elo'+n,cat:'story',ico:i,t:'Elo '+n,info:de?`Erreiche ${n} Elo in Partien gegen deine Gegner in der App.`:`Reach ${n} Elo in games against the app's opponents.`,d:`${HJ.s.eloBest||HJ.s.elo||0} / ${n}`,ok:(HJ.s.eloBest||0)>=n,n:(HJ.s.eloBest||0)>=n?1:0,col:[ART.blue69,ART.blue33]}));
 CHARS.filter(c=>!c.hid).forEach(c=>{const o=(S.opp||{})[c.id],w=o?(o.w||0):0;A.push({id:'opp_'+c.id,cat:'opp',av:c.id,ico:c.e,t:(de?'Sieg gegen ':'Win vs ')+c.n,info:(de?`Gewinne eine Partie gegen ${c.n} (≈ ${c.elo}). Jeder weitere Sieg zählt mit.`:`Win a game against ${c.n} (≈ ${c.elo}). Every further win counts.`),d:'≈ '+c.elo,ok:w>0,n:typeof w=='number'?w:(w?1:0),col:[ART.amber60bb,ART.amber22]})});
 {const G=S.gt||{},w=Object.keys(G).filter(k=>G[k].win);A.push({id:'gtwin',cat:'story',ico:'🎯',t:stT(['Gut vorbereitet','Well prepared']),info:stT(['Bereite dich mit dem Gegner-Training auf einen Gegner vor und gewinne danach gegen ihn.','Prepare for an opponent with opponent training and then beat them.']),d:w.length?w.map(k=>(CHARS.find(c=>c.id==k)||{n:k}).n).join(', '):'–',ok:w.length>0,n:w.length,col:[ART.sky60b,ART.sky29bb]})}
 if(typeof MG!='undefined')MG_IDS.forEach(id=>{const g=MG[id],o=(S.mg||{})[id]||{},w=o.w||0,st=o.st||0;A.push({id:'mg_'+id,cat:'story',ico:{bauern:'♟️',wuerfel:'✨',huegel:'👑',vorteil:'🎯',ueberleben:'🛡️'}[id],t:stT(g.t),info:stT(['Gewinne das Minispiel „{t}“ auf deiner Reise. Drei Sterne gibt es für einen schnellen Sieg gegen einen Gegner ab 900.','Win the mini game “{t}” on your journey. A quick win against an opponent rated 900+ earns three stars.']).replace('{t}',stT(g.t)),d:'★'.repeat(st)+'☆'.repeat(3-st),ok:w>0,n:w,col:[ART.lime55,ART.lime24bb]})});
 return A}
function hjAchCheck(){const seen=HJ.s.acSeen=HJ.s.acSeen||{},de=HJ_DE();let first=!Object.keys(seen).length;
 hjAch().forEach(a=>{const was=seen[a.id]||0;if(a.n>was){if(!first)hjToast('🏅 '+(de?'Errungenschaft: ':'Achievement: ')+a.t+(a.n>1?' ×'+a.n:''),'');seen[a.id]=a.n}});hjSave()}
function hjCrest(o,small){const g='g'+Math.random().toString(36).slice(2,8),c=o.ok?o.col:[ART.grey54,ART.grey23];
 return`<svg viewBox="0 0 100 116" class="crest${o.ok?'':' off'}${small?' sm':''}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M50 4 L92 18 V58 C92 84 72 102 50 112 C28 102 8 84 8 58 V18 Z" fill="url(#${g})" stroke="var(--art-grey100a102)" stroke-width="2"/><path d="M50 12 L84 23 V58 C84 79 68 94 50 103 C32 94 16 79 16 58 V23 Z" fill="none" stroke="var(--art-grey100a51)" stroke-width="1.5"/>${o.wk?`<rect x="14" y="80" width="72" height="16" rx="4" fill="var(--art-grey0a102)"/><text x="50" y="92" text-anchor="middle" font-size="${o.lbl?9:11}" font-weight="700" fill="var(--art-white)" font-family="system-ui">${o.lbl||((HJ_DE()?'KW ':'W')+(+o.wk.split('-W')[1]))}</text>`:''}${(()=>{const n=o.ok?(o.symbol||EMO[o.ico]||EMO[String(o.ico).replace(/\ufe0f/g,'')]):'lock',y=o.wk?54:56;return n?icIn(n,50,y,40):`<text x="50" y="${o.wk?62:66}" text-anchor="middle" font-size="34" font-family="system-ui">${o.ico}</text>`})()}</svg>`}
/* Abzeichen für Errungenschaften: Medaille mit Stufenring (Bronze ab 1, Silber ab 3, Gold ab 10), Bereichsfarbe und Linien-Icon */
function hjBadge(a,small){const g='b'+Math.random().toString(36).slice(2,8),n=a.n||0,ok=n>0,c=ok?a.col:[ART.grey60,ART.grey29];
 const ring=!ok?[ART.grey79,ART.grey56]:n>=10?[ART.gold72,ART.amber38]:n>=3?[ART.sky95,ART.grey64b]:[ART.amber72,ART.amber39];
 const ic=ok?(EMO[a.ico]||EMO[String(a.ico||'').replace(/️/g,'')]):'lock';
 const inner=a.av&&ok&&HJ_PORT.includes(a.av)?`<clipPath id="${g}c"><circle cx="50" cy="50" r="33"/></clipPath><image href="${HJ_IMG}p-${a.av}.jpg" x="17" y="17" width="66" height="66" clip-path="url(#${g}c)" preserveAspectRatio="xMidYMid slice"/>`
  :ic?icIn(ic,50,50,38):`<text x="50" y="62" text-anchor="middle" font-size="32" font-family="system-ui">${esc(String(a.ico||''))}</text>`;
 return`<svg viewBox="0 0 100 100" class="medal${ok?'':' off'}${small?' sm':''}" aria-hidden="true"><defs><linearGradient id="${g}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ring[0]}"/><stop offset="1" stop-color="${ring[1]}"/></linearGradient><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
<circle cx="50" cy="50" r="47" fill="url(#${g}r)"/><circle cx="50" cy="50" r="40" fill="url(#${g})"/><circle cx="50" cy="50" r="36" fill="none" stroke="var(--art-grey100a56)" stroke-width="1.5"/>${inner}
${n>1?`<g><circle cx="80" cy="80" r="15" fill="${ring[1]}" stroke="var(--art-white)" stroke-width="3"/><text x="80" y="85.5" text-anchor="middle" font-size="${n>99?11:15}" font-weight="700" fill="var(--art-white)" font-family="system-ui">${n>99?'99+':n}</text></g>`:''}</svg>`}
/* ---------- Kacheln auf der Trainerseite ---------- */
function wmWeekStreak(){const B=(HJ.s.badges||[]).map(b=>b.wk);let n=0,d=Date.now()-7*HJ_DAY;for(let k=0;k<60;k++){const wk=wmKey(d);if(B.includes(wk)){n++;d-=7*HJ_DAY}else break}if(HJ.s.wm&&HJ.s.wm.done&&B.includes(HJ.s.wm.wk))n++;return n}
function wmMisHTML(M){const de=HJ_DE();if(!M)return`<p class="hint">${de?'Die Mission entsteht aus deinen analysierten Partien – lade die Trainerseite, sobald sie ausgewertet sind.':'The mission is built from your analysed games.'}</p>`;
 const T=WM_T[M.type]||WM_T.play,left=Math.max(0,Math.ceil((M.start+7*HJ_DAY-Date.now())/HJ_DAY)),pr=Math.round(M.p/M.target*100),co=coach(),txt=M.txt||(wmWhy(M)+' '+wmL(M.type,1).replace('{n}',M.target)),ws=wmWeekStreak();
 return`<div class="wmt wmmis${M.done?' done':''}"><div class="wmh">${hjCrest({ico:T.ico,col:T.col,ok:true,wk:M.wk},true)}<div><small>Weekly Mission · ${de?'KW':'W'} ${+M.wk.split('-W')[1]}</small><b>${esc(wmL(M.type,0))}</b><small>${M.done?(de?'Geschafft – Wappen erhalten!':'Done – crest earned!'):(de?`noch ${left} ${left==1?'Tag':'Tage'}`:`${left} day${left==1?'':'s'} left`)}${ws?` · 🛡️ ${ws} ${de?(ws==1?'Woche':'Wochen')+' in Folge':'week'+(ws==1?'':'s')+' in a row'}`:''}</small></div></div>
  <div class="cobub mini"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b><p>${esc(txt)}</p></div></div>
  <div class="hjpr"><i data-ui="width" style="--ui-width:${pr}%"></i></div><small class="wmc">${M.p} / ${M.target} · ${de?'zählt in Partien gegen Bots, importierten Partien und Puzzles':'counts in bot games, imported games and puzzles'}</small></div>`}
function wmMini(id,crest,lbl,val,sub,pr){return`<button class="tvmt" id="${id}">${crest}<span class="tvmtx"><small>${lbl}</small><b>${val}</b>${pr!=null?`<span class="tvmpr"><i data-ui="width" style="--ui-width:${pr}%"></i></span>`:''}<small>${sub}</small></span></button>`}
function wmTiles(){const el=$('tvtiles');if(!el)return;const de=HJ_DE(),M=wmEnsure(),B=HJ.s.badges||[],A=hjAch(),aok=A.filter(a=>a.ok).length;
 let h=`<p class="gl-h tvmh">${de?'Aufgaben':'Tasks'}</p>`;
 const Dg=HJ.s.day||{},dn=Dg.d==hjToday()?Dg.n:0,sn=hjStreak(),ws=wmWeekStreak();
 let m='';
 m+=wmMini('tvm-goal',hjCrest({ico:'🔥',col:[ART.amber58,ART.amber27bb],ok:sn>0||dn>0},true),HJT('goal'),`${Math.min(dn,HJ_GOAL)} / ${HJ_GOAL}`,sn?`${icon('flame')} ${sn} ${de?(sn==1?'Tag':'Tage'):(sn==1?'day':'days')}`:(de?'heute starten':'start today'),Math.round(Math.min(dn,HJ_GOAL)/HJ_GOAL*100));
 if(M){const T=WM_T[M.type]||WM_T.play;m+=wmMini('tvm-mis',hjCrest({ico:T.ico,col:T.col,ok:true,wk:M.wk},true),`Mission · ${de?'KW':'W'} ${+M.wk.split('-W')[1]}`,esc(wmL(M.type,0)),`${M.p} / ${M.target}${ws?` · 🛡️ ${ws}`:''}`,Math.round(M.p/M.target*100))}
 else m+=wmMini('tvm-mis',hjCrest({ico:'🛡️',col:[ART.blue66,ART.blue30],ok:false},true),'Weekly Mission','–',de?'entsteht bald':'coming soon');
 const D=SO.daily,I=SO.inbox;
 if(D&&D.p){const me=D.me;m+=wmMini('tvm-day',hjCrest({ico:'🧩',col:[ART.teal57b,ART.teal24],ok:true},true),de?'Tagesrätsel':'Daily puzzle',me?(me.ok?soFmt(me.ms):(de?'nicht gelöst':'not solved')):(de?'offen':'open'),D.streak?`${icon('flame')} ${D.streak} ${de?(D.streak==1?'Tag':'Tage'):(D.streak==1?'day':'days')}`:'≈ '+D.p.rating)}
 if(I){const open=(I.in||[]).filter(x=>x.res==null).length;m+=wmMini('tvm-in',hjCrest({ico:'✉️',col:[ART.amber57b,ART.amber24],ok:true},true),de?'Löse meine Stellung':'Solve my position',open?`${open} ${de?'neu':'new'}`:(de?'Freunde':'Friends'),de?'öffnen →':'open →')}
 el.innerHTML=h+`<div class="tvmini">${m}</div>`;try{tvCompact()}catch(e){stErr(e)}
 const g=$('tvm-goal');if(g)g.onclick=()=>{const best=Math.max(HJ.s.bestStreak||0,sn);hjModal('tvmw',esc(HJT('goal')),`<div class="hjgoal"><span>${HJT('goal')}: ${HJT('goalx',{n:Math.min(dn,HJ_GOAL),g:HJ_GOAL})}</span><span class="hjdots">${[...Array(HJ_GOAL)].map((x,i)=>`<i class="${i<dn?'on':''}"></i>`).join('')}</span></div>
  <table class="tvmtab"><tr><td>${icon('flame')} ${de?"Tagesziel-Serie":"Daily goal streak"}</td><td>${sn} ${de?'Tage':'days'}</td></tr><tr><td>${icon('trophy')} ${de?'Beste Serie':'Best streak'}</td><td>${best} ${de?'Tage':'days'}</td></tr><tr><td>${icon('puzzle')} ${de?'Tagesrätsel-Serie':'Daily puzzle streak'}</td><td>${(SO.daily&&SO.daily.streak)||0} ${de?'Tage':'days'}</td></tr><tr><td>${icon('shield')} ${de?'Missionen in Folge':'Missions in a row'}</td><td>${ws} ${de?'Wochen':'weeks'}</td></tr></table>
  <p class="hint">${esc(T('profile.goalHint',{g:HJ_GOAL}))}</p>`)};
 const mi=$('tvm-mis');if(mi)mi.onclick=()=>hjModal('tvmw','Weekly Mission',wmMisHTML(M));
 const dy=$('tvm-day');if(dy)dy.onclick=()=>{const w=hjModal('tvmw',de?'Tagesrätsel':'Daily puzzle',soTilesHTML().split('<button class="wmt wma" id="soinbox"')[0]);try{soBind()}catch(e){stErr(e)};w.querySelectorAll('.cobtns .btn').forEach(b=>b.addEventListener('click',()=>{w.classList.add('hide');document.body.classList.remove('modal-on')}))};
 const ib=$('tvm-in');if(ib)ib.onclick=()=>soInbox();
}
/* Gemeinsamer Dialog: Titel verknüpft, Fokus im Dialog geführt, Hintergrund gesperrt (inert),
   Escape schließt nur (bestätigt nie), beim Schließen zurück zum Auslöser – egal wie der Aufrufer ihn verbirgt. */
function hjModal(id,title,body){let w=$(id);if(!w){w=document.createElement('div');w.id=id;w.className='cedw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');document.body.appendChild(w)}
 if(w.__done)w.__done();
 const opener=document.activeElement&&document.activeElement!==document.body?document.activeElement:null;
 w.setAttribute('aria-labelledby',id+'-t');
 w.innerHTML=`<div class="ced hjmod"><div class="ced-h"><b id="${id}-t">${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button></div><div class="ced-b">${body}</div></div>`;
 const others=[...document.body.children].filter(el=>el!==w&&!el.inert);others.forEach(el=>el.inert=true);
 w.classList.remove('hide');document.body.classList.add('modal-on');
 let mo=null;const done=()=>{if(!w.__done)return;w.__done=null;if(mo)mo.disconnect();others.forEach(el=>el.inert=false);document.body.classList.remove('modal-on');w.onkeydown=null;if(opener&&opener.isConnected&&!opener.closest('.hide'))try{opener.focus()}catch(e){stErr(e)}};
 w.__done=done;
 const close=()=>{w.classList.add('hide');done()};w.__close=close;
 try{mo=new MutationObserver(()=>{if(w.classList.contains('hide'))done()});mo.observe(w,{attributes:true,attributeFilter:['class']})}catch(e){stErr(e)}
 w.querySelector('[data-x]').onclick=close;w.onclick=e=>{if(e.target===w)close()};
 w.onkeydown=e=>{if(e.key=='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.key!='Tab')return;const f=[...w.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.getClientRects().length);if(!f.length)return;
  const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}};
 // Sicherer Startpunkt: Schließen. Aufrufer dürfen den Fokus gezielt auf eine neutrale Aktion setzen, nie auf eine Löschaktion.
 try{w.querySelector('[data-x]').focus({preventScroll:true})}catch(e){stErr(e)}
 return w}
function hjAchOpen(){const de=HJ_DE(),B=HJ.s.badges||[],A=hjAch();
 let b=`<h4 class="ach-h">${de?'Wappen der Weekly Missions':'Weekly mission crests'}</h4>`;
 b+=B.length?`<div class="achg">${B.map(x=>{const T=WM_T[x.type]||WM_T.play;return`<div class="ach">${hjCrest({ico:T.ico,col:T.col,ok:true,wk:x.wk,lbl:x.lbl})}<b>${esc(wmL(x.type,0))}</b><small>${esc(x.lbl||x.wk.replace('-W',' · '+(de?'KW ':'W')))}</small></div>`}).join('')}</div>`:`<p class="hint">${de?'Noch kein Wappen – schaffe deine erste Weekly Mission.':'No crest yet – complete your first weekly mission.'}</p>`;
 const tot=A.reduce((x,a)=>x+(a.n||0),0);b=`<p class="hint">${de?`${A.filter(a=>a.ok).length} von ${A.length} freigeschaltet · insgesamt ${tot}-mal erreicht. Tippe auf eine Errungenschaft für die Erklärung.`:`${A.filter(a=>a.ok).length} of ${A.length} unlocked · ${tot} times in total. Tap one for details.`}</p>`+b;
 const grp=(h,L)=>L.length?`<h4 class="ach-h">${h} <small>${L.filter(x=>x.ok).length} / ${L.length}</small></h4><div class="achg">${L.map(a=>`<button class="ach${a.ok?'':' off'}" data-ach="${esc(a.id)}"><span class="achc">${hjBadge(a)}</span><b>${esc(a.t)}</b>${a.step>1?`<span class="achp"><i data-ui="width" style="--ui-width:${Math.round((a.p||0)*100)}%"></i></span>`:''}<small>${esc(a.d||'')}</small></button>`).join('')}</div>`:'';
 ['open','mid','end','tac','safe','game','social','story','opp'].forEach(k=>{b+=grp(HJ_CAT[k][de?0:1],A.filter(a=>a.cat==k))});
 const w=hjModal('achw',de?'Errungenschaften':'Achievements',b);
 w.querySelectorAll('[data-ach]').forEach(el=>el.onclick=()=>{const a=A.find(x=>x.id==el.dataset.ach);if(!a)return;const box=w.querySelector('.achdet')||document.createElement('div');box.className='achdet';
  box.innerHTML=`<div class="achdh"><span class="achc">${hjBadge(a)}</span><div><b>${esc(a.t)}</b><small>${a.n?(de?`${a.n}-mal erreicht`:`earned ${a.n}×`):(de?'noch nicht erreicht':'not yet earned')}${a.step>1?` · ${de?'Stufe alle':'level every'} ${a.step}`:''}</small></div><button class="btn" data-cl="1" aria-label="close">${icon('x')}</button></div><p>${esc(a.info||a.d||'')}</p>${a.step>1?`<div class="achp big"><i data-ui="width" style="--ui-width:${Math.round((a.p||0)*100)}%"></i></div><small>${esc(a.d)}</small>`:''}`;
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
  if(n){const pw=Math.round(w/n*100),pd=Math.round(d/n*100);b+=`<div class="opbar"><i class="w" data-ui="width" style="--ui-width:${pw}%"></i><i class="d" data-ui="width" style="--ui-width:${pd}%"></i><i class="l" data-ui="width" style="--ui-width:${100-pw-pd}%"></i></div>`}
  b+=`<h4 class="ach-h">${de?'Seine Lieblingseröffnungen':'Favourite openings'}</h4><div class="chips">${fav.map(x=>`<span class="chip">${esc(x)}</span>`).join('')||'–'}</div>`;
  if(Object.keys(op).length)b+=`<h4 class="ach-h">${de?'Gegen dich gespielt':'Played against you'}</h4><div class="chips">${Object.entries(op).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>`<span class="chip">${esc(k)} · ${v}</span>`).join('')}</div>`;
  if(mt){b+=`<h4 class="ach-h">${de?'Deine Fehler gegen ihn':'Your mistakes against them'}</h4>`+['hang','mated','mate','other'].map(k=>`<div class="opm"><span>${esc(T('tv.l.mot.'+k))}</span><span class="bar"><i data-ui="width" style="--ui-width:${Math.round(mot[k]/mt*100)}%"></i></span><b>${mot[k]}</b></div>`).join('')}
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
  h+=`<div class="wmt sodaily"><div class="wmh">${hjCrest({ico:'🧩',col:[ART.teal57b,ART.teal24],ok:true},true)}<div><small>${de?'Tagesrätsel':'Daily puzzle'} · ${esc(dt)} · ≈ ${D.p.rating}</small><b>${me?(me.ok?(de?'Gelöst in ':'Solved in ')+soFmt(me.ms)+(me.help?(de?' (mit Hilfe)':' (with help)'):''):(de?'Nicht gelöst':'Not solved')):(de?'Für alle in der Cloud gleich':'Same for everyone in the cloud')}</b><small>${D.streak?icon('flame')+' '+D.streak+(de?(D.streak==1?' Tag':' Tage')+' in Folge':(D.streak==1?' day':' days')+' in a row'):(de?'Jeden Tag ein neues':'A new one every day')}</small></div></div>`+
   (top.length?`<ol class="sorank">${top.map((r,i)=>`<li class="${r.me?'me':''}"><span>${['🥇','🥈','🥉'][i]}</span><b>${esc(r.name)}</b><small>${r.ok?soFmt(r.ms)+(r.help?' *':''):'✗'}</small></li>`).join('')}</ol>`:'')+
   `<div class="cobtns">${me?`<button class="btn pri" id="soreview">${de?'Nochmal ansehen':'Review again'}</button>`:`<button class="btn pri" id="sodaily">${de?'Jetzt lösen':'Solve now'}</button>`}${(D.board||[]).length>3?`<button class="btn" id="soboard">${de?'Ganze Rangliste':'Full leaderboard'}</button>`:''}</div></div>`}
 if(I){const open=(I.in||[]).filter(x=>x.res==null).length;
  h+=`<button class="wmt wma" id="soinbox"><div class="wmh">${hjCrest({ico:'✉️',col:[ART.amber57b,ART.amber24],ok:true},true)}<div><small>${de?'Löse meine Stellung':'Solve my position'}</small><b>${open?(de?`${open} ${open==1?'Rätsel wartet':'Rätsel warten'} auf dich`:`${open} puzzle${open==1?'':'s'} waiting`):(de?'Rätsel von und für Freunde':'Puzzles from and for friends')}</b><small>${de?'Öffnen →':'Open →'}</small></div></div></button>`}
 return h}
function soBind(){const a=$('sodaily');if(a)a.onclick=soDaily;const rv=$('soreview');if(rv)rv.onclick=soReview;const b=$('soboard');if(b)b.onclick=soBoard;const c=$('soinbox');if(c)c.onclick=soInbox}
function soBoard(){const de=HJ_DE(),L=(SO.daily&&SO.daily.board)||[];
 hjModal('sow',de?'Tagesrätsel – Rangliste':'Daily puzzle – leaderboard',`<ol class="hjrank">${L.map((r,i)=>`<li class="${r.me?'me':''}"><div class="hjrl"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="hjrn"><b>${esc(r.name)}</b><small>${r.streak?icon('flame')+' '+r.streak:''}</small></span><span class="hjrx">${r.ok?soFmt(r.ms):'✗'}${r.help?`<small>${de?'mit Hilfe':'with help'}</small>`:''}</span></div></li>`).join('')}</ol><p class="hint">${de?'Gewertet wird der erste Versuch des Tages. Schneller ist besser, ohne Hilfe vor mit Hilfe.':'Only the first attempt counts. Faster is better; without help ranks above with help.'}</p>`)}
function soInbox(){const de=HJ_DE(),I=SO.inbox||{in:[],sent:[]},d=ts=>new Date(ts*1000).toLocaleDateString(de?'de-DE':'en-GB');
 let b=`<h4 class="ach-h">${de?'Für dich':'For you'}</h4>`;
 b+=(I.in||[]).length?(I.in||[]).map(x=>`<div class="opg"><b>${x.res==null?'🧩':x.res?'✓':'✗'}</b><span>${esc(x.fromName)}${x.note?` – „${esc(x.note)}“`:''}</span><small>${d(x.ts)}</small>${x.res==null?`<button class="btn pri" data-sop="${x.id}">${de?'Lösen':'Solve'}</button>`:''}</div>`).join(''):`<p class="hint">${de?'Noch keine Rätsel für dich.':'No puzzles for you yet.'}</p>`;
 b+=`<h4 class="ach-h">${de?'Von dir verschickt':'Sent by you'}</h4>`;
 b+=(I.sent||[]).length?(I.sent||[]).map(x=>{const r=x.res||{};return`<div class="opg"><b>${icon('mail')}</b><span>${(x.toNames||[]).map(n=>esc(n)+(r[n]===true?' ✓':r[n]===false?' ✗':' …')).join(', ')}</span><small>${d(x.ts)}</small></div>`}).join(''):'';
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
 const w=hjModal('sow',icon('puzzle')+' '+(de?'Stellung als Rätsel schicken':'Send position as a puzzle'),`<p class="hint">${de?'Stockfish sucht die Lösung …':'Stockfish is looking for the solution …'}</p>`);
 const e=await evalPos(fen,1500);const pv=(e.pv||[]).filter(Boolean);let n=1;if(e.mate&&e.mate>0&&e.mate<=3)n=Math.min(pv.length,2*e.mate-1);
 const sol=pv.slice(0,Math.max(1,n));if(!sol.length){w.querySelector('.ced-b').innerHTML=`<p class="hint">${de?'Hier gibt es keinen Zug zu finden.':'Nothing to find here.'}</p>`;return}
 const sg=new Chess(fen);const sans=sol.map(u=>{const m=sg.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});return m?de2(m.san):u});
 function de2(s){try{return de(s)}catch(x){return s}}
 soShareDlg(w,base,[pre,...sol],sans)}
function soShareDlg(w,base,moves,sans){const de=HJ_DE();
 const sel=new Map();
 w.querySelector('.ced-b').innerHTML=`<p>${de?'Lösung':'Solution'}: <b>${esc(sans.join(' '))}</b></p><label>${de?'An wen?':'To whom?'}<input id="soq" placeholder="${de?'Name suchen …':'Search name …'}" autocomplete="off"></label><div id="sores" class="chips"></div><div id="sosel" class="chips"></div><label>${de?'Nachricht (optional)':'Message (optional)'}<input id="sonote" maxlength="200" placeholder="${de?'Findest du den Zug, den ich übersehen habe?':'Can you find the move I missed?'}"></label><div class="cobtns opbtns"><button class="btn pri" id="sogo" disabled>${de?'Verschicken':'Send'}</button></div><p class="hint" id="somsg"></p>`;
 const draw2=()=>{$('sosel').innerHTML=[...sel].map(([id,n])=>`<button class="chip on" data-rm="${esc(id)}">${esc(n)} ${icon('x')}</button>`).join('');$('sosel').querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{sel.delete(b.dataset.rm);draw2()});$('sogo').disabled=!sel.size};
 let qt=0;$('soq').oninput=()=>{clearTimeout(qt);qt=setTimeout(async()=>{const q=$('soq').value.trim();if(q.length<2){$('sores').innerHTML='';return}let L=[];try{L=await api('/api/players?q='+encodeURIComponent(q))}catch(x){}
  $('sores').innerHTML=L.map(u=>`<button class="chip" data-u="${esc(u.id)}" data-n="${esc(u.name)}">+ ${esc(u.name)}</button>`).join('');$('sores').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{sel.set(b.dataset.u,b.dataset.n);$('soq').value='';$('sores').innerHTML='';draw2()})},300)};
 $('sogo').onclick=async()=>{$('sogo').disabled=true;try{await api('/api/share',{method:'POST',body:JSON.stringify({to:[...sel.keys()],fen:base,moves:moves.join(' '),note:$('sonote').value})});try{hjAcc('share')}catch(x){}$('somsg').textContent=de?'Verschickt ✓ – du bekommst Bescheid, wenn es gelöst ist.':'Sent ✓';soLoad();setTimeout(()=>{const x=w.querySelector('[data-x]');if(x)x.click()},1200)}catch(x){$('somsg').textContent=x.message;$('sogo').disabled=false}};
}

/* ---------- Saison-Kapitel: Winter ---------- */
const HJ_SEASON=()=>[11,0,1].includes(new Date().getMonth());
const HJ_WLBL=()=>{const d=new Date(),y=d.getMonth()==11?d.getFullYear():d.getFullYear()-1;return'Winter '+y+'/'+String((y+1)%100).padStart(2,'0')};
CHARS.push({id:'frost',e:'❄️',n:'Frostine',elo:1100,d:'Die Eisläuferin vom gefrorenen See. Spielt kühl, geduldig und verzeiht keinen Fehler.',ow:['Damengambit','London-System'],ob:['Caro-Kann','Slawisch'],bl:.08,ms:600,hid:true});
HJ_PORT.push('frost');
{const st=document.createElement('style');st.textContent='html:not(.av-frost) [data-av="frost"]{background-image:none!important;color:inherit!important;font-size:revert!important}';document.head.appendChild(st)}
WM_T.winter={ico:'❄️',col:[ART.sky88,ART.sky40],de:['Eisläufer','Frostine auf dem gefrorenen See besiegt.',''],en:['Ice Skater','Beat Frostine on the frozen lake.','']};
HJ_PLACE.winter=['der gefrorene See','the frozen lake'];
HJ_DS.win2={start:['Wer auf dem Eis einen Fehler macht, rutscht bis ans Ufer!'],win:['Ausgerutscht! Komm wieder, wenn du festen Stand hast.'],lose:['Du stehst sicher auf dem Eis. Nächsten Winter komme ich wieder – stärker!'],
 start_en:['Whoever makes a mistake on the ice slides all the way to the shore!'],win_en:['Slipped! Come back when you have a firm footing.'],lose_en:['You stand firm on the ice. Next winter I’ll be back – stronger!']};
const HSIDE=[{id:'winter',side:true,act:'Saison',act_en:'Season',t:'Der gefrorene See',t_en:'The frozen lake',ico:'❄️',boss:'frost',g:[ART.sky90,ART.sky45],steps:[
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
   Alle Blätter liegen fertig im Code. Jedes geht an seinem Tag auf und bleibt NAR_DAYS (7) Tage offen – oder so viele,
   wie das Blatt in `days` angibt; danach wieder im nächsten Jahr. Story-Absätze dürfen ein Text oder eine Liste sein.
   Große Blätter (big) haben eine eigene Gastfigur. Duelle können eine Bedingung haben (cond), die beim Partieende geprüft wird. */
CHARS.push(
 {id:'paul',e:'🧶',n:'Pullunder-Paul',elo:900,d:'Holzfäller aus den Bergen im dicksten Pullover der Welt. Spielt gemütlich und solide.',ow:['London-System','Italienisch'],ob:['Caro-Kann','Slawisch'],bl:.12,ms:500,hid:true},
 {id:'kasi',e:'🤹',n:'Gaukler Kasimir',elo:1000,d:'Jongliert mit Läufern und spielt nur Eröffnungen, die in keinem Buch stehen.',ow:['Grob (1.g4)','Polnisch (1.b4)','Van-Geet (1.Sc3)'],ob:['Owen-Verteidigung','Nimzowitsch-Verteidigung','Albin-Gegengambit'],bl:.1,ms:500,hid:true},
 {id:'kapt',e:'🏴‍☠️',n:'Käpt’n Krummbein',elo:1150,d:'Pirat mit Holzbein. Entert jedes Brett mit Gambits.',ow:['Königsgambit','Wiener Partie'],ob:['Albin-Gegengambit','Benko-Gambit'],bl:.09,ms:600,hid:true});
HJ_PORT.push('paul','kasi','kapt');
{const st=document.createElement('style');st.textContent=['paul','kasi','kapt'].map(id=>`html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`).join('');document.head.appendChild(st)}
const NAR_DAYS=7;
const narFri2=y=>{const d=new Date(y,1,1);d.setDate(1+((5-d.getDay()+7)%7)+7);return d};
const narA=v=>Array.isArray(v)?v:[v];
const N_=(k,t,t_en,m,story,story_en,task,out,out_en,x)=>Object.assign({k,t,t_en,m,story:narA(story),story_en:narA(story_en),task,out,out_en},x||{});
const HNAR=[
 {id:'quak',d:y=>new Date(y,0,13),ico:'🦆',g:[ART.gold74,ART.amber45],t:'Tag des Quietscheentchens',t_en:'Rubber Duck Day',steps:[
  N_('nq1','Enten im Wirtshaus','Ducks in the inn','erna','Gustav reißt ein Blatt vom Kalender: „Tag des Quietscheentchens.“ Kaum gesagt, quietscht es am Fenstertisch. Lotte hat sämtliche Figuren gegen Gummienten getauscht – und ist mächtig stolz darauf.','Gustav tears a sheet off the calendar: “Rubber Duck Day.” No sooner said than something squeaks at the window table. Lotte has swapped all her pieces for rubber ducks – and is very proud of it.',
   {type:'count',m:'tac',n:2,th:['hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Enten schwimmen gern ungeschützt herum, Kind. Such zweimal die, die keiner bewacht.',say_en:'Ducks like to swim around unprotected, child. Twice, find the one nobody is guarding.'},
   'Erna nickt. „Jetzt weißt du, wo die Enten schwimmen.“','Erna nods. “Now you know where the ducks swim.”'),
  N_('nq2','Das Quietsch-Duell','The squeak duel','erna','Lotte drückt auf ihre Dame-Ente. QUIETSCH. „Wer mehr Enten fängt, gewinnt!“','Lotte squeezes her queen duck. SQUEAK. “Whoever catches more ducks wins!”',
   {type:'duel',bot:'lotte',need:'win',cond:{caps:4},say:'Gewinn gegen Lotte und fang dabei mindestens vier Enten – also vier Schlagzüge.',say_en:'Beat Lotte and catch at least four ducks on the way – that is, four captures.',cf:'Gewinnen und mindestens viermal schlagen.',cf_en:'Win and capture at least four times.'},
   'Lotte quietscht beleidigt mit allen Enten gleichzeitig. Du bekommst den Quietsch-Sticker.','Lotte squeaks all her ducks at once, offended. You get the squeak sticker.',{nar:'quak'})]},
 {id:'pulli',big:true,d:narFri2,ico:'🧶',g:[ART.red77,ART.red36],boss:'paul',t:'Dicker-Pulli-Tag',t_en:'Thick Sweater Day',steps:[
  N_('np1','Die Heizung bleibt aus','The heating stays off','gustav','Heute bleibt die Heizung im Wirtshaus aus – Dicker-Pulli-Tag. Durch die Tür stapft ein Riese von Mann in einem Pullover, so dick wie eine Matratze: Pullunder-Paul, Holzfäller aus den Bergen. „Wer bei mir friert“, brummt er, „hat seinen König nicht warm eingepackt.“','Today the heating in the inn stays off – Thick Sweater Day. A giant of a man stomps through the door in a sweater as thick as a mattress: Pullunder Paul, woodcutter from the mountains. “Whoever freezes against me,” he growls, “didn’t wrap their king up warm.”',
   {type:'count',m:'line',n:1,go:'open',rep:0,goT:'Eine Eröffnung spielen',goT_en:'Play an opening',say:'Wärm dich mit einer Eröffnung auf, {n}. Entwickeln, Rochade – dann wird dir warm.',say_en:'Warm up with an opening, {n}. Develop, castle – then you’ll be warm.'},
   'Dir ist warm. Paul klopft auf den Stuhl gegenüber.','You’re warm now. Paul pats the chair opposite him.'),
  N_('np2','Warm eingepackt','Wrapped up warm','gustav','Paul setzt sich, dass der Stuhl ächzt. Erna hat dir einen Schal umgelegt. „Pack ihn ein“, flüstert Gustav, „bevor der Wind kommt.“','Paul sits down and the chair groans. Erna has put a scarf around you. “Wrap him up,” Gustav whispers, “before the wind comes.”',
   {type:'duel',bot:'paul',need:'win',cond:{castle:10},say:'Gewinn gegen Paul – und rochier spätestens im 10. Zug. Ein König ohne Pulli erkältet sich.',say_en:'Beat Paul – and castle by move 10 at the latest. A king without a sweater catches a cold.',cf:'Gewinnen und spätestens im 10. Zug rochieren.',cf_en:'Win and castle by move 10 at the latest.'},
   'Paul zieht sich einen seiner Pullover aus und schenkt ihn dir. Er ist riesig. Du bekommst den Pulli-Sticker.','Paul pulls off one of his sweaters and gives it to you. It’s enormous. You get the sweater sticker.',{nar:'pulli'})]},
 {id:'narr',big:true,d:y=>new Date(y,2,29),ico:'🤹',g:[ART.indigo77,ART.indigo36],boss:'kasi',t:'Einmal-am-Tag-etwas-Verrücktes-tun-Tag',t_en:'Do Something Crazy Day',steps:[
  N_('nv1','Der Gaukler','The juggler','fridolin','Am Brunnen steht ein Mann mit Schellenkappe und jongliert mit drei Läufern. „Gaukler Kasimir!“, ruft er. „Heute tut man etwas Verrücktes. Ich spiele nur Eröffnungen, die in keinem Buch stehen!“ Fridolin rückt sein Monokel zurecht: „Absurd. Aber gefährlich.“','At the well stands a man in a jester’s cap, juggling three bishops. “Kasimir the juggler!” he cries. “Today you do something crazy. I only play openings that are in no book!” Fridolin adjusts his monocle: “Absurd. But dangerous.”',
   {type:'count',m:'tac',n:2,th:['mateIn1','fork'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Gegen das Unerwartete hilft nur Genauigkeit. Lösen Sie zwei kurze Aufgaben.',say_en:'Only precision helps against the unexpected. Solve two short puzzles.'},
   'Fridolin nickt knapp. „Nun gut. Gehen wir zum Narren.“','Fridolin gives a curt nod. “Very well. Let us go to the fool.”'),
  N_('nv2','Unfug auf dem Brett','Mischief on the board','fridolin','Kasimir zieht 1.g4 und verbeugt sich, als hätte er einen Preis gewonnen. Das halbe Dorf lacht. Fridolin lacht nicht.','Kasimir plays 1.g4 and bows as if he had won a prize. Half the village laughs. Fridolin does not.',
   {type:'duel',bot:'kasi',need:'win',say:'Lassen Sie sich nicht verwirren. Zentrum, Entwicklung, Königssicherheit – dann bestrafen Sie den Unfug.',say_en:'Do not be confused. Centre, development, king safety – then punish the mischief.'},
   'Kasimir lässt alle drei Läufer fallen und verbeugt sich trotzdem. Du bekommst den Narren-Sticker.','Kasimir drops all three bishops and bows anyway. You get the fool’s sticker.',{nar:'narr'})]},
 {id:'kissen',d:y=>new Date(y,3,2),ico:'🪶',g:[ART.amber88,ART.amber49],t:'Kissenschlacht-Tag',t_en:'Pillow Fight Day',steps:[
  N_('nk1','Federn im Wirtshaus','Feathers in the inn','erna','Ben stürmt mit zwei Kissen ins Wirtshaus. „Kissenschlacht! Heute wird geschlagen, was das Zeug hält!“ Erna seufzt und hebt eine Feder vom Brett.','Ben storms into the inn with two pillows. “Pillow fight! Today we capture everything we can!” Erna sighs and picks a feather off the board.',
   {type:'count',m:'tac',n:2,th:['hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Wer gut schlagen will, muss wissen, was ungeschützt herumliegt, Kind. Zwei Rätsel.',say_en:'If you want to capture well, you need to know what is lying around unprotected, child. Two puzzles.'},
   'Erna schüttelt die Federn aus ihrem Haar. „Jetzt du.“','Erna shakes the feathers out of her hair. “Your turn.”'),
  N_('nk2','Die große Schlacht','The great battle','erna','Ben stellt die Figuren auf, die Kissen griffbereit. „Jeder Schlagzug ein Kissen!“','Ben sets up the pieces, pillows at the ready. “One pillow for every capture!”',
   {type:'duel',bot:'ben',need:'win',cond:{caps:6},say:'Gewinn gegen Ben und schlag mindestens sechsmal. Aber nur, was sich lohnt!',say_en:'Beat Ben and capture at least six times. But only what’s worth it!',cf:'Gewinnen und mindestens sechsmal schlagen.',cf_en:'Win and capture at least six times.'},
   'Ben liegt unter einem Federberg und lacht. Du bekommst den Kissen-Sticker.','Ben lies under a mountain of feathers, laughing. You get the pillow sticker.',{nar:'kissen'})]},
 {id:'kroete',d:y=>new Date(y,4,23),ico:'🐢',g:[ART.leaf74,ART.leaf30],t:'Weltschildkrötentag',t_en:'World Turtle Day',steps:[
  N_('ns1','Langsam ist schnell','Slow is fast','theo','Am Teich sonnt sich eine alte Schildkröte. Theo schaut ihr lange zu. „Weißt du, warum sie so alt wird? Sie hat es nie eilig. Genau wie Vera.“','An old turtle is sunning itself by the pond. Theo watches it for a long time. “Do you know why it gets so old? It’s never in a hurry. Just like Vera.”',
   {type:'count',m:'end',n:1,go:'endspiel',eg:'kpk',goT:'Ein Endspiel spielen',goT_en:'Play an endgame',say:'Ein Endspiel in Ruhe, Zug um Zug. Wer langsam spielt, spielt genau.',say_en:'An endgame, calmly, move by move. Whoever plays slowly plays precisely.'},
   'Die Schildkröte ist zwei Meter weitergekommen. Theo ist zufrieden.','The turtle has moved two metres. Theo is satisfied.'),
  N_('ns2','Das lange Spiel','The long game','theo','Vera kommt den Weg entlang, ohne Eile. „Heute spielen wir lang“, sagt sie. „Wer zuerst die Geduld verliert, verliert.“','Vera comes along the path, in no hurry. “Today we play long,” she says. “Whoever loses patience first, loses.”',
   {type:'duel',bot:'vera',need:'play',cond:{minMoves:40},say:'Spiel mindestens 40 Züge gegen Vera. Langsam wie die Schildkröte – das Ergebnis ist egal.',say_en:'Play at least 40 moves against Vera. Slow as the turtle – the result doesn’t matter.',cf:'Mindestens 40 Züge spielen.',cf_en:'Play at least 40 moves.'},
   'Die Schildkröte ist am Ziel – und du auch. Du bekommst den Schildkröten-Sticker.','The turtle has arrived – and so have you. You get the turtle sticker.',{nar:'kroete'})]},
 {id:'panik',d:y=>new Date(y,5,18),ico:'😱',g:[ART.sky78,ART.sky35],t:'Internationaler Panik-Tag',t_en:'International Panic Day',steps:[
  N_('nn1','Keine Panik','Don’t panic','theo','Theo hängt ein Schild an die Hüttentür: „Heute ist Panik-Tag. Hier nicht.“ Drinnen wartet Kai mit der Schachuhr.','Theo hangs a sign on the hut door: “Today is Panic Day. Not in here.” Inside, Kai is waiting with the chess clock.',
   {type:'count',m:'tac',n:3,th:['defensiveMove'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Wenn es brennt: erst atmen, dann verteidigen. Drei Verteidigungsaufgaben.',say_en:'When things are on fire: breathe first, then defend. Three defence puzzles.'},
   'Theo klopft dir auf die Schulter. „Ruhig bleiben. Jetzt kommt Kai.“','Theo pats you on the shoulder. “Stay calm. Here comes Kai.”'),
  N_('nn2','Drei Minuten','Three minutes','theo','Kai stellt die Uhr auf drei Minuten. „Panik?“, grinst er.','Kai sets the clock to three minutes. “Panicking?” he grins.',
   {type:'duel',bot:'kai',need:'play',tc:'3+2',say:'Eine Blitzpartie gegen Kai, 3 Minuten plus 2 Sekunden. Spiel sie einfach zu Ende – keine Panik.',say_en:'A blitz game against Kai, 3 minutes plus 2 seconds. Just play it to the end – don’t panic.'},
   'Du hast nicht in Panik gespielt. Kai nickt anerkennend. Du bekommst den Ruhe-Sticker.','You didn’t panic. Kai nods approvingly. You get the calm sticker.',{nar:'panik'})]},
 {id:'welt',big:true,d:y=>new Date(y,6,20),ico:'♟️',g:[ART.amber70,ART.amber16],boss:'turm',t:'Weltschachtag',t_en:'World Chess Day',steps:[
  N_('nw1','Besuch aus dem Turm','A visit from the tower','irina','Am Weltschachtag hält eine Kutsche vor dem Wirtshaus. Heraus steigt Turmalin, der Meister aus dem schwarzen Turm. „Einmal im Jahr“, sagt er, „spiele ich gegen jeden, der sich traut.“ Irina steht schon neben dir.','On World Chess Day a carriage stops in front of the inn. Out steps Turmalin, the master from the black tower. “Once a year,” he says, “I play anyone who dares.” Irina is already standing beside you.',
   {type:'count',m:'tac',n:2,th:['mateIn2'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Matt-in-zwei zum Aufwärmen. Gegen Turmalin brauchst du einen klaren Kopf.',say_en:'Two mate-in-two puzzles to warm up. Against Turmalin you need a clear head.'},
   'Irina nickt einmal. Das reicht.','Irina nods once. That is enough.'),
  N_('nw2','Das Dorfsimultan','The village simul','irina','Turmalin spielt an zwölf Brettern gleichzeitig. Bei dir bleibt er etwas länger stehen.','Turmalin plays twelve boards at once. At yours he stays a little longer.',
   {type:'duel',bot:'turm',need:'face',tc:'15+10',say:'Spiel gegen Turmalin. Gewinnen musst du nicht – aber gib alles.',say_en:'Play against Turmalin. You don’t have to win – but give it everything.'},
   'Turmalin reicht dir die Hand. „Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.','Turmalin shakes your hand. “Until next year.” You get the World Chess Day sticker.',{nar:'welt',outLose:'Turmalin reicht dir trotzdem die Hand. „Du hast dich getraut. Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.',outLose_en:'Turmalin shakes your hand anyway. “You dared. Until next year.” You get the World Chess Day sticker.'})]},
 {id:'faul',d:y=>new Date(y,7,10),ico:'🦥',g:[ART.amber69b,ART.amber26b],t:'Faulpelz-Tag',t_en:'Lazy Day',steps:[
  N_('nf1','Die Hängematte','The hammock','gustav','Gustav liegt in einer Hängematte vor dem Wirtshaus. „Faulpelz-Tag“, murmelt er. „Löse ein paar Matt-in-eins. Mehr Arbeit ist heute verboten.“','Gustav lies in a hammock outside the inn. “Lazy Day,” he mumbles. “Solve a few mate-in-ones. Any more work is forbidden today.”',
   {type:'count',m:'tac',n:3,th:['mateIn1'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Drei Matt-in-eins. Ein Zug, fertig, Hängematte.',say_en:'Three mate-in-ones. One move, done, hammock.'},
   'Gustav schnarcht zufrieden.','Gustav snores contentedly.'),
  N_('nf2','Schnell fertig','Done quickly','gustav','Mira hat einen Liegestuhl mitgebracht. „Ich will heute früh fertig sein“, sagt sie. „Du auch?“','Mira has brought a deckchair. “I want to be done early today,” she says. “You too?”',
   {type:'duel',bot:'mira',need:'win',cond:{maxMoves:30},say:'Gewinn gegen Mira in höchstens 30 Zügen. Dann ab in die Hängematte.',say_en:'Beat Mira in at most 30 moves. Then off to the hammock.',cf:'Gewinnen in höchstens 30 Zügen.',cf_en:'Win in at most 30 moves.'},
   'Mira gähnt. „Schon vorbei? Perfekt.“ Du bekommst den Faulpelz-Sticker.','Mira yawns. “Over already? Perfect.” You get the lazybones sticker.',{nar:'faul'})]},
 {id:'pirat',big:true,d:y=>new Date(y,8,19),ico:'🏴‍☠️',g:[ART.sky64b,ART.sky20],boss:'kapt',t:'Sprich-wie-ein-Pirat-Tag',t_en:'Talk Like a Pirate Day',steps:[
  N_('nr1','Ahoi, Landratte!','Ahoy, landlubber!','theo','Auf dem Dorfteich schaukelt ein Floß mit Totenkopfflagge. Ein Mann mit Holzbein ruft: „Ahoi! Käpt’n Krummbein! Ich entere jedes Brett und plündere jede Figur!“ Theo seufzt: „Der spielt nur Gambits. Lern, wo die Gabeln liegen.“','A raft with a skull-and-crossbones flag bobs on the village pond. A man with a wooden leg calls out: “Ahoy! Captain Crookleg! I board every board and plunder every piece!” Theo sighs: “He only plays gambits. Learn where the forks are.”',
   {type:'count',m:'tac',n:2,th:['fork'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Gabeln finden. Ein Pirat lässt immer etwas offen liegen.',say_en:'Find two forks. A pirate always leaves something lying open.'},
   '„Arrr“, sagt Theo. Du schaust ihn an. Er tut so, als hätte er nichts gesagt.','“Arrr,” says Theo. You look at him. He pretends he didn’t say anything.'),
  N_('nr2','Entern!','Board her!','theo','Krummbein stellt die Figuren auf ein Fass. „Wer verliert, schrubbt das Deck!“','Crookleg sets the pieces up on a barrel. “Whoever loses scrubs the deck!”',
   {type:'duel',bot:'kapt',need:'win',say:'Gewinn gegen den Käpt’n. Nimm seine Gambit-Bauern ruhig – aber entwickle dich dabei.',say_en:'Beat the captain. Feel free to take his gambit pawns – but keep developing.'},
   'Krummbein schrubbt fluchend das Deck. Du bekommst den Piraten-Sticker.','Crookleg scrubs the deck, cursing. You get the pirate sticker.',{nar:'pirat'})]},
 {id:'angst',d:y=>new Date(y,9,13),ico:'👻',g:[ART.grey57,ART.blue20],t:'Stell-dich-deinen-Ängsten-Tag',t_en:'Face Your Fears Day',steps:[
  N_('na1','Die Höhle ruft','The cave calls','fridolin','Fridolin steht mit der Laterne am Höhleneingang. „Heute stellen wir uns dem, was wir fürchten“, sagt er. „Bei Ihnen: der eigene Schatten.“','Fridolin stands at the cave entrance with his lantern. “Today we face what we fear,” he says. “In your case: your own shadow.”',
   {type:'count',m:'tac',n:2,th:['defensiveMove','hangingPiece'],go:'taktik',goT:'Zwei Rätsel lösen',goT_en:'Solve two puzzles',say:'Zwei Aufgaben – genau die Art Fehler, die Ihr Schatten liebt.',say_en:'Two puzzles – exactly the kind of mistake your shadow loves.'},
   'Die Laterne flackert. Etwas bewegt sich in der Höhle.','The lantern flickers. Something moves in the cave.'),
  N_('na2','Auge in Auge','Eye to eye','fridolin','Der Schatten setzt sich dir gegenüber. Diesmal hast du keine Angst.','The shadow sits down opposite you. This time you are not afraid.',
   {type:'duel',bot:'schatten',need:'face',say:'Spielen Sie gegen Ihren Schatten. Das Ergebnis ist zweitrangig – stellen Sie sich ihm.',say_en:'Play against your shadow. The result is secondary – face it.'},
   'Der Schatten verbeugt sich und löst sich auf. Du bekommst den Mut-Sticker.','The shadow bows and dissolves. You get the courage sticker.',{nar:'angst',outLose:'Der Schatten hat gewonnen – aber du hast dich ihm gestellt. Du bekommst den Mut-Sticker.',outLose_en:'The shadow won – but you faced it. You get the courage sticker.'})]},
 {id:'einhorn',d:y=>new Date(y,10,1),ico:'🦄',g:[ART.pink86,ART.purple45],t:'Tag des Einhorns',t_en:'Unicorn Day',steps:[
  N_('ne1','Pferde mit Horn','Horses with horns','gustav','Lotte hat jedem Springer ein Papierhorn aufgeklebt. „Einhörner!“, ruft sie. Gustav lacht: „Dann zeig mal, wie Einhörner gabeln.“','Lotte has stuck a paper horn on every knight. “Unicorns!” she shouts. Gustav laughs: “Then show me how unicorns fork.”',
   {type:'count',m:'tac',n:3,th:['fork'],go:'taktik',goT:'Drei Rätsel lösen',goT_en:'Solve three puzzles',say:'Drei Gabeln. Am liebsten mit dem Springer – äh, Einhorn.',say_en:'Three forks. Preferably with the knight – er, unicorn.'},
   'Gustav hört Lotte kichern. „Bereit?“','Gustav hears Lotte giggling. “Ready?”'),
  N_('ne2','Einhorn-Jagd','Unicorn hunt','gustav','Lotte stellt ihre Einhörner auf. „Meine sind die schönsten!“','Lotte sets up her unicorns. “Mine are the prettiest!”',
   {type:'duel',bot:'lotte',need:'win',cond:{ncaps:2},say:'Gewinn gegen Lotte und schlag mindestens zweimal mit einem Einhorn – also einem Springer.',say_en:'Beat Lotte and capture at least twice with a unicorn – that is, a knight.',cf:'Gewinnen und mindestens zweimal mit einem Springer schlagen.',cf_en:'Win and capture at least twice with a knight.'},
   'Lotte schenkt dir ein Papierhorn. Du bekommst den Einhorn-Sticker.','Lotte gives you a paper horn. You get the unicorn sticker.',{nar:'einhorn'})]},
 {id:'socke',d:y=>new Date(y,11,4),ico:'🧦',g:[ART.amber71,ART.amber32b],t:'Tag der Socke',t_en:'Sock Day',steps:[
  N_('no1','Strickstunde','Knitting hour','erna','Erna strickt Socken für das ganze Dorf. „Jede Masche zählt“, sagt sie, „genau wie im Endspiel.“','Erna is knitting socks for the whole village. “Every stitch counts,” she says, “just like in the endgame.”',
   {type:'count',m:'end',n:1,go:'endspiel',eg:'kqk',goT:'Ein Endspiel spielen',goT_en:'Play an endgame',say:'Ein Endspiel, Kind: Dame gegen König. Masche für Masche zum Matt.',say_en:'An endgame, child: queen against king. Stitch by stitch to mate.'},
   'Die erste Socke ist fertig. Sie passt Ben.','The first sock is finished. It fits Ben.'),
  N_('no2','Socken für Ben','Socks for Ben','erna','Ben will die Socken – aber nur, wenn du ihn schlägst. „Sonst behalte ich meine kalten Füße!“','Ben wants the socks – but only if you beat him. “Otherwise I’ll keep my cold feet!”',
   {type:'duel',bot:'ben',need:'win',say:'Gewinn gegen Ben, dann bekommt er seine Socken. Er wird sich trotzdem freuen.',say_en:'Beat Ben, then he gets his socks. He’ll be happy anyway.'},
   'Ben trägt zwei verschiedene Socken und ist sehr glücklich. Du bekommst den Socken-Sticker.','Ben is wearing two different socks and is very happy. You get the sock sticker.',{nar:'socke'})]},
 {id:'bett',d:y=>new Date(y,11,21),days:4,ico:'🛏️',g:[ART.sky32,ART.sky9],t:'Nicht-das-Bett-machen-Tag',t_en:'Don’t Make Your Bed Day',steps:[
  N_('nb1','Extrablatt zur längsten Nacht','Special edition for the longest night','erna',
   ['Erna setzt die Lesebrille auf und schlägt den Bauernhainer Boten auf. Gustav sitzt neben ihr am Ofen, die Hände um eine Tasse Tee. „Lies vor“, sagt er. „Ich höre.“ Erna räuspert sich: „Extrablatt. Heute bleibt jedes Bett ungemacht!“',
    '„Mit vierundsechzig Unterschriften – eine für jedes Feld – hat Lotte vom Wirtshaus beim Bürgermeister den Nicht-das-Bett-machen-Tag erkämpft. Der Bürgermeister unterschrieb im Schlafanzug und mit nur einem offenen Auge. Ab sofort gilt: Kein Kissen wird geschüttelt, keine Decke gefaltet. Und Figuren, die keine Lust haben, müssen nicht ziehen.“',
    'Erna lässt die Zeitung sinken. „Figuren, die nicht ziehen müssen? Das gibt Ärger, mein Schatz.“ Draußen brennen die Laternen schon am Nachmittag – heute ist die längste Nacht des Jahres. Gustav legt den Kopf schief und zählt leise. „Seltsam“, murmelt er. „Die Dorfuhr tickt nicht mehr.“'],
   ['Erna puts on her reading glasses and opens the Pawnhollow Herald. Gustav sits beside her at the stove, his hands around a cup of tea. “Read it to me,” he says. “I’m listening.” Erna clears her throat: “Special edition. Today every bed stays unmade!”',
    '“With sixty-four signatures – one for every square – Lotte from the inn has won Don’t Make Your Bed Day from the mayor. The mayor signed in his pyjamas with only one eye open. From now on: no pillow gets shaken, no blanket gets folded. And pieces that don’t feel like it don’t have to move.”',
    'Erna lowers the paper. “Pieces that don’t have to move? That means trouble, my dear.” Outside, the lanterns are already lit in the afternoon – tonight is the longest night of the year. Gustav tilts his head and counts quietly. “Strange,” he murmurs. “The village clock has stopped ticking.”'],
   {type:'count',m:'end',n:1,go:'endspiel',eg:'kpk',goT:'Ein Endspiel spielen',goT_en:'Play an endgame',say:'Im Schach gibt es keinen freien Tag, Kind. Wer am Zug ist, muss ziehen – auch wenn er lieber liegen bliebe. Bring den Bauern durch: Stell dich dem König gegenüber, bis er ausweichen muss.',say_en:'There’s no day off in chess, child. Whoever is to move must move – even if they’d rather stay in bed. Get the pawn through: face the king until he has to step aside.'},
   'Der schwarze König wollte stehen bleiben. Er musste trotzdem ziehen. Erna faltet die Zeitung zusammen. „Das nennt man Zugzwang. Und jetzt suchen wir Lotte.“','The black king wanted to stay put. He had to move anyway. Erna folds up the paper. “That’s called zugzwang. And now let’s find Lotte.”'),
  N_('nb2','Die Nacht, die nicht enden wollte','The night that wouldn’t end','erna',
   ['Lotte liegt im Wirtshaus quer über drei Stühlen, die Bettdecke bis zur Nase, das Schachbrett auf dem Bauch. „Heute muss niemand irgendwas“, gähnt sie. „Steht in der Zeitung.“',
    'Gustav tippt mit dem Stock gegen das dunkle Fenster. „Die Nacht hört nicht auf, Lotte. Ohne Züge geht die Sonne nicht auf. Und ohne Sonne kommt das neue Jahr nicht.“ Lotte blinzelt über den Deckenrand. „Na gut. Eine Partie. Aber dein König bleibt auch im Bett – das ist jetzt Gesetz.“'],
   ['Lotte is lying across three chairs in the inn, the blanket up to her nose, the chessboard on her tummy. “Nobody has to do anything today,” she yawns. “It says so in the paper.”',
    'Gustav taps his stick against the dark window. “The night isn’t ending, Lotte. Without moves the sun won’t rise. And without the sun the new year won’t come.” Lotte blinks over the edge of the blanket. “Fine. One game. But your king stays in bed too – that’s the law now.”'],
   {type:'duel',bot:'lotte',need:'win',cond:{kingRest:15},say:'Gewinn gegen Lotte und lass deinen König im Bett: Bis zum 15. Zug bewegt er sich nicht – nur die Rochade ist erlaubt. Ein gut zugedeckter König friert nicht.',say_en:'Beat Lotte and leave your king in bed: he doesn’t move until move 15 – only castling is allowed. A well tucked-in king never gets cold.',cf:'Gewinnen und den König bis zum 15. Zug nur zur Rochade bewegen.',cf_en:'Win and move your king only to castle until move 15.'},
   'Mit deinem letzten Zug tickt die Dorfuhr wieder. Hinter den Hügeln wird der Himmel hell – ein kleines bisschen früher als gestern. Von heute an werden die Tage wieder länger. Lotte schüttelt ihr Kissen auf, ganz freiwillig. Du bekommst den Schlafmützen-Sticker.','With your last move the village clock starts ticking again. Behind the hills the sky grows light – just a little earlier than yesterday. From today the days get longer again. Lotte shakes up her pillow, all by herself. You get the nightcap sticker.',{nar:'bett'})]}
];
HNAR.forEach(c=>{c.side=true;c.nar=true;c.act='Narrenkalender';c.act_en='Fool’s calendar';if(!c.boss){const d=c.steps.find(s=>s.task.type=='duel');c.boss=d&&d.task.bot}HSIDE.push(c);c.steps.forEach(s=>{s.ch=c.id;HSTEPS.push(s)})});
Object.assign(HJ_DS,{
 np2:{start:['Na, gut eingepackt?'],win:['Brrr – dein König hat gefroren. Nächstes Jahr Schal mitbringen!'],lose:['Warm und sicher. Respekt, kleiner Holzfäller.'],start_en:['Well, wrapped up warm?'],win_en:['Brrr – your king froze. Bring a scarf next year!'],lose_en:['Warm and safe. Respect, little woodcutter.']},
 nv2:{start:['Hereinspaziert! Heute wird verrückt gespielt!'],win:['Ta-daa! Verrücktheit siegt!'],lose:['Oh! Du bist ja noch verrückter als ich – nämlich vernünftig!'],start_en:['Step right up! Today we play crazy!'],win_en:['Ta-daa! Craziness wins!'],lose_en:['Oh! You’re even crazier than me – you’re sensible!']},
 nw2:{start:['Am Weltschachtag spielt jeder gegen jeden. Auch gegen mich.'],win:['Gut gespielt. Nächstes Jahr wieder?'],lose:['Bemerkenswert. Wirklich bemerkenswert.'],start_en:['On World Chess Day everyone plays everyone. Even me.'],win_en:['Well played. Again next year?'],lose_en:['Remarkable. Truly remarkable.']},
 nb2:{start:['Ich spiel im Schlafanzug. Das zählt doppelt!'],win:['Gewonnen – und ich hab nicht mal die Decke weggelegt!'],lose:['Na gut … ich mach mein Bett. Aber nur heute.'],start_en:['I’m playing in my pyjamas. That counts double!'],win_en:['Won – and I didn’t even put my blanket down!'],lose_en:['Fine … I’ll make my bed. But only today.']},
 nr2:{start:['Arrr! Klar zum Entern!'],win:['Ho-ho! Ab ins Beiboot mit dir, Landratte!'],lose:['Bei meinem Holzbein … du bist ein echter Seebär!'],start_en:['Arrr! Ready to board!'],win_en:['Ho-ho! Into the dinghy with you, landlubber!'],lose_en:['By my wooden leg … you’re a real old sea dog!']}});
function narDays(c){return c&&c.days>0?c.days:NAR_DAYS}
/* Kalendertage statt Millisekunden: bleibt über Sommerzeit und Jahreswechsel richtig */
function narAdd(d,n){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()+n);return x}
function narStart(c,now){now=now||new Date();const y=now.getFullYear();for(const yy of[y,y-1]){const s=c.d(yy);s.setHours(0,0,0,0);if(now>=s&&now<narAdd(s,narDays(c)))return s}return null}
/* Vorschau „Bald verfügbar“: doppelte Laufzeit vor dem Start (S − 2·D bis S − 1) */
function narSoon(c,now){now=now||new Date();const y=now.getFullYear();for(const yy of[y,y+1]){const s=c.d(yy);s.setHours(0,0,0,0);if(now<s&&now>=narAdd(s,-2*narDays(c)))return s}return null}
/* Verbleibende offene Tage einschließlich heute (1 = nur heute) */
function narLeft(c,now){now=now||new Date();const s=narStart(c,now);if(!s)return narDays(c);const end=narAdd(s,narDays(c));let n=0;for(let d=narAdd(now,0);d<end;d=narAdd(d,1))n++;return n}
function narTest(){return ls.get('ot-nartest','')}
function narOpen(c){return narOpenAt(c)}
/* narOpen wird auch als filter-Callback benutzt (zweites Argument = Index), deshalb Datum nur hier */
function narOpenAt(c,now){return narTest()==c.id||!!narStart(c,now)}
function narNext(c){const now=new Date(),y=now.getFullYear();let s=c.d(y);s.setHours(0,0,0,0);if(s<now&&!narStart(c))s=c.d(y+1);return narStart(c)||s}
function narFmt(d){try{return d.toLocaleDateString(LANG||'de',{day:'numeric',month:'long'})}catch(e){return d.getDate()+'.'+(d.getMonth()+1)+'.'}}
function narHave(c){return!!(HJ.s.nar||{})[c.id]}
function hjSideOpen(){return HSIDE.filter(c=>c.nar?narOpen(c):HJ_SEASON())}
function hjSideLbl(c){if(!c.nar)return HJ_WLBL();const s=narStart(c)||narNext(c);return narFmt(s)}
function narCondOk(c){try{const h=game.history({verbose:true}),my=h.filter(m=>m.color==side);
 if(c.caps&&my.filter(m=>m.captured).length<c.caps)return false;
 if(c.ncaps&&my.filter(m=>m.captured&&m.piece=='n').length<c.ncaps)return false;
 if(c.castle){const i=my.findIndex(m=>m.flags.includes('k')||m.flags.includes('q'));if(i<0||i>=c.castle)return false}
 if(c.kingRest){const i=my.findIndex(m=>m.piece=='k'&&!m.flags.includes('k')&&!m.flags.includes('q'));if(i>=0&&i<c.kingRest)return false}
 if(c.minMoves&&my.length<c.minMoves)return false;
 if(c.maxMoves&&my.length>c.maxMoves)return false;
 return true}catch(e){stErr(e);return true}}
/* Kalender-Karte für die Spezial-Spalte und das Sticker-Album */
function narCard(){const now=new Date(),open=HNAR.filter(narOpen),nx=HNAR.filter(c=>!narOpen(c)).map(c=>({c,d:narNext(c)})).sort((a,b)=>a.d-b.d)[0],have=HNAR.filter(narHave).length;
 const sub=open.length?`<small><span>${esc(stT(['Heute aufgeschlagen','Open today']))}</span>: ${esc(HL(open[0],'t'))}</small>`:nx?`<small><span>${esc(stT(['Nächstes Blatt','Next sheet']))}</span>: ${esc(narFmt(nx.d))}</small>`:'';
 return`<button class="hjch hjspec narcard${open.length?' narnow':''}" id="narb"><span class="hjimg sm narpad"><span class="narday">${now.getDate()}</span><span class="narmon">${esc(now.toLocaleDateString(LANG||'de',{month:'short'}))}</span></span><span class="hjcht"><small>${icon('cal')} ${have} / ${HNAR.length} Sticker</small><b>${esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']))}</b>${sub}</span></button>`}
function narAlbum(){const tiles=HNAR.map(c=>{const op=narOpen(c),hv=narHave(c),d=narStart(c)||narNext(c);
  return`<button class="nart${hv?' have':''}${op?' open':''}" data-narch="${c.id}"${op||hv?'':' disabled'}><span class="narico" data-ui="background" style="--ui-background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}${c.big?'<i>★</i>':''}</span><b>${esc(HL(c,'t'))}</b><small>${esc(narFmt(d))}</small><small class="narst">${hv?'✓ '+esc(stT(['gesammelt','collected'])):op?esc(stT(['jetzt offen','open now'])):'🔒'}</small></button>`}).join('');
 const w=hjModal('narw',icon('cal')+' '+esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar'])),`<p class="hint">${esc(stT(['An kuriosen Tagen reißt Gustav ein Blatt ab. Jedes Blatt ist nur ein paar Tage offen – sammle alle Sticker!','On curious days Gustav tears off a sheet. Each sheet is only open for a few days – collect all the stickers!']))}</p><div class="nargrid">${tiles}</div>`);
 w.querySelectorAll('[data-narch]').forEach(b=>b.onclick=()=>{if(b.disabled)return;w.classList.add('hide');document.body.classList.remove('modal-on');HJ.open=b.dataset.narch;HJ.read=null;if(view!='held')goTab('held');setTimeout(()=>{hjRender();window.scrollTo({top:0,behavior:'smooth'})},60)})}
{const st=document.createElement('style');st.textContent=`.narpad{display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--art-white)!important;color:var(--art-grey17);border:2px solid var(--art-red44);border-top-width:10px}.narday{font-size:var(--fs-xl);font-weight:var(--fw-x);line-height:1}.narmon{font-size:var(--fs-xs);text-transform:uppercase;color:var(--art-red44)}.narnow .narpad{animation:stgpulse 1.6s ease-in-out infinite}.tvmt .narpad.tvmav{border-radius:var(--r-s);border-width:2px;border-top-width:8px;width:40px;height:44px;flex:0 0 40px}.tvmt .narpad .narday{font-size:var(--fs-l)}.tvmt .narpad .narmon{font-size:var(--fs-xs)}.narev.narnow{box-shadow:0 0 0 2px var(--art-amber54) inset}
.nargrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}.nart{display:flex;flex-direction:column;align-items:center;gap:calc(var(--sp-1) * 0.75);padding:var(--sp-2) var(--sp-1);border-radius:var(--r-m);border:1px solid var(--line);background:var(--card);text-align:center;cursor:pointer;color:inherit}.nart b{font-size:var(--fs-xs);line-height:1.2}.nart small{font-size:var(--fs-xs);color:var(--mute)}.nart[disabled]{cursor:default}.nart:not(.have) .narico{filter:grayscale(1);opacity:.45}.nart.open .narico{filter:none;opacity:1;animation:stgpulse 1.6s ease-in-out infinite}.nart.have{border-color:var(--art-amber54)}.narico{position:relative;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:var(--fs-2xl)}.narico i{position:absolute;right:-2px;top:-4px;font-style:normal;font-size:var(--fs-s);color:var(--art-amber54)}.nart .narst{font-weight:var(--fw-b)}`;document.head.appendChild(st)}


/* ================= Schlag-Effekte und Gegner-Szenen ================= */
const FX_ID=['lotte','ben','mira','kai','vera','turm','frost'];
const FX_EMO=['mut','schreck','matt','jubel'];
const FX_V={p:1,n:3,b:3,r:5,q:9,k:0};
function fxLevel(){let v=ls.get('ot-fx','voll');if(!['voll','dezent','aus'].includes(v))v='voll';try{if(v=='voll'&&matchMedia('(prefers-reduced-motion: reduce)').matches)v='dezent'}catch(e){stErr(e)}return v}
{const st=document.createElement('style');st.textContent=`
.fxl{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
.fxp{position:absolute;pointer-events:none}
.fxp .pc{position:absolute;inset:3%}
.fxsh{position:absolute;inset:0;background:var(--art-black);border-radius:var(--r-m);opacity:0}
.fxsc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-3);pointer-events:none}
.fxpo{width:min(52%,230px);aspect-ratio:1;border-radius:50%;overflow:hidden;border:4px solid var(--art-gold);background:var(--art-amber90) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:min(22cqw,90px);line-height:1}
.fxmini{position:absolute;top:4%;right:4%;width:24%;aspect-ratio:1;border-radius:50%;overflow:hidden;border:3px solid var(--art-gold);background:var(--art-amber90) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:9cqw}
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
function fxStars(l,cx,cy,n,dist){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=dist*(.5+Math.random()*.7),s=fxEl(l,{left:cx-7+'px',top:cy-7+'px',width:'14px',height:'14px',background:ART.amber55bb,clipPath:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'});
 fxA(s,[{transform:'scale(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1.4)`,opacity:0}],{duration:1100,delay:100,rm:1})}}
function fxBolt(l,cx,cy,w){const z=fxEl(l,{left:cx-w*.35+'px',top:cy-w*1.6+'px',width:w*.7+'px',height:w*1.6+'px',background:ART.amber55bb,clipPath:'polygon(60% 0,20% 55%,48% 55%,30% 100%,85% 38%,55% 38%,75% 0)'});fxA(z,[{opacity:0},{opacity:1,offset:.15},{opacity:.3,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:600,rm:1})}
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
/* Die Stellung bleibt beim Start frei. Nur das Ergebnis hat eine eigene Szene. */
function fxScene(kind){
 if(kind!=='matt'&&kind!=='jubel')return
 const lv=fxLevel(),party=game
 if(lv==='aus'||view!=='spiel'||!party)return
 const c=curChar();if(!c)return
 setTimeout(()=>{
  if(view!=='spiel'||mode!=='play'||game!==party||SPV.sel)return
  const L=fxLayer();if(!L)return;const{l}=L;l.querySelectorAll('.fxsh,.fxsc').forEach(e=>e.remove())
  const sh=fxEl(l,{},'fxsh'),sc=fxEl(l,{},'fxsc'),po=fxEl(sc,{},'fxpo')
  fxPort(po,c,kind)
  const close=()=>{fxA(sh,[{opacity:.5},{opacity:0}],{duration:300,rm:1});fxA(sc,[{opacity:1},{opacity:0}],{duration:300,rm:1})}
  setTimeout(()=>{sh.remove();sc.remove()},4700)
  const dim=lv=='voll'?.5:.35;fxA(sh,[{opacity:0},{opacity:dim}],{duration:400});
  const K=lv=='dezent'?[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}]:
   kind=='matt'?[{transform:'translateX(-140%) rotate(-540deg) scale(.15)',opacity:0},{transform:'rotate(0) scale(1.12)',opacity:1,offset:.75},{transform:'none',opacity:1}]:
   [{transform:'scale(.3)',opacity:0},{transform:'scale(1.15) translateY(-6%)',opacity:1,offset:.5},{transform:'translateY(2%)',offset:.75},{transform:'none',opacity:1}];
  const dur=lv=='dezent'?400:kind=='matt'?1300:800;fxA(po,K,{duration:dur,easing:'cubic-bezier(.2,.8,.3,1)'});
  if(kind=='matt'&&lv=='voll')setTimeout(()=>{if(po.isConnected)po.animate([{transform:'none'},{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:500,iterations:2})},dur+100);
  const stay=3800;setTimeout(()=>{if(sc.isConnected)close()},stay);
 },350)}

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
 return`<div class="hhchart ${up?'up':'down'}" title="${de?'Elo-Verlauf deiner letzten '+v.length+' Partien':'Elo trend of your last '+v.length+' games'}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${y(best)}" y2="${y(best)}" class="hhbest"/><polygon points="${x(0)},${H} ${pts} ${lx},${H}" class="hhfill"/><polyline points="${pts}" class="hhline" vector-effect="non-scaling-stroke"/></svg><span class="hhdot" data-ui="left top" style="--ui-left:${(lx/W*100).toFixed(1)}%;--ui-top:${(ly/H*100).toFixed(1)}%"></span><span class="hhbl" data-ui="top" style="--ui-top:${(y(best)/H*100).toFixed(1)}%">Best ${best}</span><div class="hhax"><span>${de?'vor '+v.length+' Partien':v.length+' games ago'}</span><span>${de?'heute':'today'}</span></div></div>`}
function hjSpark(h){if(!h||h.length<3)return'';const v=h.map(x=>x.r),mn=Math.min(...v),mx=Math.max(...v),W=90,H=22,sp=mx-mn||1;
 const pts=v.map((r,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(H-2-(r-mn)/sp*(H-4)).toFixed(1)}`).join(' ');
 return`<svg class="hjspark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
{const st=document.createElement('style');st.textContent=`.hjelo{display:flex;align-items:baseline;gap:var(--sp-1);margin:var(--sp-1) 0 calc(var(--sp-1) * 0.5)}.hjelo b{font-size:var(--fs-xl);line-height:1}.hjelo span{font-size:var(--fs-s);color:var(--mute)}.hjelo em{font-style:normal;font-weight:var(--fw-b);color:var(--art-pine36);font-size:var(--fs-s)}.hjelo em.neg,.hjtoast b.neg{color:var(--art-red60b)}.hjtoast b{color:var(--art-pine47)}.hjelo .hjspark{color:var(--mute)}.hhcard{background:var(--card);border:1px solid var(--line);border-radius:var(--r-l);padding:calc(var(--sp-1) * 3.5) var(--sp-4);margin-bottom:calc(var(--sp-1) * 2.5)}
.hhtop{display:flex;align-items:center;gap:var(--sp-3)}.hhav{position:relative;width:64px;height:64px;flex:none}.hhring{position:absolute;inset:0;width:64px;height:64px}.hhrb{fill:none;stroke:color-mix(in srgb,var(--mute) 25%,transparent);stroke-width:4}.hhrf{fill:none;stroke:var(--art-amber52);stroke-width:4;stroke-linecap:round}
.hhav .hjav{position:absolute;inset:6px;width:auto;height:auto;margin:0}.hhname{flex:1;min-width:0}.hhname b{display:block;font-size:var(--fs-l)}.hhname small{color:var(--mute);font-size:var(--fs-s)}
.hhstreak{display:flex;flex-direction:column;align-items:center;color:var(--art-amber55bbb);font-weight:var(--fw-x);font-size:var(--fs-m);line-height:1.1}.hhstreak small{font-size:var(--fs-xs);color:var(--mute);font-weight:var(--fw-m)}
.hhmid{display:flex;align-items:flex-end;gap:calc(var(--sp-1) * 3.5);margin-top:var(--sp-3)}.hhelo{flex:none}.hhelo b{font-size:var(--fs-3xl);line-height:1}.hhelo>span{font-size:var(--fs-s);color:var(--mute)}.hhelo small{display:block;font-size:var(--fs-s);margin-top:var(--sp-1);color:var(--mute)}.hhelo small.pos{color:var(--art-pine36)}.hhelo small.neg{color:var(--art-red60b)}
.hhchart{position:relative;flex:1;min-width:0;height:72px;margin-bottom:var(--sp-4);--c:var(--art-pine40)}.hhchart.down{--c:var(--art-red60b)}.hhchart svg{width:100%;height:100%;display:block;overflow:visible}.hhline{fill:none;stroke:var(--c);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.hhfill{fill:var(--c);opacity:.13}.hhbest{stroke:var(--mute);stroke-dasharray:3 3;opacity:.6;vector-effect:non-scaling-stroke}
.hhdot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--c);transform:translate(-50%,-50%)}.hhbl{position:absolute;right:0;transform:translateY(-115%);font-size:var(--fs-xs);color:var(--mute)}.hhax{position:absolute;left:0;right:0;bottom:-16px;display:flex;justify-content:space-between;font-size:var(--fs-xs);color:var(--mute)}
.hhnochart{flex:1;font-size:var(--fs-xs);color:var(--mute);text-align:right;padding-bottom:var(--sp-1)}
.hhfoot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--sp-3);border-top:1px solid var(--line);margin-top:var(--sp-3);padding-top:calc(var(--sp-1) * 2.5);font-size:var(--fs-xs);color:var(--mute)}.hhfoot>div{display:flex;flex-direction:column;gap:calc(var(--sp-1) * 1.25)}
.hhbar{display:block;height:6px;border-radius:var(--r-xs);background:color-mix(in srgb,var(--mute) 22%,transparent);overflow:hidden}.hhbar i{display:block;height:100%;background:var(--art-amber52);border-radius:var(--r-xs)}
.hhdots{display:flex;gap:var(--sp-1)}.hhdots i{flex:1;height:6px;border-radius:var(--r-xs);background:color-mix(in srgb,var(--mute) 22%,transparent)}.hhdots i.on{background:var(--art-amber52)}
.cobub.hjsay{flex-direction:row;margin-left:0}.cobub.hjsay .cotx{flex:1;border-radius:var(--r-xs) 16px 16px 16px}.cobub.hjsay .cobtns{justify-content:flex-end}.cobub.hjsay .cobtns .btn{width:auto;flex:none;padding:calc(var(--sp-1) * 1.75) calc(var(--sp-1) * 3.5);font-size:var(--fs-s)}
@media(min-width:700px){.hhcard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);grid-template-areas:"top mid" "foot mid";column-gap:24px}.hhtop{grid-area:top}.hhmid{grid-area:mid;margin-top:0;align-items:center}.hhfoot{grid-area:foot}.hhchart{height:96px}}
.hjsparkw{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;align-self:center}.hjsparkw small{font-size:var(--fs-xs);color:var(--mute)}`;document.head.appendChild(st)}

/* Taktik-Aufgabe teilen: Ausgangsstellung + komplette Lösung aus der Aufgabe */
function soShareTac(){const de=HJ_DE(),mv=TC.p.moves.split(' '),g=new Chess(TC.p.fen),sans=[];
 mv.forEach((u,i)=>{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(i>0&&m)sans.push(typeof de2s=='function'?de2s(m.san):m.san)});
 const w=hjModal('sow',icon('puzzle')+' '+(de?'Aufgabe als Rätsel schicken':'Send puzzle'),'');soShareDlg(w,TC.p.fen,mv,sans)}
function de2s(s){try{return de(s)}catch(x){return s}}

/* ================= Zugqualität, Stufen, Signaturzüge, Sterbe-Ebene, Drama-Leiste ================= */
const FXQ={'??':[ART.red41,1],'?':[ART.red52,1],'?!':[ART.amber41,1],'':[ART.grey52,1],'!':[ART.lime25,2],'!!':[ART.pine25,3]};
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
 const fl=fxEl(l,{left:cx-w*.45+'px',top:cy-w*.45+'px',width:w*.9+'px',height:w*.9+'px',borderRadius:'50%',background:ART.white});fxA(fl,[{opacity:.9,transform:'scale(.6)'},{opacity:0,transform:'scale(1.3)'}],{duration:240,rm:1});
 const n=Math.max(1,Math.min(4,Math.round(val/3+tier)));const cr=fxEl(l,{left:cx-w*.5+'px',top:cy-w*.5+'px',width:w+'px',height:w+'px'});
 cr.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 40 40"><g stroke="var(--art-grey17)" stroke-width="1.6" fill="none" stroke-linecap="round">${['M20 4 L17 14 L22 20 L18 30','M20 20 L30 16 L35 22','M22 20 L12 26 L8 34','M17 14 L8 10'].slice(0,n).map(d=>`<path d="${d}"/>`).join('')}</g></svg>`;
 fxA(cr,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.7},{opacity:0}],{duration:800*f,rm:1});
 const pc=vic.querySelector('.pc');if(pc){pc.style.transition='filter .35s';pc.style.filter='grayscale(1) brightness(1.3) opacity(.85)'}
 fxA(vic,[{transform:'rotate(0)',opacity:1},{transform:'rotate(-7deg)',offset:.3},{transform:`rotate(78deg) translate(${w*.12}px,${w*.08}px)`,opacity:0}],{duration:620*f,easing:'cubic-bezier(.5,0,.8,.5)',delay:120,rm:1});
 const so=fxEl(l,{left:cx-w*.2+'px',top:cy-w*.3+'px',width:w*.4+'px',height:w*.5+'px',borderRadius:'50% 50% 40% 40%',background:'rgba(230,241,251,.85)',border:'1px solid var(--art-sky72)'});
 fxA(so,[{transform:'translateY(0) scale(.6)',opacity:0},{transform:`translateY(${-w*.25}px) scale(1)`,opacity:.85,offset:.3},{transform:`translate(${w*.1}px,${-w*1.1}px) scale(.9)`,opacity:0}],{duration:900*f,delay:250,rm:1})}
/* Signaturzüge: klein (Stufe 2) oder über das ganze Brett (Stufe 3) */
function fxSig(l,b,a,cx,cy,w,full){const B=fxBoardRect(b,l);
 if(a=='b'){const len=full?B.w*1.5:w*3;const ln=fxEl(l,{left:cx-len/2+'px',top:cy-2+'px',width:len+'px',height:'4px',background:ART.white,borderRadius:'2px'});
  fxA(ln,[{transform:'rotate(-45deg) scaleX(0)',opacity:1},{transform:'rotate(-45deg) scaleX(1)',opacity:1,offset:.35},{transform:'rotate(-45deg) scaleX(1)',opacity:0}],{duration:full?900:500,rm:1});
  if(full){const k=(cy-B.y)+(cx-B.x);const mk=(cl,dx)=>{const e=fxEl(l,{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',background:'rgba(0,0,0,.16)',clipPath:cl});fxA(e,[{transform:'none',opacity:0},{transform:`translate(${dx}px,${dx}px)`,opacity:1,offset:.45},{transform:'none',opacity:0}],{duration:900,delay:180,rm:1})};
   mk(`polygon(0 0,${Math.min(k,B.w*2)}px 0,0 ${Math.min(k,B.h*2)}px)`,-6);mk(`polygon(${Math.min(k,B.w*2)}px 0,100% 0,100% 100%,0 100%,0 ${Math.min(k,B.h*2)}px)`,6)}}
 if(a=='r'){[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],i)=>{const ang=Math.atan2(dy,dx)*57.3,d=full?B.w*.6:w*1.4;const ar=fxEl(l,{left:cx-w*.25+'px',top:cy-w*.11+'px',width:w*.5+'px',height:w*.22+'px',background:ART.amber41,clipPath:'polygon(0 35%,65% 35%,65% 0,100% 50%,65% 100%,65% 65%,0 65%)'});
   fxA(ar,[{transform:`rotate(${ang}deg) translateX(0)`,opacity:1},{transform:`rotate(${ang}deg) translateX(${d}px)`,opacity:0}],{duration:full?600:400,delay:i*60,easing:'ease-in',rm:1})});
  if(full){const pole=fxEl(l,{left:cx+w*.1+'px',top:cy-w*.95+'px',width:'2px',height:w*.95+'px',background:ART.grey26b,transformOrigin:'50% 100%'}),fl=fxEl(l,{left:cx+w*.1+2+'px',top:cy-w*.95+'px',width:w*.5+'px',height:w*.32+'px',background:ART.red41,transformOrigin:'0 50%'});
   fxA(pole,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.2},{transform:'scaleY(1)',offset:.85},{transform:'scaleY(1)',opacity:0}],{duration:1500,delay:500,rm:1});fxA(fl,[{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.3},{transform:'scaleX(.8)',offset:.5},{transform:'scaleX(1)',offset:.85},{opacity:0}],{duration:1400,delay:650,rm:1})}}
 if(a=='n'){const steps=full?[[0,2],[0,1],[1,1],[1,0],[0,0]]:[[0,1],[0,0]];steps.forEach((p,i)=>{const t=fxEl(l,{left:cx-w/2-p[0]*w+'px',top:cy-w/2+p[1]*w+'px',width:w+'px',height:w+'px',background:ART.amber55bb});fxA(t,[{opacity:0},{opacity:.5},{opacity:0}],{duration:500,delay:i*100,rm:1})});
  fxParts(l,cx,cy+w*.3,full?8:3,{width:'6px',height:'6px',borderRadius:'50%',background:ART.grey68},w*(full?1.4:.6),600)}
 if(a=='q'){for(let i=0;i<8;i++){const h=full?B.w*.7:w*1.4,r=fxEl(l,{left:cx-1.5+'px',top:cy-h+'px',width:'3px',height:h+'px',background:ART.amber55bb,transformOrigin:'50% 100%'});
  fxA(r,[{opacity:0,transform:`rotate(${i*45}deg) scaleY(.1)`},{opacity:.9,transform:`rotate(${i*45}deg) scaleY(1)`,offset:.4},{opacity:0,transform:`rotate(${i*45}deg) scaleY(1)`}],{duration:full?900:500,rm:1})}}
 if(a=='k'){const rg=fxEl(l,{left:cx-w*.55+'px',top:cy-w*.55+'px',width:w*1.1+'px',height:w*1.1+'px',borderRadius:'50%',border:'3px solid var(--art-amber41)'});fxA(rg,[{transform:'scale(.4)',opacity:1},{transform:`scale(${full?8:2})`,opacity:0}],{duration:full?900:500,rm:1});
  if(full){const me=b.querySelectorAll(`piece.${fxBoardSide(b)=='w'?'white':'black'}`);me.forEach((p,i)=>{try{p.animate([{scale:'1'},{scale:'1 .86',offset:.4},{scale:'1'}],{duration:700,delay:250+i*25})}catch(x){}})}}
 if(a=='p'){if(full){const row=Math.round((cy-B.y)/w-.5);for(let x=0;x<8;x++){const gx=B.x+x*w;if(Math.abs(gx+w/2-cx)<w/2)continue;const g=fxEl(l,{left:gx+'px',top:B.y+row*w+'px',width:w+'px',height:w+'px'});g.innerHTML=`<span class="pc w pp" data-ui="highlight"></span>`;
   fxA(g,[{transform:`translateY(${w*.5}px)`,opacity:0},{transform:'translateY(0)',opacity:1,offset:.4},{transform:`translateY(${-w*.3}px)`,opacity:0}],{duration:900,delay:Math.abs(gx-cx)/w*60,rm:1})}}
  else{const p=fxEl(l,{left:cx-w*.4+'px',top:cy-w*.4+'px',width:w*.8+'px',height:w*.8+'px',borderRadius:'50%',border:'2px solid var(--art-grey80)'});fxA(p,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.3)',opacity:0}],{duration:400,rm:1})}}}
function fxBoardSide(b){try{if(view=='spiel'&&mode=='play')return side}catch(e){stErr(e)}return'w'}
function fxFlash(l,b,col,op,dur){const B=fxBoardRect(b,l);const e=fxEl(l,{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',background:col,borderRadius:'6px'});fxA(e,[{opacity:0},{opacity:op},{opacity:0}],{duration:dur,rm:1})}
/* Hauptablauf eines Schlags */
function fxCap(r,by,bd,q){
 if(!r||!r.captured)return;const lv=fxLevel();if(lv=='aus')return;const inGame=view=='spiel'&&mode=='play';
 const L=fxLayer(bd);if(!L)return;const{b,l}=L;const R=fxRect(b,l,r.to);if(!R)return;
 const w=R.w,cx=R.x+w/2,cy=R.y+w/2,col=r.color=='w'?'b':'w';q=q||'';let tier=FXQ[q]?FXQ[q][1]:1;if(lv=='dezent'||fxBlitz())tier=1;
 const mine=inGame&&by=='bot',val=FX_V[r.captured]||1;
 const vic=fxGhost(l,R,col,r.captured);
 if(r.konter)fxFlash(l,b,ART.red59b,.38,560);else if(mine&&lv=='voll')fxFlash(l,b,ART.red59b,.16,480);
 if(q=='??')fxFlash(l,b,ART.grey36,.28,800);
 fxDie(l,vic,cx,cy,w,mine,tier,val);
 const th=inGame&&!mine?fxTheme():'',sc=th=='ice'?ART.sky83:th=='shadow'?ART.grey17:col=='w'?ART.amber94:ART.grey10;
 if(tier>=2){fxSig(l,b,r.piece,cx,cy,w,tier==3);fxParts(l,cx,cy,tier==3?10:7,{width:w*.28+'px',height:w*.28+'px',background:sc,clipPath:'polygon(50% 0,100% 100%,0 70%)'},w*(tier==3?2:1.4));
  fxParts(l,cx,cy,tier==3?9:5,{width:'13px',height:'13px',background:ART.amber55bb,clipPath:FX_STAR},w*(tier==3?1.8:1.2),1000);if(th=='storm')fxBolt(l,cx,cy,w);if(lv=='voll')fxShake(b);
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
 el.innerHTML=`<span class="fxdri"><span class="pc ${mine?fxBoardSide(b):(fxBoardSide(b)=='w'?'b':'w')} p${v}"></span></span><span class="fxdrt">${who?`<b>${esc(who)}</b> `:''}${esc(txt)}</span><svg width="46" height="20" viewBox="0 0 46 20" aria-hidden="true"><path d="M0 10 L10 10 L13 3 L16 17 L19 10 L46 10" stroke="var(--art-pine58)" stroke-width="2" fill="none"/></svg>`;
 fxA(el,[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none',offset:.12},{opacity:1,transform:'none',offset:.85},{opacity:0}],{duration:2400,rm:1});
 setTimeout(()=>{const p=el.querySelector('path');if(p){p.setAttribute('d','M0 10 L46 10');p.setAttribute('stroke',ART.red59b)}},900)}
{const st=document.createElement('style');st.textContent=`.fxbad{position:absolute;min-width:22px;height:22px;padding:0 calc(var(--sp-1) * 1.25);border-radius:var(--r-m);font:600 var(--fs-s)/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;color:var(--art-white);border:2px solid var(--art-white);pointer-events:none;z-index:2}
.fxdr{position:absolute;display:flex;align-items:center;gap:calc(var(--sp-1) * 2.5);height:40px;padding:0 calc(var(--sp-1) * 2.5);box-sizing:border-box;border-radius:var(--r-m);background:var(--art-grey17);color:var(--art-gold93);pointer-events:none;z-index:3}
.fxdri{position:relative;width:28px;height:28px;flex:0 0 28px;filter:grayscale(1)}.fxdri .pc{position:absolute;inset:0}
.fxdrt{flex:1;min-width:0;font-style:italic;font-size:var(--fs-s);line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.fxdrt b{font-style:normal;color:var(--art-amber72b)}`;document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent=`.tvmini{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:calc(var(--sp-1) * 2.5);margin:calc(var(--sp-1) * 2.5) 0}
.tvmt{display:flex;align-items:center;gap:calc(var(--sp-1) * 2.5);text-align:left;background:var(--surf,var(--card));border:0;border-radius:var(--r-l);padding:calc(var(--sp-1) * 2.5) var(--sp-3);cursor:pointer;color:var(--ink);font:inherit;min-width:0}
.tvmt .crest{width:40px;height:46px;flex:0 0 40px}.tvmtx{display:flex;flex-direction:column;min-width:0;flex:1}.tvmtx small{font-size:var(--fs-xs);color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tvmtx b{font-size:var(--fs-m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tvmpr{display:block;height:4px;border-radius:var(--r-xs);background:var(--line);margin:var(--sp-1) 0 calc(var(--sp-1) * 0.5);overflow:hidden}.tvmpr i{display:block;height:100%;background:var(--ok,var(--art-pine49))}
.tvmtab{width:100%;border-collapse:collapse;margin:calc(var(--sp-1) * 2.5) 0}.tvmtab td{padding:calc(var(--sp-1) * 1.75) var(--sp-1);border-bottom:1px solid var(--line)}.tvmtab td:last-child{text-align:right;font-weight:var(--fw-b)}
#tview .tvmini{order:8}.hjmap2:before{display:none}
.hjcols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:calc(var(--sp-1) * 3.5);margin-top:calc(var(--sp-1) * 2.5)}.hjcol>.gl-h{margin:var(--sp-1) 0 0}.hjcol .hjmap{margin-top:var(--sp-2)}
.hjspec{width:100%}.hjinfo{cursor:default}.hjav2{background-size:cover;background-position:center}
@media(max-width:699px){.hjcols{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:var(--sp-2)}.hjcols .hjmap{gap:calc(var(--sp-1) * 1.5)}.hjcols .hjch{gap:var(--sp-2);padding:calc(var(--sp-1) * 1.25);border-radius:var(--r-m)}.hjcols .hjimg.sm{width:44px;height:44px;border-radius:var(--r-s)}.hjcols .hjimg .hjico{font-size:var(--fs-xl)}
 .hjcols .hjcht{min-width:0}.hjcols .hjcht b{font-size:var(--fs-s);line-height:1.2;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hjcols .hjcht small{font-size:var(--fs-xs);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hjcols .hjmap:not(.hjmap2):before{left:26px}}`;document.head.appendChild(st)}

/* ================= Trainer-Seite: alles als kompakte Kacheln mit Popup ================= */
function tvPop(title,nodes,after,origin){let w=$('tvpw');if(!w){w=document.createElement('div');w.id='tvpw';w.className='cedw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');document.body.appendChild(w)}
 w.innerHTML=`<div class="ced hjmod tvpop"><div class="ced-h"><b>${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button></div><div class="ced-b"></div></div>`;
 const body=w.querySelector('.ced-b'),back=[];nodes.filter(Boolean).forEach(n=>{const ph=document.createComment('tvpop');n.parentNode.insertBefore(ph,n);back.push([n,ph]);body.appendChild(n)});
 w.classList.remove('hide');document.body.classList.add('modal-on');
 const close=()=>{back.forEach(([n,ph])=>{try{ph.parentNode.insertBefore(n,ph);ph.remove()}catch(e){stErr(e)}});w.classList.add('hide');document.body.classList.remove('modal-on');w.onkeydown=null;origin?.focus()};
 if(origin)w.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
 w.querySelector('[data-x]').onclick=close;w.onclick=e=>{if(e.target===w)close()};body.addEventListener('click',e=>{if(e.target.closest('[data-tvgo],.cobtns .btn'))setTimeout(close,0)});if(after)after(body);return w}
function tvMini(id,ico,lbl,val,sub,extra){return`<button class="tvmt" id="${id}">${ico}<span class="tvmtx"><small>${lbl}</small><b>${val}</b>${extra||''}<small>${sub}</small></span></button>`}
/* „Aus deinen Partien“: beschreibende Beobachtung aus derselben Stichprobe wie der Tagesplan (gameSample/tacticFocus).
   Liest ot-today nur, erzeugt oder ändert den Plan nie. */
function devObs(){
 if(!TV.data)return{state:'loading'}
 const now=Date.now(),reset=HJ.s.rst||0,games=TV.data.games||[]
 const sample=ST_LEARNING.gameSample(games,now,reset)
 if(sample.length<3)return{state:'few',n:sample.length,other:games.length>sample.length}
 const range=tvRange(sample[sample.length-1].played_at*1000,sample[0].played_at*1000)
 let r=null;try{r=ST_LEARNING.tacticFocus(tdEvents().items,now,games,tvPuzzleRating(),reset)}catch(e){stErr(e)}
 if(!r||!r.motif)return{state:'none',range}
 return{state:'obs',r,range,plan:devPlan(r)}
}
function devPlan(r){let P=null;try{P=JSON.parse(ls.get('ot-today','null'))}catch(e){return'none'}
 if(!P||P.v!==2||P.d!==hjToday()||P.coach!==tdMentor().id||!Array.isArray(P.tasks))return'none'
 const t=P.tasks.find(t=>t.action==='tac'&&!t.done),p=t&&t.practice;if(!t||!p||!p.motif)return'none'
 if(p.motif!==r.motif||t.theme!==r.theme)return'none'
 const same=p.hits===r.hits&&p.total===r.total&&p.last===r.last
 if(!same)return'conflict'
 if(!Array.isArray(p.ids)||p.ids.join()!==(r.ids||[]).join()||p.from!==r.from||p.to!==r.to)return'none'
 return'link'}
function devHTML(){const o=devObs()
 if(o.state==='loading'||o.state==='none')return''
 if(o.state==='few')return`<section class="tvFrom"><p class="tvFromMin">${o.other?esc(stT(['Für einen Hinweis fehlen noch passende Analysen','A hint still needs suitable analyses']))+' · ':''}${esc(T('dev.minimum',{n:o.n}))}</p>${o.other?`<details class="tvFromWhy"><summary>${esc(stT(['Welche Partien zählen?','Which games count?']))}</summary><p>${esc(stT(['Es zählen analysierte Partien der letzten 28 Tage, in denen du eine eigene Farbe hattest und die Analyse Fehlermotive erkannt hat – höchstens die letzten fünf. Neue Partien holst du unter „Meine Partien“.','Analysed games from the last 28 days count if you played one of the colours and the analysis found mistake motifs – at most the last five. Fetch new games under “My games”.']))}</p></details>`:''}</section>`
 if(o.plan==='conflict')return''
 const r=o.r
 return`<section class="tvFrom" aria-labelledby="tvFromH"><div class="tvFromH"><h3 id="tvFromH">${esc(T('dev.fromGames'))}</h3><small>${esc(o.range)}</small></div>
  <p>${esc(T('dev.'+r.motif,{n:r.hits,m:r.total}))}</p>
  ${o.plan==='link'?`<div class="tvFromPlan"><b>${esc(T('dev.planned',{theme:tvTheme(r.theme)}))}</b><button type="button" class="btn" id="devPlan">${esc(T('train.preview'))} ${icon('chevron','devGo')}</button></div>`:''}</section>`}
function tvDevelopment(){
 const block=$('tvDevelopment'),cards=[...$('tvprog').querySelectorAll('.tvpg')]
 const today=trainingDay(Date.now()),history=trainingHistory(today)
 const days=Array.from({length:7},(_,i)=>today-6+i)
 const count=days.filter(day=>history[day]).length
 const weekday=new Intl.DateTimeFormat(LANG,{weekday:'short',timeZone:'UTC'})
 const week=days.map(day=>`<span><small>${esc(weekday.format(new Date(day*86400000)))}</small><i>${history[day]?icon('check'):'–'}</i></span>`).join('')
 const rows=cards.map((card,i)=>{
  const title=card.querySelector('.tvpgh span').textContent
  const last=card.dataset.last
  const dates=[...card.querySelectorAll('.tvpgx span')].map(e=>e.textContent)
  const chart=card.querySelector('svg').cloneNode(true)
  chart.setAttribute('aria-hidden','true')
  return `<button type="button" class="tvmt" data-tvc="${i}" aria-haspopup="dialog">
   <span class="tvSeriesName">${esc(title)} ${icon('chevron')}</span>
   <span class="tvValues">${esc(card.dataset.start)} → <b>${esc(last)}</b></span>
   <span class="tvmsv">${chart.outerHTML}</span>
   <small>${card.dataset.meta?`<b>${esc(card.dataset.meta)}</b> `:''}${esc(card.dataset.range||dates.join(' – '))}</small></button>`
 }).join('')
 block.innerHTML=`<div class="tvDevHead"><h2 id="tvDevTitle">${esc(T('profile.development'))}</h2>
  <span>${esc(T('profile.activeWeek',{n:count}))}</span></div>
  <div class="tvWeek">${week}</div>
  ${rows?`<div class="tvSeries">${rows}</div>`:`<p class="hint">${esc(T(stgCur()>=2?'profile.firstTrend':'profile.firstGames'))}</p>`}${(()=>{try{return devHTML()}catch(e){stErr(e);return''}})()}`
 block.insertAdjacentHTML('beforeend',studyProfile())
 const replay=$('studyGameReplay')
 if(replay)replay.onclick=()=>studyStart('game',HJ.s.study.game)
 {const b=$('devPlan');if(b)b.onclick=tdGoPlan}
 block.querySelectorAll('[data-tvc]').forEach(button=>button.onclick=()=>{
  const card=cards[+button.dataset.tvc]
  const popup=tvPop(esc(card.querySelector('.tvpgh span').textContent),[card],null,button)
  const close=popup.querySelector('[data-x]')
  close.focus()
 })
}
function tvCompact(){const tv=$('tview');if(!tv)return;const de=HJ_DE();let g=$('tvgrid');if(!g){g=document.createElement('div');g.id='tvgrid';tv.insertBefore(g,tv.firstChild)}
 ['tvrate','tvprog','tvnet','tvnote','tvcosel','tvhello'].forEach(id=>{const e=$(id);if(e)e.classList.add('tvbig')});
 /* Du */
 try{hjEloInit()}catch(e){stErr(e)}const rt=(TV.rt)||{},li=rt.li&&(rt.li.rapid||rt.li.blitz||rt.li.classical),cc=rt.cc&&(rt.cc.rapid||rt.cc.blitz),lE=((HJ.s.eloH||[]).slice(-1)[0]);
 const ext=[li?'Lichess '+(li.r||li):'',cc?'Chess.com '+(cc.r||cc):''].filter(Boolean).join(' · ')||(de?'nur Schachtrainer':'Schachtrainer only');
 const co=coach(),A=hjAch(),aok=A.filter(a=>a.ok).length,B=HJ.s.badges||[];
 const rec=(()=>{const b=$('tvhello')&&$('tvhello').querySelector('[data-tvgo]');return b?b.textContent:(de?'Kommentar lesen':'Read comment')})();
 let h=`<p class="gl-h">${esc(T('tab.profile'))}</p><div class="tvmini">`;
 h+=tvMini('tvc-elo',hjCrest({ico:'♞',col:[ART.amber57b,ART.amber24],ok:true},true),'Elo',`${HJ.s.elo||'–'}${lE&&lE.d?` <em class="${lE.d<0?'neg':'pos'}">${lE.d>0?'+':'−'}${Math.abs(lE.d)}</em>`:''}`,esc(ext));
 h+=`<button class="tvmt" id="tvc-co"><span class="coav tvmav"${hjAv(co.id)}>${co.e}</span><span class="tvmtx"><small>${esc(T('profile.coach'))}</small><b>${esc(co.n)}</b><small>${esc(rec)}</small>${(()=>{const m=tdMentor();return m.id!==co.id?`<small>${esc(stT(['Heute im Tagesplan: {n}, {r}','Today\'s plan: {n}, {r}']).replace('{n}',m.n).replace('{r}',tdRole(m)))}</small>`:''})()}</span></button>`;
 h+='</div>';
 /* Trophäen: Errungenschaften, Wappen, Narrenkalender – ein offenes Kalenderblatt erscheint nur in seiner Woche */
 let tr='';try{const op=HNAR.filter(narOpen),hv=HNAR.filter(narHave).length,nx=HNAR.filter(c=>!narOpen(c)).map(c=>({c,d:narNext(c)})).sort((a,b)=>a.d-b.d)[0];
  op.forEach(c=>{const st=narStart(c)||new Date(),en=new Date(st.getTime()+(narDays(c)-1)*HJ_DAY);tr+=`<button class="tvmt narev${narHave(c)?'':' narnow'}" data-narev="${c.id}"><span class="narico tvmav" data-ui="background" style="--ui-background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}</span><span class="tvmtx"><small>${icon('cal')} <span>${esc(stT(['Heute aufgeschlagen','Open today']))}</span></small><b>${esc(HL(c,'t'))}</b><small>${narHave(c)?icon('check')+' '+esc(stT(['gesammelt','collected'])):'<span>'+esc(stT(['offen bis','open until']))+'</span> '+esc(narFmt(en))}</small></span></button>`});
  tr+=tvMini('tvc-ach',hjBadge({ico:'🏅',col:[ART.amber57b,ART.amber24],n:aok?1:0},true),de?'Errungenschaften':'Achievements',`${aok} / ${A.length}`,de?'alle ansehen →':'view all →');
  tr+=tvMini('tvc-crest',hjCrest(B.length?{ico:(WM_T[B[0].type]||WM_T.play).ico,col:(WM_T[B[0].type]||WM_T.play).col,ok:true,wk:B[0].wk}:{ico:'🛡️',col:[ART.blue66,ART.blue30],ok:false},true),de?'Wappen':'Crests',String(B.length),esc(T('profile.collect')));
  const goals=tvLearningGoals(),earned=goals.filter(g=>g.best);
  const top=goals.reduce((a,b)=>a.best>=b.best?a:b);
  tr+=tvMini('tvc-learning',tvLearningCrest(top),esc(T('skill.title')),`${earned.length} / ${goals.length}`,
    TV_METALS.slice(1).map((_,i)=>esc(tvMetal(i+1))+' '+goals.filter(g=>g.best===i+1).length).join(' · '));
  const now=new Date();tr+=`<button class="tvmt" id="tvc-nar"><span class="hjimg sm narpad tvmav"><span class="narday">${now.getDate()}</span><span class="narmon">${esc(now.toLocaleDateString(LANG||'de',{month:'short'}))}</span></span><span class="tvmtx"><small>${esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']))}</small><b>${hv} / ${HNAR.length} Sticker</b><small>${op.length?esc(stT(['jetzt offen','open now'])):nx?'<span>'+esc(stT(['Nächstes Blatt','Next sheet']))+'</span>: '+esc(narFmt(nx.d)):''}</small></span></button>`}catch(e){stErr(e)}
 let tro=$('tvtro');if(!tro){tro=document.createElement('details');tro.id='tvtro'}const tt=$('tvtiles');if(tt&&tt.parentNode&&tro.previousElementSibling!==tt)tt.parentNode.insertBefore(tro,tt.nextSibling);else if(!tro.parentNode)tv.appendChild(tro);
 tro.innerHTML=`<summary>${icon('trophy')} <span>${de?'Trophäen':'Trophies'}</span></summary><div class="tvmini">${tr}</div>`;
 tvDevelopment()
 const net=$('tvnet')&&$('tvnet').childElementCount?{outerHTML:$('tvnet').outerHTML.replace('id="tvnet"','class="tvmnetsvg"')}:null;let best='';try{const sk=TV.sk;const ok=TVK.filter(k=>sk&&sk[k]&&sk[k].v!=null);if(ok.length){const b=ok.sort((a,c)=>sk[c].v-sk[a].v)[0];best=(de?'stärkste: ':'best: ')+sk[b].l+' '+Math.round(sk[b].v*10)+' %'}}catch(e){stErr(e)}
 // Das Netz ergänzt die fünf Lernbereiche direkt unter den Trophäen.
 const oldNet=$('tvc-net')
 if(oldNet)oldNet.remove()
 $('tvskills').insertAdjacentHTML('beforeend',`<button type="button" class="tvmt tvmc" id="tvc-net"><span class="tvmtx"><small>${de?'Fähigkeiten':'Skills'}</small><b>${esc(best||(de?'Skill-Netz':'Skill web'))}</b>${net?`<span class="tvmnet">${net.outerHTML}</span>`:''}</span></button>`);
 if(window.__SERVER&&!$('tvc-cloud'))g.insertAdjacentHTML("afterend",`<section class="jrCloud"><button class="btn" id="tvc-cloud" aria-controls="hjboard" aria-expanded="false">${icon('trophy')} ${esc(HJT('board'))}</button><div id="hjboard" hidden></div></section>`)
 g.innerHTML=h;
 const details=$('tvBreakdown')
 details.querySelector('summary').textContent=T('profile.skills')
 const measured=$('tvskills').querySelector('[data-measured="yes"]')
 $('tvc-net').classList.toggle('hide',!best)
 details.classList.toggle('noMetrics',!measured&&!best)
 if($('tvc-cloud')){
  $('tvc-cloud').onclick=()=>{
   const board=$('hjboard')
   board.hidden=!board.hidden
   $('tvc-cloud').setAttribute('aria-expanded',String(!board.hidden))
   if(!board.hidden){HJ.det=null;board.textContent=HJT('load');hjBoard()}
  }
 }
 $('tvc-elo').onclick=()=>tvPop('Elo',[$('tvrate')]);
 $('tvc-co').onclick=()=>tvPop(esc(de?'Dein Trainer':'Your coach'),[$('tvcosel'),$('tvhello')]);
 const learning=$('tvc-learning');if(learning)learning.onclick=()=>tvCrestCollection();
 $('tvc-ach').onclick=hjAchOpen;{const c=$('tvc-crest');if(c)c.onclick=hjAchOpen;const n=$('tvc-nar');if(n)n.onclick=narAlbum;document.querySelectorAll('#tvtro [data-narev]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.narev;HJ.read=null;goTab('held');setTimeout(()=>{hjRender();window.scrollTo({top:0,behavior:'smooth'})},60)})}
 $('tvc-net').onclick=()=>tvPop(esc(de?'Fähigkeiten':'Skills'),[$('tvnet'),$('tvnote')]);
 try{tvGamesRow()}catch(e){stErr(e)}
}
{const st=document.createElement('style');st.textContent=`#tview .tvbig{display:none!important}#tview #wmach{display:none}.tvpop .tvbig{display:block!important}.tvpop #tvprog .tvpg,.tvpop .tvpg{display:block}
#tview #tvgrid{order:1}#tview .tvmh{order:2}#tview .tvmini{order:3}#tview #tvtro{order:4}
.tvmt .tvmav{width:40px;height:40px;flex:0 0 40px;font-size:var(--fs-xl);border-radius:50%;background-size:cover;background-position:center;display:inline-flex;align-items:center;justify-content:center}
.tvmtx b em{font-style:normal;font-size:var(--fs-xs);font-weight:var(--fw-b)}.tvmtx b em.neg{color:var(--art-red60b)}.tvmtx b em.pos{color:var(--art-pine47)}
.tvmc{align-items:stretch}.tvmsv{display:block;height:30px;margin-top:var(--sp-1)}.tvmsv svg{width:100%;height:30px}.tvmsv .ar{fill:var(--line)}.tvmsv .ln{fill:none;stroke:var(--art-amber60bbb);stroke-width:3}.tvmsv .pt{display:none}
.tvmnet{display:block;height:70px;margin-top:calc(var(--sp-1) * 0.5)}.tvmnet svg{width:100%;height:70px}.tvmnet text{display:none}.tvmnet .g{fill:none;stroke:var(--mute);stroke-width:2;opacity:.45}.tvmnet .poly{fill:color-mix(in srgb,var(--ok) 22%,transparent);stroke:var(--ok);stroke-width:3}.tvmnet .pt{fill:var(--ok)}
.tvpop .ced-b>#tvnet svg{max-width:420px;margin:0 auto;display:block}`;document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent=`button.ach{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:var(--sp-1);border-radius:var(--r-m)}button.ach:hover{background:var(--surf,var(--card))}
.achc{position:relative;display:inline-block}.achn{position:absolute;right:-4px;bottom:2px;background:var(--art-gold);color:var(--art-grey17);font:700 var(--fs-xs)/1 system-ui,sans-serif;font-style:normal;padding:calc(var(--sp-1) * 0.75) calc(var(--sp-1) * 1.25);border-radius:var(--r-s);border:2px solid var(--bg,var(--art-white))}
.achp{display:block;width:80%;height:4px;border-radius:var(--r-xs);background:var(--line);overflow:hidden;margin:calc(var(--sp-1) * 0.5) auto}.achp i{display:block;height:100%;background:var(--ok,var(--art-pine49))}.achp.big{width:100%;height:6px;margin:var(--sp-2) 0 var(--sp-1)}
.achdet{background:var(--surf,var(--card));border-radius:var(--r-l);padding:var(--sp-3) calc(var(--sp-1) * 3.5);margin:0 0 var(--sp-3)}.achdh{display:flex;align-items:center;gap:var(--sp-3)}.achdh .crest{width:52px;height:60px}.achdh>div{flex:1;display:flex;flex-direction:column}.achdh b{font-size:var(--fs-m)}.achdh small{color:var(--mute)}.achdet p{margin:calc(var(--sp-1) * 2.5) 0 0;line-height:1.5}`;document.head.appendChild(st)}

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
function cpWdl(w,d,l){const t=w+d+l;if(!t)return'';const P=x=>Math.round(x/t*100);return`<i class="cpwdl"><i data-ui="width win" style="--ui-width:${P(w)}%"></i><i data-ui="width draw" style="--ui-width:${P(d)}%"></i><i data-ui="width loss" style="--ui-width:${P(l)}%"></i></i><small>${w} S · ${d} R · ${l} N</small>`}
function cpData(key){const de=HJ_DE(),B=(HJ.board&&HJ.board.list)||[];
 if(key=='held'){const S=HJ.s,o=Object.values(S.opp||{}),w=o.reduce((a,x)=>a+(x.w||0),0),d=o.reduce((a,x)=>a+(x.d||0),0),l=o.reduce((a,x)=>a+(x.l||0),0),ri=B.findIndex(r=>r.me),sk=(typeof TV!='undefined')&&TV.sk,tg=[];
  if(sk){const L=Object.keys(CP_SK).filter(k=>sk[k]&&sk[k].v!=null).sort((a,b)=>sk[b].v-sk[a].v);if(L.length){tg.push(['ok',(de?'stark: ':'strong: ')+CP_SK[L[0]][de?0:1]]);if(L.length>1)tg.push(['bad',(de?'übt noch: ':'working on: ')+CP_SK[L[L.length-1]][de?0:1]])}}
  if(hjStreak())tg.push(['hot',''+hjStreak()+(de?' Tage Serie':'-day streak')]);
  return{kind:'me',badge:de?'Du':'You',av:`<span class="cpav hjav"${hjAv('held')}>${esc(hjName().trim().slice(0,1).toUpperCase())}</span>`,n:hjName(),sub:(S.title||HJT('appr'))+(S.ngp?' · '+HJT('ngptag',{n:S.ngp+1}):''),q:S.q||'',edit:1,
   elo:S.elo,rank:ri>=0&&B.length>1?[ri+1,B.length]:null,eh:(S.eloH||[]).slice(-20).map(x=>x.r),best:S.eloBest,tot:[w,d,l],tags:tg,ach:cpAchTop(S),acts:[['ach',de?'Alle Errungenschaften':'All achievements']]}}
 if(key.startsWith('nc:')){const r=B[+key.slice(3)];if(!r)return null;if(r.me)return cpData('held');const P=r.prof,tg=[];
  if(r.streak)tg.push(['hot',''+r.streak+(de?' Tage Serie':'-day streak')]);if(r.ch)tg.push(['',(de?'Kapitel ':'Chapter ')+Math.min(r.ch+1,HCH.length)]);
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
 let h=`<div class="cphero cp-${D.kind}"><span class="cpbadge">${esc(D.badge)}</span>${D.av}<b class="cpname">${esc(D.n)}</b>${D.sub?`<small>${esc(D.sub)}</small>`:''}${D.q?`<q class="cpq">${esc(D.q)}</q>`:D.edit?`<small class="cpq0">${de?'Noch kein Spruch – tippe auf „Spruch ändern“.':'No motto yet.'}</small>`:''}${D.lock?`<small class="cplock">${icon('lock')} ${esc(D.lock)}</small>`:''}</div>`;
 if(D.desc)h+=`<p class="cpdesc">${esc(D.desc)}</p>`;
 if(D.elo!=null)h+=`<div class="cpelo"><div><b>${D.elo||'–'}</b> <span>Elo</span>${D.rank?`<small>${de?'Rang':'Rank'} ${D.rank[0]} ${de?'von':'of'} ${D.rank[1]}</small>`:D.kind!='me'&&D.kind!='nc'?`<small>${de?'Spielstärke':'Strength'}</small>`:''}</div>${D.eh&&D.eh.length>=3?cpSpark(D.eh,D.best):''}</div>`;
 let st='';
 if(D.tot&&D.tot[0]+D.tot[1]+D.tot[2])st+=`<div class="cpst"><span>${de?'Partien gegen Bots':'Games vs bots'}</span><b>${D.tot[0]+D.tot[1]+D.tot[2]}</b>${cpWdl(...D.tot)}</div>`;
 if(D.vs){const t=D.vs[0]+D.vs[1]+D.vs[2];st+=`<div class="cpst"><span>${de?'Deine Bilanz (du : '+D.n+')':'Your record (you : '+D.n+')'}</span><b>${t?D.vs[0]+' : '+D.vs[2]:'–'}</b>${t?cpWdl(D.vs[0],D.vs[1],D.vs[2]):`<small>${de?'noch keine Partie':'no game yet'}</small>`}</div>`}
 if(st)h+=`<div class="cpstats">${st}</div>`;
 if(D.priv)h+=`<p class="hint">${de?'Mehr zeigt dieser Spieler nicht – er hat seine Charakterseite nicht freigegeben.':'This player keeps their character page private.'}</p>`;
 if(D.tags&&D.tags.length)h+=blk(de?'Spielstil':'Style',`<div class="cptags">${D.tags.map(([c,t])=>`<span class="cptag ${c}">${c=='hot'?icon('flame')+' ':''}${esc(t)}</span>`).join('')}</div>`);
 if(D.ach)h+=blk(de?'Top-Errungenschaften':'Top achievements',D.ach.length?`<div class="cpach">${D.ach.map(a=>`<span><i>${icx(a.ico)}</i><small>${esc(a.t)}${a.lv>1?' ×'+a.lv:''}</small></span>`).join('')}</div>`:`<small class="hint">${de?'Noch keine.':'None yet.'}</small>`);
 if(D.edit)h+=`<div class="cpedit hide" id="cpedit"><input id="cpq" maxlength="80" placeholder="${de?'Dein Spruch, z. B. „Ich opfere gern.“':'Your motto'}" value="${esc(D.q||'')}"><button class="btn pri" id="cpqs">${de?'Speichern':'Save'}</button></div>`;
 const A=[...(D.edit?[['quote',de?'Spruch ändern':'Edit motto']]:[]),...D.acts];
 if(A.length)h+=`<div class="cpacts">${A.map(([k,t],i)=>`<button class="btn${i==A.length-1&&k!='quote'?' pri':''}" data-cpa="${k}">${esc(t)}</button>`).join('')}</div>`;
 const w=hjModal('cpw',esc(de?'Charakter':'Character'),h);
 const close=()=>{w.classList.add('hide');document.body.classList.remove('modal-on')};
 w.querySelectorAll('[data-cpa]').forEach(b=>b.onclick=()=>{const k=b.dataset.cpa;
  if(k=='quote'){$('cpedit').classList.toggle('hide');const i=$('cpq');i&&i.focus();return}
  if(k=='ach'){close();hjAchOpen();return}
  if(k=='coach'){close();CO.id=key;CO.on=true;ls.set('ot-coach',key);ls.set('ot-coach-on','1');try{if(window.__SERVER&&typeof api=='function')api('/api/ui',{method:'PUT',body:JSON.stringify({coach:key,coachOn:'1'})}).catch(()=>{})}catch(e){stErr(e)}try{tvCoSel()}catch(e){stErr(e)}hjToast((de?'Dein Trainer: ':'Your coach: ')+D.n);return}
  if(k=='play'){close();try{closePicker()}catch(e){stErr(e)}spGuard(()=>{goTab('spielen');SP.c=D.id;ls.set('ot-char',D.id);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})});return}
  if(k=='prep'){close();try{closePicker()}catch(e){stErr(e)}goTab('ueben');openPrep(D.id);window.scrollTo({top:0,behavior:'smooth'});return}});
 const sv=$('cpqs');if(sv)sv.onclick=()=>{HJ.s.q=String($('cpq').value||'').trim().slice(0,80);hjSave();cpOpen('held')}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cp]');if(!t||t.closest('#cpw,.fxsc,#hjtoast'))return;e.preventDefault();e.stopPropagation();cpOpen(t.dataset.cp)},true);
{const st=document.createElement('style');st.textContent=`[data-cp]{cursor:pointer}
.cprav{flex:0 0 32px;width:32px;height:32px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--line);font-weight:var(--fw-x);font-size:var(--fs-s);margin-right:var(--sp-2);background-size:cover;background-position:center}.cprav img{width:100%;height:100%;object-fit:cover}.cprav.hjav[data-av]{font-size:0}
#cpw .ced{max-width:440px}.cphero{position:relative;text-align:center;padding:calc(var(--sp-1) * 4.5) var(--sp-3) calc(var(--sp-1) * 3.5);margin:0 0 calc(var(--sp-1) * 2.5);border-radius:var(--r-l);background:color-mix(in srgb,var(--art-amber52) 14%,var(--card))}.cphero.cp-nc,.cphero.cp-imp{background:color-mix(in srgb,var(--art-sky55) 14%,var(--card))}.cphero.cp-coach{background:color-mix(in srgb,var(--art-indigo63) 16%,var(--card))}.cphero.cp-me{background:color-mix(in srgb,var(--art-pine40) 14%,var(--card))}
.cpbadge{position:absolute;top:10px;right:10px;font-size:var(--fs-xs);padding:calc(var(--sp-1) * 0.75) calc(var(--sp-1) * 2.25);border-radius:var(--r-s);background:var(--card);color:var(--mute)}
.cphero .cpav{width:92px;height:92px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-3xl);border:3px solid var(--art-amber52);background-color:var(--card);background-size:cover;background-position:center;overflow:hidden;flex:none}.cpav img{width:100%;height:100%;object-fit:cover}.cphero .cpav[data-av]{font-size:0}.cphero .cpav.hjav{font-size:var(--fs-3xl);color:var(--art-white)}
.cpname{display:block;font-size:var(--fs-xl);margin-top:var(--sp-2)}.cphero>small{display:block;color:var(--mute);font-size:var(--fs-s)}.cpq{display:block;margin-top:var(--sp-2);font-style:italic;font-size:var(--fs-s)}.cpq0{display:block;margin-top:var(--sp-2);color:var(--mute);font-size:var(--fs-xs)}.cplock{display:block;margin-top:calc(var(--sp-1) * 1.5);color:var(--mute);font-size:var(--fs-xs)}
.cpdesc{margin:0 0 calc(var(--sp-1) * 2.5);line-height:1.5;font-size:var(--fs-s)}.cpelo{display:flex;align-items:flex-end;gap:calc(var(--sp-1) * 3.5);margin:var(--sp-1) 0 calc(var(--sp-1) * 5)}.cpelo>div:first-child{flex:none}.cpelo b{font-size:var(--fs-2xl);line-height:1}.cpelo span{font-size:var(--fs-xs);color:var(--mute)}.cpelo small{display:block;font-size:var(--fs-xs);color:var(--mute);margin-top:calc(var(--sp-1) * 0.75)}.cpch{height:60px;margin-bottom:0}
.cpstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--sp-2);margin-bottom:calc(var(--sp-1) * 2.5)}.cpst{background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:var(--r-m);padding:var(--sp-2) calc(var(--sp-1) * 2.5);display:flex;flex-direction:column;gap:calc(var(--sp-1) * 0.75)}.cpst span{font-size:var(--fs-xs);color:var(--mute)}.cpst b{font-size:var(--fs-l)}.cpst small{font-size:var(--fs-xs);color:var(--mute)}
.cpwdl{display:flex;height:6px;border-radius:var(--r-xs);overflow:hidden}.cpwdl>i{display:block;height:100%}
.cpblk{margin:calc(var(--sp-1) * 2.5) 0}.cph{font-size:var(--fs-xs);color:var(--mute);margin-bottom:calc(var(--sp-1) * 1.5)}.cptags{display:flex;flex-wrap:wrap;gap:calc(var(--sp-1) * 1.5)}.cptag{font-size:var(--fs-xs);padding:var(--sp-1) calc(var(--sp-1) * 2.5);border-radius:var(--r-m);background:color-mix(in srgb,var(--art-sky55) 16%,transparent)}.cptag.ok{background:color-mix(in srgb,var(--art-pine40) 18%,transparent)}.cptag.bad{background:color-mix(in srgb,var(--art-red60b) 18%,transparent)}.cptag.hot{background:color-mix(in srgb,var(--art-amber55bbb) 20%,transparent)}
.cpach{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}.cpach span{text-align:center;background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:var(--r-m);padding:var(--sp-2) var(--sp-1)}.cpach i{display:block;font-style:normal;font-size:var(--fs-xl)}.cpach small{font-size:var(--fs-xs);line-height:1.2;display:block}
.cpedit{display:flex;gap:calc(var(--sp-1) * 1.5);margin:calc(var(--sp-1) * 2.5) 0}.cpedit input{flex:1;min-width:0}.cpacts{display:flex;gap:var(--sp-2);margin-top:calc(var(--sp-1) * 3.5)}.cpacts .btn{flex:1}`;document.head.appendChild(st)}

/* ================= Stufen: schrittweise Heranführung neuer Spieler =================
   Nichts Gespieltes wird gesperrt – nur Zusatzbereiche erscheinen nach und nach, jeweils mit einer kurzen Szene.
   Stufe steigt durch Partien oder Reise-Fortschritt; nach 5 Partien ohne Fortschritt gibt es die nächste Stufe trotzdem. */
const STG=[null,
 {m:'gustav',k:'dorf1',g:1,go:()=>{if(view=='spiel'&&game&&!thinking&&game.history().length>=4){$('playan').click();return}ls.set('ot-usub','game');goTab('ueben')},
  t:['Lass uns ansehen, was eben passiert ist. Unter „Trainieren“ analysierst du jetzt Partien und suchst den besseren Zug. Deine gespeicherten Partien findest du im Profil unter „Meine Partien“.','Let’s look at what just happened. Under “Train” you can now analyse games and hunt for the better move. Your saved games are in your profile under “My games”.'],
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
 {m:'fridolin',k:'gew2',go:()=>{try{goPartien()}catch(e){stErr(e)}},
  t:['Ihre eigenen Partien verraten am meisten. Importieren Sie sie – Ihr Schatten wartet schon.','Your own games reveal the most. Import them – your shadow is already waiting.'],
  f:[['👤','Dein Schatten als Gegner','Your shadow as an opponent']],
  l:['Kommt mit Kapitel 5 – Fridolin zeigt es dir.','Unlocks with chapter 5 – Fridolin will show you.']},
 {m:'vera',k:'hoe2',go:()=>{ls.set('ot-usub','gegner');goTab('ueben')},
  t:['Gute Vorbereitung ist der halbe Weg. Bereite dich auf echte Spieler vor – und schick Freunden Rätsel.','Good preparation is half the way. Prepare for real players – and send puzzles to friends.'],
  f:[['🎯','Gegner-Vorbereitung und Spieler nachbauen','Opponent preparation and rebuilding players'],['✉️','Freunde und Rätsel verschicken','Friends and sending puzzles'],['🧩','Tagesrätsel','Daily puzzle']],
  l:['Kommt mit Kapitel 6 – Vera zeigt es dir.','Unlocks with chapter 6 – Vera will show you.']}];
/* Welche Bedienelemente zu welcher Stufe gehören */
const STG_EL={'#free-game':1,'#free-taktik':2,'#free-own':2,'#free-endspiel':4,'#free-gegner':6,'.tsub [data-u="game"]':1,'.tsub [data-l="taktik"]':2,'#tvc-cloud':3,'#tvm-goal':2,
 '#swtr':3,'#tdcoach':3,'#tdcoachname':3,'#tvc-ach':3,'#tvc-crest':3,'#tvc-learning':3,'#tvc-nar':2,'.tsub [data-l="endspiel"]':4,'#tvm-mis':4,'.tsub [data-u="gegner"]':6,'#sotabs [data-t="friends"]':6,'#tvm-day':6,'#tvm-in':6};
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
 <ul class="stglist">${st.f.map(f=>`<li><span>${icx(f[0])}</span> ${esc(stT([f[1],f[2]]))}</li>`).join('')}</ul>
 <div class="cobtns"><button class="btn pri" id="stggo">${esc(stT(['Zeig’s mir','Show me']))}</button><button class="btn" id="stglater">${esc(stT(['Später','Later']))}</button></div>
 ${i==1?`<p class="hint stgallp"><button class="btn sm" id="stgall">${esc(stT(['Ich kenne Schach schon – alles freischalten','I already know chess – unlock everything']))}</button></p>`:''}`;
 const m=hjModal('stgw',icon('sparkle')+' '+esc(stT(['Neu für dich','New for you'])),body);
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
{const st=document.createElement('style');st.textContent=`.stgl{opacity:.42;filter:saturate(.3)}.stgl::after{content:'';display:inline-block;width:.8em;height:.8em;margin-left:var(--sp-1);vertical-align:-1px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\") center/contain no-repeat}.stgnew{animation:stgpulse 1.6s ease-in-out infinite;box-shadow:0 0 0 2px var(--art-amber54) inset;border-radius:var(--r-m)}.stgnew::after{content:' ✨';font-size:.8em}@keyframes stgpulse{0%,100%{background-color:color-mix(in srgb,var(--art-amber54) 10%,transparent)}50%{background-color:color-mix(in srgb,var(--art-amber54) 32%,transparent)}}@media (prefers-reduced-motion:reduce){.stgnew{animation:none;background-color:color-mix(in srgb,var(--art-amber54) 22%,transparent)}}.stglist{list-style:none;margin:calc(var(--sp-1) * 2.5) 0 var(--sp-3);padding:0;display:flex;flex-direction:column;gap:calc(var(--sp-1) * 1.5)}.stglist li{display:flex;gap:var(--sp-2);align-items:center;padding:var(--sp-2) calc(var(--sp-1) * 2.5);border-radius:var(--r-m);background:color-mix(in srgb,var(--mute) 10%,transparent)}.stglist li span{font-size:var(--fs-xl)}.stgallp{text-align:center;margin-top:calc(var(--sp-1) * 2.5)}`;document.head.appendChild(st)}
try{stgInit();stgCalc();stgApply();setTimeout(stgTick,2500)}catch(e){stErr(e)}

/* Fortschritt zurücksetzen (⚙️-Menü): Reise, Elo, Erfolge, Serien, Lernfortschritt – gespeicherte Partien bleiben */
function stgResetAsk(){const de=HJ_DE();
 const m=hjModal('rstw',icon('warn')+' '+esc(stT(['Fortschritt zurücksetzen','Reset progress'])),`<p>${esc(stT(['Reise, Elo, Erfolge, Serien und Lernfortschritt werden gelöscht – auf allen Geräten. Deine gespeicherten Partien bleiben. Das lässt sich nicht rückgängig machen.','Journey, Elo, achievements, streaks and learning progress will be deleted – on all devices. Your saved games stay. This cannot be undone.']))}</p>
 <div class="cobtns"><button class="btn" id="rstno">${esc(stT(['Abbrechen','Cancel']))}</button><button class="btn pri rstyes" id="rstyes">${esc(stT(['Zurücksetzen','Reset']))}</button></div>`);
 $('rstno').onclick=()=>{m.classList.add('hide');document.body.classList.remove('modal-on')};
 $('rstyes').onclick=async()=>{$('rstyes').disabled=true;clearTimeout(hjSaveT);
  const n=hjDef();n.pub=HJ.s.pub!==false;n.prof=HJ.s.prof===true;n.stgV=1;n.stg=0;n.stgG=0;n.stgQ=[];n.rst=Date.now();HJ.s=n;
  ls.set('ot-hero',JSON.stringify(n));ls.set('ot-stgall','0');ls.set('ot-journey-view','map');ls.set('ot-journey-motion','1');HJ.diary=false;ls.set('ot-lm','{}');ls.set('ot-endg','{}');ls.set('ot-today','null');ls.set('ot-training-events','null');
  if(window.__SERVER&&typeof api=='function'){try{await Promise.all([api('/api/hero',{method:'PUT',body:JSON.stringify(n)}),api('/api/state',{method:'PUT',body:JSON.stringify({k:'lm',v:{}})}),api('/api/state',{method:'PUT',body:JSON.stringify({k:'endg',v:{}})})])}catch(e){stErr(e)}}
  location.reload()}}
{const b=$('zreset');if(b)b.addEventListener('click',()=>{try{$('zmenu').classList.add('hide')}catch(e){}stgResetAsk()})}
{const st=document.createElement('style');st.textContent=`#zreset{color:var(--art-red44)}.rstyes{background:var(--art-red44)!important;border-color:var(--art-red44)!important}`;document.head.appendChild(st)}
/* ================= Heute: persönlicher Einstieg =================
   Begrüßung, der eigene Trainer mit einer Empfehlung und ein kleiner Tagesplan (höchstens drei Übungen).
   Der Plan wird einmal am Tag festgelegt (ls ot-today) und hakt sich selbst ab, sobald die Zähler steigen. */
const TD_IC={
 play:'<path d="M8 5v14l11-7z"/>',
 rep:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
 tac:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 end:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 game:'<circle cx="12" cy="6" r="2.5"/><path d="M9 21h6l-1-8h-4zM7 21h10"/>',
 ok:'<path d="m5 12 5 5 9-10"/>',go:'<path d="m9 6 6 6-6 6"/>'};
const tdIc=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TD_IC[k]}</svg>`;
const TD_HI={gustav:['Schön, dass du da bist.','Good to have you here.'],erna:['Da bist du ja, Kind.','There you are, child.'],
 theo:['Gut, dass du da bist. Der Plan für heute:','Good that you’re here. Today’s plan:'],fridolin:['Sie sind da. Gut. Der Plan:','You’re here. Good. The plan:'],irina:['Training. Jetzt.','Training. Now.']};
const TD_DONE={gustav:['Alles geschafft für heute – das sah prima aus!','All done for today – that looked great!'],erna:['Alles erledigt, mein Schatz. Nimm dir einen Keks.','All done, my dear. Have a biscuit.'],
 theo:['Alles erledigt. Sauber gearbeitet.','All done. Clean work.'],fridolin:['Erledigt. Akzeptabel.','Done. Acceptable.'],irina:['Erledigt. Morgen mehr.','Done. More tomorrow.']};
function tdName(){const n=String(hjName()||'').trim().split(/\s+/)[0];return n||HJT('hero')}
function tdGreet(){const h=new Date().getHours();return h<5?stT(['Gute Nacht','Good night']):h<11?stT(['Guten Morgen','Good morning']):h<18?stT(['Guten Tag','Good afternoon']):stT(['Guten Abend','Good evening'])}
function tdCnt(){const c=(HJ.s&&HJ.s.cnt)||{};return{line:c.line||0,tac:(c.tac||0)+(c.own||0),end:c.end||0,games:(HJ.s&&HJ.s.eloN)||0}}
/* Schwächste Fähigkeit aus dem Leistungsprofil (nur mit genug Daten) */
function tdWeak(){try{if(!TV.data)return null;const sk=TV.sk||tvSkills();let w=null;TVK.forEach(k=>{const s=sk[k];if(s&&s.v!=null&&s.n>=3&&(!w||s.v<w.v))w={k,v:s.v,l:s.l}});return w&&w.v<6.5?w:null}catch(e){return null}}
/* Daily tasks are concrete snapshots. Rendering never changes their target. */
function tdEvents(){try{return JSON.parse(ls.get('ot-training-events','null'))||{seq:0,items:[]}}catch(e){return{seq:0,items:[]}}}
function tdEvent(kind,payload){
 if(typeof trainingRecord==='function'&&(kind==='tac'||kind==='end'||(kind==='opening'&&payload.passed)))trainingRecord()
 if(typeof trainingResult==='function')queueMicrotask(trainingResult)
 const E=tdEvents();E.seq++;E.items.push(Object.assign({seq:E.seq,kind,t:Date.now()},payload));E.items=E.items.slice(-300);ls.set('ot-training-events',JSON.stringify(E));try{const P=JSON.parse(ls.get('ot-today','null'));if(P&&P.v===2)tdPlan()}catch(e){stErr(e)}}
// Der Tagesplan folgt der Hauptgeschichte. Die freie Trainerwahl bleibt davon unabhängig.
function tdRole(co){try{if(!co||co.id===coach().id)return'';const a=hjActive(),k=a?HCH.findIndex(c=>c.id==a.ch)+1:0;return k?stT(['Mentor in Kapitel {k}','Mentor in chapter {k}']).replace('{k}',k):stT(['Mentor auf der Reise','Mentor on the journey'])}catch(e){stErr(e);return''}}
function tdMentor(){
 const step=hjActive()
 return step?.m?hjMentor(step.m):coach()
}
function tdCands(){
 const out=[],st=stgCur(),add=o=>{if(!out.some(x=>x.id===o.id))out.push(o)},co=tdMentor().id;
 let R=null;try{R=spLoad()}catch(e){}
 if(R){const c=allOpp().find(x=>x.id===R.c);add({id:'resume',ic:'play',action:'resume',bot:R.c,t:olT('Partie fortsetzen','Resume your game'),s:c?c.n:'',min:5,f:olT('Deine angefangene Partie wartet auf dich.','Your unfinished game is waiting for you.')})}
 const log=HJ.s.study
 // Lernprobe: erste Runde ganz am Anfang, danach nur an Tagen mit fälligen Motiven (1.68.0).
 if(st===0&&!log?.intro||log?.intro&&log.intro<hjToday()&&studyDue().length)
  add({id:'study',ic:'tac',action:'study',set:log?.intro?'due':'intro',min:3})
 const o=olSpec(undefined,co,true);if(o)add({id:'opening',ic:'rep',action:'opening',lesson:o,t:olTitle(o),s:olDetail(o),min:o.stage==='see'?3:5,f:(o.stage==='see'?olT('Heute lernen wir einen kleinen Abschnitt kennen.','Today we discover one short section.'):o.stage==='guide'?olT('Wir üben gemeinsam. Hinweise sind ausdrücklich erlaubt.','We practise together. Hints are welcome.'):olT('Zeig mir den bekannten Abschnitt. Bei Bedarf üben wir ihn gemeinsam weiter.','Show me the familiar section. We can keep practising together if needed.'))})
 if(st>=2){
  const rating=tvPuzzleRating()
  const practice=ST_LEARNING.tacticFocus(tdEvents().items,Date.now(),TV.data?.games,rating,HJ.s.rst||0)
  const theme=practice?.theme||tvDefaultTheme(rating)
  const target=(ST_LEARNING.profiles[co]||ST_LEARNING.profiles.erna).puzzles;
  add({id:'tac',ic:'tac',action:'tac',theme,target,practice,personal:true,t:olT('Taktik trainieren','Train tactics'),s:olT('{n} Aufgaben: {t}','{n} puzzles: {t}').replace('{n}',target).replace('{t}',tvTheme(theme)),min:Math.max(3,target),f:olT('Heute üben wir gezielt: {t}.','Today we focus on: {t}.').replace('{t}',tvTheme(theme))})}
 if(st>=4){const Rg=egRes(),e=ENDG.find(x=>x.id===hjActive()?.task?.eg)||ENDG.find(x=>Rg[x.id]?.help)||ENDG.find(x=>!Rg[x.id])||ENDG[0];if(e)add({id:'end',ic:'end',action:'end',eg:e.id,t:olT('Endspiel üben','Practise an endgame'),s:e.t,min:5,f:olT('Wir üben heute genau diese Endstellung.','Today we practise this specific endgame.')})}
 // The journey is supplementary to the daily learning lesson, never a competing mandatory opening curriculum.
 const a=hjActive();if(a&&!(R&&HJ.s.duel))add({id:'reise',ic:'map',action:'reise',step:a.k,t:olT('Reise: {t}','Journey: {t}').replace('{t}',HL(a,'t')),s:olT('Ein Schritt in deiner Geschichte','One step in your story'),min:5,f:olT('Deine Geschichte wartet auf dich.','Your story is waiting for you.')});
 if(!R&&!['duel','play'].includes(a?.task?.type))add({id:'game',ic:'game',action:'game',t:olT('Eine Partie spielen','Play a game'),s:olT('Gelerntes anwenden','Apply what you learned'),min:10,f:olT('Wende das Gelernte in einer Partie an.','Apply what you learned in a game.')});
 try{(typeof hjSideOpen==='function'?hjSideOpen():[]).filter(c=>c.nar&&!narHave(c)).slice(0,1).forEach(c=>add({id:'nar',ic:'cal',action:'nar',nar:c.id,t:HL(c,'t'),s:olT('Gustavs Narrenkalender','Gustav’s Fool’s Calendar'),min:5}))}catch(e){stErr(e)}
 if(!R&&a?.task?.eg&&out.findIndex(t=>t.id==='end')>2){
  out.splice(2,0,...out.splice(out.findIndex(t=>t.id==='end'),1))
 }
 if(!R&&['duel','play'].includes(a?.task?.type)&&out.findIndex(t=>t.id==='reise')>2){
  const i=out.findIndex(t=>t.id==='reise')
  out.splice(2,0,...out.splice(i,1))
 }
 return out;
}
function tdGo(t){
 if(t.action==='study')return studyStart(t.set)
 if(t.action==='opening'){olStart(t.lesson);return}
 if(t.action==='tac'){HJ.train=null;hjBackHide();TC.own=null;TC.inject=null;TC.mt=null;TC.state='idle';TC.p=null;tvGo('tac:'+t.theme);return}
 if(t.action==='end'){HJ.train=null;hjBackHide();const i=ENDG.findIndex(e=>e.id===t.eg);if(i>=0){EG.i=i;ls.set('ot-egi',String(i))}tvGo('end');return}
 if(t.action==='reise'){const a=hjStep(t.step);if(a)HJ.open=a.ch;goTab('held');return}
 if(t.action==='nar'){HJ.open=t.nar;goTab('held');return}
 goTab('spielen');if(t.action==='resume')spResume();
}
function tdText(t){
 const x=Object.assign({},t);
 if(t.action==='study')return Object.assign(x,{t:T('learn.title'),s:T('learn.unrated'),f:T('learn.ask')})
 if(t.action==='opening'){x.t=olTitle(t.lesson);x.s=olDetail(t.lesson);x.f=t.lesson.stage==='see'?olT('Heute lernen wir einen kleinen Abschnitt kennen.','Today we discover one short section.'):t.lesson.stage==='guide'?olT('Wir üben gemeinsam. Hinweise sind ausdrücklich erlaubt.','We practise together. Hints are welcome.'):olT('Zeig mir den bekannten Abschnitt. Bei Bedarf üben wir ihn gemeinsam weiter.','Show me the familiar section. We can keep practising together if needed.')}
 if(t.action==='tac'){x.t=olT('Taktik trainieren','Train tactics');x.s=olT('{n} Aufgaben: {t}','{n} puzzles: {t}').replace('{n}',t.target).replace('{t}',tvTheme(t.theme));x.f=olT('Heute üben wir gezielt: {t}.','Today we focus on: {t}.').replace('{t}',tvTheme(t.theme))}
 if(t.action==='tac'&&t.practice?.theme===t.theme)
  x.f=t.practice.motif?T('focus.game.'+t.practice.motif,{n:t.practice.hits,m:t.practice.total,theme:tvTheme(t.theme)}):T('focus.practice',{theme:tvTheme(t.theme),n:t.practice.clean,m:t.practice.total})
 if(t.action==='tac'&&t.solved)x.s+=' · '+olT('Gelöst: {n} von {m}','Solved: {n} of {m}').replace('{n}',Math.min(t.solved,t.target)).replace('{m}',t.target);
 if(t.action==='end'){x.t=olT('Endspiel üben','Practise an endgame');const e=ENDG.find(e=>e.id===t.eg);x.s=e?trRaw(e.t):'';x.f=olT('Wir üben heute genau diese Endstellung.','Today we practise this specific endgame.')}
 if(t.action==='game'){x.t=olT('Eine Partie spielen','Play a game');x.s=olT('Gelerntes anwenden','Apply what you learned');x.f=olT('Wende das Gelernte in einer Partie an.','Apply what you learned in a game.')}
 if(t.action==='resume'){x.t=olT('Partie fortsetzen','Resume your game');x.f=olT('Deine angefangene Partie wartet auf dich.','Your unfinished game is waiting for you.')}
 if(t.action==='reise'){const a=hjStep(t.step);if(a)x.t=olT('Reise: {t}','Journey: {t}').replace('{t}',HL(a,'t'));x.s=olT('Ein Schritt in deiner Geschichte','One step in your story');x.f=olT('Deine Geschichte wartet auf dich.','Your story is waiting for you.')}
 if(t.action==='nar'){const n=HNAR.find(n=>n.id===t.nar);if(n)x.t=HL(n,'t');x.s=olT('Gustavs Narrenkalender','Gustav’s Fool’s Calendar')}
 return x;
}
function tdPlan(){
 const d=hjToday(),co=tdMentor().id,E=tdEvents();let P=null;try{P=JSON.parse(ls.get('ot-today','null'))}catch(e){}
 if(!P||P.v!==2||P.d!==d||P.coach!==co||!Array.isArray(P.tasks)){
  const old=P?.v===2&&P.d===d&&Array.isArray(P.tasks)?P:null;
  const kept=(old?.tasks||[]).filter(t=>t.done||t.solved>0);
  const tasks=kept.concat(tdCands().filter(t=>!kept.some(k=>k.id===t.id))).slice(0,3);
  P={v:2,d,coach:co,tasks,base:old?.base||tdCnt(),seq:old?.seq??E.seq,started:old?.started||Date.now()};
 }
 const now=tdCnt(),events=E.items.filter(e=>e.seq>P.seq);
 for(const t of P.tasks){if(t.done)continue;switch(t.action){
  case'study':t.done=events.some(e=>e.kind==='study'&&e.set===t.set);break;
  case'opening':t.done=ST_LEARNING.completed(t.lesson,E.items,P.seq,lmGet()[t.lesson.name],P.started);break;
  case'tac':{
   const solved=new Set(events.filter(e=>e.kind==='tac'&&!e.own&&e.themes.includes(t.theme)).map(e=>e.puzzle||e.seq));
   t.solved=Math.max(t.solved||0,solved.size);t.done=t.solved>=t.target;break;
  }
  case'end':t.done=events.some(e=>e.kind==='end'&&e.id===t.eg);break;
  case'game':case'resume':t.done=now.games>P.base.games;break;
  case'reise':t.done=!!HJ.s.done[t.step];break;
  case'nar':t.done=!!(HJ.s.nar&&HJ.s.nar[t.nar]);break;
 }}
 ls.set('ot-today',JSON.stringify(P));
 // Zusatzziele bei Trainingsereignissen mitwerten, aber getrennt vom Plan speichern.
 let extras=[]
 try{if(typeof epTasks==="function")extras=epTasks()}catch(e){stErr(e)}
 return{P,extras,tasks:P.tasks.map(t=>Object.assign(tdText(t),{go:()=>tdGo(t)}))};
}

function tdMood(tasks,weak){if(tasks.length&&tasks.every(t=>t.done))return'begeistert';if(hjStreak()>=2)return'stolz';if(weak)return'besorgt';return'nachdenklich'}
// Nur tatsächlich ausgewertete Partien zitieren. Der Tagesplan bleibt unverändert.
function tdWelcome(id,weak,first){
 if(id==='erna'&&first?.action==='opening')return stT(['Der Apfelkuchen ist noch im Ofen, Kind. Setz dich zu mir ans Brett!','The apple pie is still in the oven, dear. Come sit at the board!'])
 if(first?.personal||first?.practice)return stT(TD_HI[id]||TD_HI.gustav)
 if(id==='theo'&&TV.data&&(!first||first.action==='tac'&&first.theme==='hangingPiece'&&!first.solved)){
  const w=(TV.sk||tvSkills()).W
  if(w?.motG&&w.mot.hang>0)return T('tv.mot.hang',{n:w.mot.hang})+' '+stT(['Was steht nach deinem Zug ungedeckt?','What will be undefended after your move?'])
  if(!first&&w?.g&&weak&&({open:w.o,mid:w.m,end:w.e,tac:w.motG,safe:w.motG})[weak.k])
   return stT(['In deinen Partien sehe ich Übungsbedarf im Bereich „{t}“.','Your games suggest we work on {t}.']).replace('{t}',weak.l)
 }
 return stT(TD_HI[id]||TD_HI.gustav)
}
// Belegter Grund für die erste offene Aufgabe. Nur gespeicherte Daten, sonst leer (neutral).
// „Gestern“ nur, wenn der gespeicherte lokale Tag genau gestern ist.
function tdWhen(day){
 if(!day)return null
 if(day===hjToday())return{k:'today'}
 if(day===hjToday(1))return{k:'yday'}
 const [y,m,d]=day.split('-').map(Number);let txt=day
 try{txt=new Date(y,m-1,d).toLocaleDateString(LANG==='zh'?'zh-CN':LANG||'de',{day:'numeric',month:'long'})}catch(e){}
 return{k:'date',d:txt}
}
function tdReason(item){
 try{
  if(item.action==='study'&&item.set==='later'){const w=tdWhen(HJ.s.study?.intro);if(w)return T('reason.study.'+w.k,{d:w.d||''})}
  if(item.action==='opening'&&item.lesson){
   const o=item.lesson,e=lmGet()[o.name],segs=Object.entries(e?.learning||{}).filter(([k])=>k.startsWith(o.side+':')).map(([,v])=>v.last||0)
   const last=Math.max(0,...segs),w=last?tdWhen(hjDayOf(last)):null
   if(w)return T('reason.open.'+w.k,{line:trRaw(o.name),d:w.d||''})
  }
  if(item.action==='end'&&item.eg){
   const r=egRes()[item.eg]
   if(r?.help)return T('reason.end.help')
   if(!r)return T('reason.end.new')
  }
  if(item.action==='resume'){
   const R=spRaw(),c=R&&allOpp().find(x=>x.id===R.c),w=R?.ts?tdWhen(hjDayOf(R.ts)):null
   if(c&&w)return T('reason.resume.'+w.k,{n:c.n,d:w.d||''})
  }
 }catch(e){stErr(e)}
 return ''
}
function hjDayOf(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// Die Momentaufnahme des Tagesplans ist maßgeblich, auch nach einem Sprachwechsel.
function tdFocus(item){
 if(!item)return ''
 const why=tdReason(item);if(why)return why
 if(item.action==='opening'&&item.lesson){
  const o=item.lesson
  if(o.count>1&&['see','guide','recall'].includes(o.stage))
   return T('focus.'+o.stage,{line:trRaw(o.name),n:o.count,side:trRaw(o.side==='b'?'Schwarz':'Weiß')})
 }
 if(item.action==='tac'&&item.solved>0&&item.solved<item.target)
  return T('focus.tactic',{theme:tvTheme(item.theme),done:item.solved,total:item.target})
 if(item.action==='end'&&item.s)return item.t+' · '+item.s
 return item.f||''
}
// Der Plan ergänzt das Lernziel um eine Frage zur nächsten offenen Übung.
function tdCue(id,item){
 if(!item||item.done)return ''
 if(item.action==='opening'&&item.lesson&&['gustav','erna','theo','fridolin','irina'].includes(id))
  return[T('guide.'+id),tdReason(item)].filter(Boolean).join(' ')
 if(item.practice)return tdFocus(item)
 if(id==='theo'&&item.action==='tac'&&item.theme==='hangingPiece'&&!item.solved)return T('guide.hanging')
 return tdFocus(item)
}
function tdRows(items,offset=0,current=null){
 return items.map((t,i)=>`<li><button type="button" class="tdrow${t.done?' done':''}" data-i="${offset+i}"${t===current?' aria-current="step" id="trainingNext"':''}><span class="tdic">${tdIc(t.done?'ok':t.ic)}</span><span class="tdtx">${t===current?'<span class="trNextLabel">'+esc(T('train.next'))+'</span>':''}<b>${esc(t.t)}</b>${t.s?`<small>${esc(t.s)}</small>`:''}</span>${t.done||!t.min?'':`<span class="tdmin">${esc(t.target>0&&t.solved>0&&t.solved<t.target?stT(['Noch {m} Min.','{m} min left']).replace('{m}',Math.ceil(tdTaskLeft(t)-1e-9)):stT(['{m} Min.','{m} min']).replace('{m}',t.min))}</span>`}${tdIc('go')}</button></li>`).join('')
}
/* Restdauer der offenen Aufgaben: angefangene Taktik anteilig, unbekannte Dauer → keine Schätzung. */
function tdTaskLeft(t){if(!t||t.done)return 0;if(!(t.min>0))return null;if(t.target>0&&typeof t.solved=='number')return t.min*Math.max(0,1-Math.max(0,Math.min(t.solved,t.target))/t.target);return t.min}
function tdMinsLeft(open){if(!open||!open.length)return null;let s=0;
 for(const t of open){const x=tdTaskLeft(t);if(x==null)return null;s+=x}
 return Math.ceil(s-1e-9)||null}
/* Planübersicht öffnen und den Start fokussieren – kein automatischer Übungsstart. Auch vom Profil aus genutzt. */
function tdGoPlan(){
 goTab('train')
 if(view!=='training')return
 const el=$('today'),start=$('trainingStart')||el.querySelector('.trHead h2')
 start?.focus({preventScroll:true})
 if(fxLevel()==='voll')el.querySelector('.trPlan')?.classList.add('trArrival')
}
function tdRender(){
 const el=$('today');if(!el||!HJ.s||!['heute','training'].includes(view))return;
 JourneyAtlas.unmount();
 const{tasks,extras}=tdPlan(),co=tdMentor(),weak=tdWeak(),mood=tdMood(tasks,weak),open=tasks.filter(t=>!t.done),first=open[0],all=tasks.length&&!open.length;
 const focus=tdFocus(first)
 const say=all?stT(TD_DONE[co.id]||TD_DONE.gustav):[tdWelcome(co.id,weak,first),focus].filter(Boolean).join(' ')
 const mins=tdMinsLeft(open);
 let date='';try{date=new Date().toLocaleDateString(LANG=='zh'?'zh-CN':LANG,{weekday:'long',day:'numeric',month:'long'})}catch(e){}
 const scene=({gustav:'dorf2',erna:'dorf3',theo:'gew1',fridolin:'hoe1',irina:'turm1'})[co.id]||'dorf3';
 const av=`data-ui="background-image" style="--ui-background-image:url(${HJ_IMG}p-${co.id}-${mood}.jpg),url(${HJ_IMG}p-${co.id}.jpg)"`;
 if(view==='training'){
  trainingRender(el,{tasks,extras,co,first,mins,say:tdCue(co.id,first)||say,date,scene,av})
  return
 }
 const a=hjActive(),chI=a?HCH.findIndex(c=>c.id==a.ch)+1:HCH.length;

 el.innerHTML=`
<section class="tdhero" style="--td-scene:url('${esc(HJ_IMG+scene)}.jpg')">
 <header class="tdhead"><p class="tddate">${esc(date)}</p><h2 class="tdhi">${esc(tdGreet())}, <em>${esc(tdName())}!</em></h2></header>
 <section class="tdco" aria-label="${esc(co.n)}">
 <button type="button" class="tdav" id="tdcoach" ${av} aria-label="${esc(co.n)}"></button>
 <div class="tdsay"><button type="button" id="tdcoachname"><span>${esc(T('train.guide',{name:co.n}))}${tdRole(co)?' · '+esc(tdRole(co)):''}</span> ${tdIc('go')}</button><p>${esc(say)}</p></div>
 </section>
 <div class="tdgorow"><button type="button" class="btn pri tdgo" id="tdgo"><span>${esc(first?T('train.preview'):T('tab.train'))}</span> ${tdIc('go')}</button>${first&&mins?`<span class="tddur" id="tddur">${esc(T('today.duration',{m:mins}))}</span>`:''}</div>
</section>
<div class="tdcolumns">
<button type="button" class="tdreise" id="tdreise" data-ui="background-image" style="--ui-background-image:linear-gradient(180deg,var(--art-clear) 25%,var(--art-sky8a230)),url('${esc(HJ_IMG)}atlas-s.jpg')">
<small>${esc(stT(['Deine Reise','Your journey']))}${a?' · '+esc(HJT('chapter'))+' '+chI:''}</small>
<b>${esc(a?HL(HCH[chI-1],'t'):HJT('fin'))}</b><span>${esc(ls.get('ot-journey-view')==='classic'?T('home.chapters'):trRaw('Zur Karte'))} ${tdIc('go')}</span></button>
</div>
`;
 stgApply()
 $('tdcoach').onclick=$('tdcoachname').onclick=openCoaches;
 $('tdgo').onclick=tdGoPlan
 const r=$('tdreise');if(r)r.onclick=()=>{HJ.open=null;HJ.diary=false;goTab('held')};
}
async function tdOpen(){
 const el=$('today');if(el&&!el.childElementCount)el.textContent=olT('Dein Lernfortschritt wird geladen …','Loading your learning progress …');
 try{const ins=(async()=>{try{if(!TV.data&&window.__SERVER&&typeof api=='function'){TV.data=await api('/api/insights');TV.sk=null}}catch(e){stErr(e)}})();
  await Promise.all([hjSync(),stPull(),ins]);try{if(TV.data)TV.sk=tvSkills()}catch(e){stErr(e)}}catch(e){stErr(e)}
 if(TV.data&&!TV.data.err)try{tvRecordCrests(tvLearningGoals())}catch(e){stErr(e)}
 if(view==='heute'||(view==='training'&&!$('trainingFree')))tdRender()}
/* Reisekarte. Fortschritt und Freischaltung kommen aus der Heldenreise.
 * Weltkoordinaten sind unabhängig von der Fenstergröße. Regionen können
 * links und oberhalb der ersten Illustration beginnen. */
;const JourneyAtlas=(()=>{
const regions=[{x:0,y:0,w:1536,h:1024,image:HJ_IMG+'atlas.jpg'}]
const points={
 dorf:[449,599],bruecke:[623,477,'C503 672 468 458 623 477'],
 festung:[840,604,'C755 454 696 651 840 604'],gewitter:[1047,495,'C950 659 888 472 1047 495'],
 hoehle:[1126,369,'C1212 583 1050 431 1126 369'],weg:[914,388,'C1049 304 995 458 914 388'],
 turm:[754,260,'C778 386 892 232 754 260'],heim:[508,316,'C638 201 652 369 508 316'],
 win1:[614,691,'C722 579 477 585 614 691'],win2:[421,851,'C729 818 496 713 421 851']
}
const paths={check:'M4 12l5 5L20 6',flag:'M5 22V4c6-5 9 4 16-1v11c-7 5-10-4-16 1',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15'}
const tr=k=>esc(trRaw(k))
const icon=(k,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const face=(id,m,sz)=>`<img class="face" alt="" width="${sz}" height="${sz}" src="${esc(HJ_IMG)}p-${id}.jpg">`
const button=(txt,act,cl='')=>`<button type="button" class="${cl}" data-a="${act}">${txt}</button>`
const routes={main:{symbol:'flag'},frost:{symbol:'snow'}}
let home=false,root,stations=[],visited=new Set(),here,pick,zoom=1,expanded=false,selectedRoute='main'
const $=q=>root.querySelector(q)
const available=s=>s.open
const statusOf=s=>HJT(visited.has(s.id)?'done':s.open?'open':'locked')
function model(){
 const list=[]
 function add(c,steps,id,from,open){
  if(!points[id])return
  const [x,y,path]=points[id],route=c.side?'frost':'main'
  const step=steps.find(s=>!HJ.s.done[s.k])||steps[steps.length-1]
  const done=steps.every(s=>HJ.s.done[s.k])
  const time=done?Math.max(...steps.map(s=>Number(HJ.s.done[s.k])||0)):0
  list.push({c,step,id,from,route,x,y,path,open,done,time,label:esc(HL(c.side?step:c,'t'))})
 }
 HCH.forEach((c,i)=>add(c,c.steps,c.id,HCH[i-1]?.id,hjChOpen(c)))
 const season=hjSideOpen().find(c=>c.id==='winter')
 if(season){
  const [one,two]=season.steps
  const bridge=list.find(n=>n.id==='bruecke')
  const seen=!!HJ.s.done[one.k]||!!HJ.s.done[two.k]
  add(season,[one],one.k,'bruecke',seen||!!bridge?.done)
  add(season,[two],two.k,one.k,!!HJ.s.done[one.k])
 }
 stations=list
 visited=new Set(list.filter(n=>n.done).sort((a,b)=>a.time-b.time).map(n=>n.id))
 const active=list.find(n=>!n.done&&n.open&&n.route===selectedRoute)||list.find(n=>n.open&&!n.done)
 here=active?.id||[...visited].at(-1)||'dorf'
 selectedRoute=at(here).route
 pick=here
}
Object.assign(paths,{
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 snow:'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.3L6 6M18 18l-2-3.7 4-.3M4 14l4 .3L6 18M18 6l-2 3.7 4 .3',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M12 11v2'
})
const at=id=>stations.find(s=>s.id===id)
const nextStops=id=>stations.filter(s=>s.from===id)
const worldLeft=Math.min(...regions.map(r=>r.x)),worldTop=Math.min(...regions.map(r=>r.y))
const worldWidth=Math.max(...regions.map(r=>r.x+r.w))-worldLeft
const worldHeight=Math.max(...regions.map(r=>r.y+r.h))-worldTop
// Reihenfolge wie auf der Tastatur: links, oben, unten, rechts.
const panVectors={left:[-1,0,'links'],up:[0,-1,'oben'],down:[0,1,'unten'],right:[1,0,'rechts']}
Object.assign(paths,{pan:'M4 12h16M13 5l7 7-7 7',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',reduce:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6'})
function visibleWindow(){
 // Eine Wiederholung öffnet die alte Etappe, ohne den eigentlichen Fortschritt zurückzusetzen.
 const recent=[...visited].reverse().filter(id=>id!==here)
 const showing=new Set([here,...recent.slice(0,2)])
 const queue=nextStops(here).filter(s=>!visited.has(s.id))
 // Die einzige Abzweigung bleibt nach dem Überqueren der Brücke sichtbar.
 const branch=stations.find(s=>s.route!==selectedRoute&&s.open&&!s.done)
 if(branch&&at(here).from===branch.from&&!queue.includes(branch))queue.unshift(branch)
 const future=new Set()
 while(queue.length&&future.size<2){
  const n=queue.shift()
  if(future.has(n.id)||showing.has(n.id))continue
  future.add(n.id)
  queue.push(...nextStops(n.id).filter(k=>!visited.has(k.id)))
 }
 for(const id of future)showing.add(id)
 return {showing,recent}
}
// Verblassen über die zuletzt abgeschlossenen Etappen und die Teilschritte
// des aktuellen Kapitels. Entfernte Ziele erhalten überhaupt kein Element.
function distance(age){
 if(age<0)return 0
 const c=at(here).c
 const partial=at(here).step
 const n=partial.task.type==='count'&&!HJ.s.done[partial.k]?hjProg(partial)/partial.task.n:0
 const progress=(c.steps.filter(step=>HJ.s.done[step.k]).length+n)/c.steps.length
 return Math.min(1,(age+.25+progress)/2)
}
function edge(s,age){
 const a=at(s.from),d='M'+a.x+' '+a.y+' '+s.path
 return `<g class="${s.route} ${s.done&&!s.c.steps.some(step=>HJ.s.skip?.[step.k])?'travelled':''} ${available(s)?'clear':''}" opacity="${1-.94*distance(age)}"><path class="rim" d="${d}"/><path class="line" d="${d}"/></g>`
}
function marker(s,age){
 const won=visited.has(s.id),open=available(s),chosen=pick===s.id,active=here===s.id
 const symbol=active?face('held','',41):won?icon('check',24):!open?icon('lock',19):icon(routes[s.route].symbol,21)
 const a=s.label+' · '+statusOf(s)
 const ageClass=age===0?'yesterday':age===1?'fading':''
 return `<button type="button" class="stop ${s.route} ${chosen?'focus':''} ${active?'hero':''} ${ageClass} ${won?'won':open?'available':'locked'}" data-ui="left top" style="--ui-left:${100*(s.x-worldLeft)/worldWidth}%;--ui-top:${100*(s.y-worldTop)/worldHeight}%;--distance:${distance(age)}" data-a="visit-${s.id}" aria-label="${a}" aria-pressed="${chosen}" title="${a}"><span>${symbol}</span><b>${s.label}</b></button>`
}
function markup(){
 const s=at(pick),{showing,recent}=visibleWindow()
 const visible=stations.filter(st=>showing.has(st.id))
 const backgrounds=regions.map(r=>`<img draggable="false" class="world" alt="" data-ui="left top width height" style="--ui-left:${100*(r.x-worldLeft)/worldWidth}%;--ui-top:${100*(r.y-worldTop)/worldHeight}%;--ui-width:${r.w/worldWidth*100}%;--ui-height:${r.h/worldHeight*100}%" src="${esc(home?HJ_IMG+'atlas-s.jpg':r.image)}">`).join('')
 const arrows=Object.entries(panVectors).map(([dir,[x,y,label]])=>`<button aria-label="${tr('Nach '+label)}" title="${tr('Nach '+label)}" class="pan ${dir}" data-a="pan-${dir}">${icon('pan',22)}</button>`).join('')
 const controls=[['minus','Verkleinern'],['plus','Vergrößern'],['locate','Zum Standort'],[expanded?'reduce':'expand',expanded?'Karte verkleinern':'Karte ausklappen']]
 const map=`<div class="atlas ${expanded?'wide':''}">
 <div class="landscape"><div class="mapScroll" tabindex="0" role="region" aria-label="${tr('Deine Reise')}"><div class="canvas">
 ${backgrounds}${hjLandscape(HJ.s,[worldLeft,worldTop,worldWidth,worldHeight].join(" "))}
 <svg class="paths" viewBox="${worldLeft} ${worldTop} ${worldWidth} ${worldHeight}" aria-hidden="true">${visible.filter(n=>showing.has(n.from)).map(n=>edge(n,recent.indexOf(n.from))).join('')}</svg>
 ${visible.map(n=>marker(n,recent.indexOf(n.id))).join('')}</div></div>
 <div class="mapTools"><div class="directions" role="group" aria-label="${tr('Karte verschieben')}">${arrows}</div>
 <div class="overview" aria-hidden="true" data-ui="aspect-ratio" style="--ui-aspect-ratio:${worldWidth}/${worldHeight}">${backgrounds}<div></div></div>
 <div class="zoom" role="group" aria-label="${tr('Kartenansicht')}">${controls.map(([i,label])=>`<button title="${tr(label)}" aria-label="${tr(label)}" data-a="${i}">${icon(i,20)}</button>`).join('')}</div></div>
 </div>
`
 if(home)return map+`</div><div class="homeStep" aria-live="polite">
  <div><small>${s.label} · ${esc(statusOf(s))}</small><strong>${esc(HL(s.step,'t'))}</strong></div>
  ${s.open?button(icon('book',17)+tr(s.done?'Geschichte lesen':'Kapitel öffnen'),'enter','atlasGo'):button(icon('locate',17)+tr('Zum Standort'),'locate','atlasGo')}</div>`
 // Nebenabenteuer stehen in der gemeinsamen Liste unter der Karte (nbList), nicht zusätzlich in der Karte.
 return map+`<aside class="detail" aria-live="polite">${details(s)}</aside></div>
 <div class="key"><span><i></i>${tr('Heldenreise')}</span>${stations.some(st=>st.route==='frost')?'<span><i></i>'+tr('Winterpfad')+'</span>':''}<span>${icon('lock',16)}${esc(HJT('locked'))}</span></div>`
}
function details(s){
 const {step,c,route}=s
 const actor=hjMentor(step.m)
 const no=c.side?esc(HL(c,'act')):esc(HJT('chapter'))+' '+(HCH.indexOf(c)+1)
 const caption=s.done?esc(HJT('done')):s.open?hjNm(esc(HL(step.task,'say')||HL(step,'t'))):esc(HJT('locked'))
 const link=s.open?button(icon('book',18)+(s.done?tr('Geschichte lesen'):esc(T('journey.resume'))),'enter','atlasGo'):button(icon('locate',18)+tr('Zum Standort'),'locate','atlasGo')
 const other=stations.find(n=>n.open&&!n.done&&n.route!==route)
 const fork=s.open&&other?button(icon(routes[other.route].symbol,17)+other.label,'visit-'+other.id,'alternate'):''
 if(!s.open)return `<div class="detailText"><div class="atlasTag">${icon('lock')} ${no}</div><h2>${s.label}</h2><p>${caption}</p>${link}</div>`
 return `<div class="cover"><img class="scene" alt="" src="${esc(HJ_IMG+step.k)}.jpg"><div class="actor">${face(actor.id,'',38)}${esc(actor.n)}</div></div>
 <div class="detailText ${route}" style="--portrait:url('${esc(HJ_IMG)}p-${actor.id}.jpg')">
 <div class="atlasTag">${icon(routes[route].symbol,17)}${no} · ${esc(hjTaskLabel(c))}</div><h2>${s.label}</h2><p>${caption}</p>${link}${fork}</div>`
}
let observer,drag,suppressClick=false
const clamp=(num,lo,hi)=>Math.min(hi,Math.max(lo,num))
function updateArrows(){
 const area=$('.mapScroll')
 if(!area||!area.clientWidth)return
 const mx=area.scrollWidth-area.clientWidth,my=area.scrollHeight-area.clientHeight
 const values={left:area.scrollLeft,right:mx-area.scrollLeft,up:area.scrollTop,down:my-area.scrollTop}
 for(const [key,n] of Object.entries(values))$('.pan.'+key).disabled=n<2
 const frame=$('.overview div')
 Object.assign(frame.style,{left:`${100*area.scrollLeft/area.scrollWidth}%`,top:`${100*area.scrollTop/area.scrollHeight}%`,width:`${100*area.clientWidth/area.scrollWidth}%`,height:`${100*area.clientHeight/area.scrollHeight}%`})
}
function sizeMap(reset=false,center){
 const area=$('.mapScroll'),canvas=$('.canvas')
 if(!area||!area.clientWidth)return
 const w=area.clientWidth,h=area.clientHeight
 const min=Math.max(w/worldWidth,h/worldHeight)
 const near=[...visibleWindow().showing].map(at)
 const span=axis=>Math.max(...near.map(n=>n[axis]))-Math.min(...near.map(n=>n[axis]))
 // Platz für Markierungen und die Schilder unter den Stationen lassen.
 const top=w<500?44:54,bottom=w<500?88:98
 const fitY=(h-top-bottom)/Math.max(1,span('y'))
 const normal=Math.max(min,.62,Math.min(Math.max(w/735,h/570),fitY))
 const max=Math.max(2.2,normal*1.55)
 const scale=clamp(normal*zoom,min,max)
 zoom=scale/normal
 const target=at(pick)
 function frame(axis,room,margin,end=margin){
  const coords=near.map(n=>n[axis])
  const low=Math.min(...coords),high=Math.max(...coords)
  const first=high-(room/2-end)/scale,last=low+(room/2-margin)/scale
  if(first<=last)return clamp(target[axis],first,last)
  return target[axis]
 }
 const x=center?center.x:reset?(frame('x',w,w<500?54:104)-worldLeft)/worldWidth:(area.scrollLeft+w/2)/canvas.offsetWidth
 const y=center?center.y:reset?(frame('y',h,top,bottom)-worldTop)/worldHeight:(area.scrollTop+h/2)/canvas.offsetHeight
 canvas.style.width=Math.ceil(worldWidth*scale)+'px'
 canvas.style.height=Math.ceil(worldHeight*scale)+'px'
 area.classList.toggle('small',scale<.62)
 area.scrollLeft=x*canvas.offsetWidth-w/2
 area.scrollTop=y*canvas.offsetHeight-h/2
 $('.zoom [data-a="plus"]').disabled=scale>max-.001
 $('.zoom [data-a="minus"]').disabled=scale<min+.001
 updateArrows()
}
function centerMap(center){
 if(observer)observer.disconnect()
 const area=$('.mapScroll')
 if(!area||!area.clientWidth)return
 sizeMap(true,center)
 const expected=area
 let w=area.clientWidth,h=area.clientHeight
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(()=>{
  if(!expected.isConnected||!root||$('.mapScroll')!==expected)return
  if(w===area.clientWidth&&h===area.clientHeight)return
  w=area.clientWidth;h=area.clientHeight
  sizeMap(true)
 })
 observer.observe(area)}
 area.addEventListener('scroll',updateArrows,{passive:true})
 area.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,l:area.scrollLeft,t:area.scrollTop}
  suppressClick=false
 })
 area.addEventListener('pointermove',e=>{
  if(!drag||!e.buttons)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!suppressClick&&Math.hypot(dx,dy)<5)return
  suppressClick=true
  area.classList.add('dragging')
  area.setPointerCapture(e.pointerId)
  area.scrollLeft=drag.l-dx
  area.scrollTop=drag.t-dy
 })
 const end=()=>{drag=null;area.classList.remove('dragging')}
 area.addEventListener('pointerup',end)
 area.addEventListener('pointercancel',end)
 area.addEventListener('click',e=>{if(suppressClick&&e.detail){e.stopPropagation();suppressClick=false}},true)
}
function pan(dir,keyboard=false){
 const area=$('.mapScroll'),v=panVectors[dir]
 const offset=keyboard?.17:.48
 area.scrollBy({left:area.clientWidth*v[0]*offset,top:area.clientHeight*v[1]*offset,behavior:keyboard||!hjMapMotion()||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
// Nur die zuletzt sichtbaren Werte merken. Ein Neuzeichnen durch Zoom
// oder Auswahl darf verblasste Stationen nicht wieder aufleuchten lassen.
let lastDistances=new Map()
function paint(center){
 root.innerHTML=markup()
 const next=new Map()
 for(const stop of root.querySelectorAll('.stop')){
  const id=stop.dataset.a,d=Number(stop.style.getPropertyValue('--distance'))
  const from=lastDistances.get(id)??d
  next.set(id,d)
  if(hjMapMotion()&&d>from&&stop.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   stop.animate([{opacity:1-.97*from,filter:'blur('+3.2*from+'px)'},{}],{duration:2800,easing:'ease-in-out'})
  }
 }
 lastDistances=next
 centerMap(center)
}
function expandMap(wide){
 const area=$('.mapScroll')
 const center=area.clientWidth&&area.clientHeight?{
  x:(area.scrollLeft+area.clientWidth/2)/area.scrollWidth,
  y:(area.scrollTop+area.clientHeight/2)/area.scrollHeight
 }:null
 expanded=wide
 paint(center)
 $('.zoom [data-a="'+(wide?'reduce':'expand')+'"]').focus({preventScroll:true})
 $('.landscape').scrollIntoView({block:'nearest'})
}
function mount(onHome=false){
 home=onHome
 expanded=false;zoom=1
 root=document.getElementById('hjAtlas')
 if(!root)return
 root.classList.toggle('still',!hjMapMotion())
 model()
 paint()
 root.onclick=e=>{
  const b=e.target.closest('button[data-a]')
  if(!b)return
  const a=b.dataset.a
  if(a.startsWith('pan-'))return pan(a.slice(4))
  if(a==='plus'||a==='minus'){zoom*=a==='plus'?1.32:1/1.32;sizeMap();return}
  if(a==='expand'||a==='reduce')return expandMap(a==='expand')
  if(a==='locate'){zoom=1;pick=here;paint();$('.stop.hero')?.focus({preventScroll:true});return}
  if(a==='enter'||(home&&a==='visit-'+here&&pick===here)){
   const n=at(pick)
   if(!n?.open)return
   HJ.open=n.c.id
   HJ.read=n.done?n.step.k:null
   if(home){
    if(!HJ.s.pro&&!Object.keys(HJ.s.done).length)HJ.open=null
    goTab('held')
   }else hjRender()
   window.scrollTo({top:0})
   return
  }
  if(!a.startsWith('visit-'))return
  const n=at(a.slice(6))
  if(!n)return
  pick=n.id
  if(n.open&&!n.done){here=pick;selectedRoute=n.route}
  paint()
  if(home)return
  $('.stop.focus')?.focus({preventScroll:true})
  const detail=$('.detail')
  if(detail.getBoundingClientRect().top>window.innerHeight-135)detail.scrollIntoView({block:'center'})
 }
}
document.addEventListener('keydown',e=>{
 if(!root?.isConnected||(home?view!=='heute':view!=='held'||HJ.open)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.body.classList.contains('modal-on')||document.getElementById('hjpro')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
 if(e.key==='Escape'&&expanded&&root.contains(e.target)){e.preventDefault();expandMap(false);return}
 if(!root.contains(e.target)||!e.key.startsWith('Arrow'))return
 const dir=e.key.slice(5).toLowerCase()
 if(panVectors[dir]){e.preventDefault();e.stopPropagation();pan(dir,true)}
},true)
function unmount(){
 if(observer)observer.disconnect()
 if(root){root.onclick=null;root.remove()}
 root=null
 drag=null
 suppressClick=false
}
return {mount,unmount}
})();
/* Landschaft, keine interaktiven Ziele. Die fünf Fernmotive haben keine
 * Verbindung zum Wegnetz. Veränderungen werden aus dem Spielstand abgeleitet. */
function hjLandscape(state,box){
 const reached=k=>!!state.done[k]&&!state.skip?.[k]
 // Nur visuelle Belohnungen. Die Kapitel bleiben an die Geschichte gebunden.
 const flag=hjKnownOpenings().length>0
 const bridge=reached('bru2')||state.cnt?.tac>0
 const castle=reached('fes2')||egRes().kpk?.help===false
 const banner=(x,y)=>`<g transform="translate(${x} ${y})" class="jrBanner">
  <path d="M0 0v-52" stroke="var(--art-amber23)" stroke-width="4"/><circle cy="-53" r="3" fill="var(--art-amber78)"/>
  <path class="jrCloth" d="M1-50Q15-56 29-49T55-50L45-39 55-28Q42-21 26-28T1-27Z" fill="var(--art-red41b)" stroke="var(--art-amber78)" stroke-width="2"/></g>`
 const gate=(x,y,open)=>`<g transform="translate(${x} ${y})" class="villageGate ${open?'passable':''}" stroke="var(--art-amber21)" stroke-width="1.7">
  <ellipse rx="25" ry="5" fill="var(--art-amber22b)" opacity=".34" stroke="none"/>
  <path fill="var(--art-amber69bb)" d="M-21 0v-24h42V0H10v-10a10 10 0 0 0-20 0V0Z"/>
  <path fill="var(--art-red41bb)" d="M-26-24l8-10h36l8 10Z"/>
  <path fill="var(--art-amber33b)" d="${open?'M-10-17l-5 5V3l5-3ZM10-17l5 5V3l-5-3Z':'M-10 0v-10a10 10 0 0 1 20 0V0ZM0 0v-20M-9-6H9'}"/>
  <path fill="var(--art-amber73)" d="M-17-15h3v6h-3ZM14-15h3v6h-3Z"/></g>`
 const windows=(n,dx)=>Array.from({length:n},(_,i)=>`<path transform="translate(${i*dx} 0)" d="M0 0v-6a2 2 0 0 1 4 0v6Z" fill="var(--art-amber81)"/>`).join('')
 return `<svg class="scenery" aria-hidden="true" viewBox="${box}" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <radialGradient id="lanternLight"><stop stop-color="var(--art-gold83)"/><stop offset=".4" stop-color="var(--art-amber62)" stop-opacity=".8"/><stop offset="1" stop-color="var(--art-amber54b)" stop-opacity="0"/></radialGradient>
  <linearGradient id="rainBank" x2="0" y2="1"><stop stop-color="var(--art-grey88)"/><stop offset="1" stop-color="var(--art-sky37)"/></linearGradient>
 </defs>
 <g fill="var(--art-amber25b)" stroke="var(--art-amber17)" stroke-width="2" opacity=".92">
  <g transform="translate(45 382) rotate(-8)">
   <path d="M-30-6l56 4 6-7-11 20h-37Z"/><path d="M-1 0v-61M-22-41h41"/>
   <path d="M-19-40Q-11-25-24-11Q-2-16 17-11Q10-24 19-40Z" fill="var(--art-grey23b)"/>
   <path d="M-1-60l17 6-17 4Z" fill="var(--art-red45)"/><circle cy="-27" r="4" fill="var(--art-amber83)"/>
   <path d="M-5-20l10-4m-10 0 10 4" stroke="var(--art-amber83)"/><path d="M-28 12q14 4 47 2" stroke="var(--art-teal90)"/>
  </g>
  <g transform="translate(118 910)">
   <path d="M-57 7Q-40-8-29-6L-7-23 13-9 24-13 57 7 28 20-29 17Z" fill="var(--art-sky58)" stroke="var(--art-sky38)"/>
   <path fill="var(--art-teal95)" stroke="var(--art-teal84)" d="M-55 6L-30-7-7-25 13-10 24-15 54 6 18 2-3 10-28 1Z"/>
   <path fill="var(--art-teal30)" d="M-25 0l9-28L-7 0ZM-10-4L1-40 12-4ZM10 3l8-25 9 25Z"/>
   <path fill="none" stroke="var(--art-sky96)" stroke-width="4" d="M-22-12l6-9 5 8M-5-19L1-32 8-16M14-10l4-6 5 9"/>
  </g>
  <g transform="translate(1400 211)" fill="var(--art-amber49b)">
   <path d="M-45 0v-35h90V0Z"/><path fill="var(--art-sky33)" d="M-53-35l53-29 53 29Z"/>
   <path d="M-39-5v-26h31v26Zm47 0v-26h31v26Z" fill="var(--art-amber22bb)"/>
   <path stroke="var(--art-amber69bbb)" stroke-width="3" d="M-39-17h31m16 0h31M-27-30v11m8 3v9m37-22v10m9 3v9"/>
   <path fill="var(--art-amber83b)" d="M0-51l-12-2v9l12 3 12-3v-9Z"/>
  </g>
  <g transform="translate(1190 82)" fill="var(--art-amber67)" stroke="var(--art-grey28)">
   <path d="M-54 0v-24h14v8h14v-20h16v13h19v-25h13v30h17v-9h12V0Z"/>
   <path fill="var(--art-amber36)" d="M-58-24l11-16 11 16Zm28-12 12-20 12 20ZM5-48l10-21 11 21Zm30 21 10-14 10 14Z"/>
   <g transform="translate(-47 -3)" stroke="none">${windows(9,11)}</g>
  </g>
  <g transform="translate(677 99) rotate(-8)">
   <g class="airship">
    <path d="M-43-4l-19-12 4 17-4 14 19-12Z" fill="var(--art-red44b)"/>
    <ellipse rx="48" ry="21" fill="var(--art-amber77)"/>
    <path d="M-46 0Q-9-27 46 0Q-9 23-46 0" fill="var(--art-red46)" stroke="var(--art-amber39b)"/>
    <path d="M-23 19l11 12h24l10-12M-11 30l-3-10m23 10 5-10" fill="none"/>
    <path d="M-15 29h30l-5 8h-20Z"/>
   </g>
  </g>
 </g>
 ${reached('dorf3')?`<g class="kitchen" transform="translate(399 545)"><circle r="49" fill="url(#lanternLight)"/>${windows(2,8)}</g>`:''}
 ${flag?banner(483,531):''}
 ${gate(507,560,reached('dorf4'))}
 <g transform="translate(403 514)" fill="var(--art-amber93)"><g class="jrSmoke"><ellipse rx="6" ry="9"/><ellipse cx="5" cy="-12" rx="9" ry="10"/><ellipse cy="-23" rx="13" ry="9"/></g></g>
 <g transform="translate(895 329)" fill="var(--art-amber96)" opacity=".65"><path class="jrCloudBank" d="M-89 3q2-21 33-19 10-26 50-16 21-33 60 8 30-7 44 21Q20 9-89 3"/></g>
 ${HJ_SEASON()?`<g transform="translate(425 717)" fill="white"><g class="jrSnow">${Array.from({length:36},(_,i)=>`<circle cx="${i*71%224}" cy="${i*47%131}" r="${1+i%3*.65}"/>`).join('')}</g></g>`:''}
 <g class="crossing" transform="translate(624 461) rotate(-6)" fill="none" stroke-linecap="round">
  ${bridge?'<path d="M-75 0Q0 24 74 1" stroke="var(--art-amber70b)" stroke-width="7"/><path d="M-75 0Q0 24 74 1" stroke="var(--art-amber30b)" stroke-dasharray="1 6" stroke-width="6"/>':'<path d="M-72-9v21m16-17v21m-16-18 16 10" stroke="var(--art-amber27bbb)" stroke-width="6"/><path d="M-72-3l16 10" stroke="var(--art-amber74b)" stroke-width="2"/>'}
 </g>
 ${gate(781,566,castle)}
 ${reached('fes2')?banner(807,542):''}
 ${reached('gew2')?'<circle cx="1020" cy="405" r="60" fill="url(#lanternLight)"/>':`<g class="storm" transform="translate(1046 431)">
  <path d="M-85 0Q-98-28-63-31Q-52-54-32-43Q-2-92 32-48Q62-57 69-30Q110-23 88 1Q25 20-85 0" fill="url(#rainBank)" opacity=".86"/>
  <path d="M-32-6l-12 23h10l-8 22 24-29h-10L-15-6" fill="var(--art-amber84)"/>
 </g>`}
 ${reached('turm2')&&state.res?.turm2==='win'?`<g class="summit" transform="translate(751 176)">
  <path d="M0 9v-59" stroke="var(--art-red17)" stroke-width="4"/>
  <path class="jrCloth" d="M1-50Q15-56 29-49T62-50L49-36 60-25Q42-18 26-25T1-24Z" fill="var(--art-red41b)" stroke="var(--art-amber78)" stroke-width="2"/>
  <path d="M10-44l6 7 6-7 5 9 6-6-4 11-17-3Z" fill="var(--art-amber81b)"/>
  <path d="M-17 2L0-4 17 2V18Q17 31 0 39Q-17 31-17 18Z" fill="var(--art-red27b)" stroke="var(--art-amber81b)" stroke-width="3"/>
  <text y="23" text-anchor="middle" fill="var(--art-amber81b)" font-size="21">${esc(hjName().trim().slice(0,1).toUpperCase())}</text></g>`:''}
 </svg>`
}
/* ================= Minispiele: Bauernkloppe, King of the Hill, Würfelschach =================
   Kleine Schachvarianten als Stationen der Reise auf dem Hauptbrett.
   Gespielt wird auf dem normalen Spielbrett (Modus 'mini'): Eine Figur der Geschichte ist der Gegner,
   dein aktueller Trainer erklärt Regeln und gibt Tipps. Fortschritt: HJ.s.mg[id] = {w,st,best,seen}.
   Minispiele sind Nebenabenteuer (43b-nebenabenteuer.js): Beim ersten Start erzählen place/story/task die Geschichte,
   danach geht es direkt ans Brett; tip steht dort immer. */
const MG_PV={p:100,n:300,b:310,r:500,q:900,k:0};
const MG_CENTER=['d4','e4','d5','e5'];
const MG_DICE=['p','n','b','r','q','k'];
/* Stationen: Kapitel, Gegner aus der Geschichte, Grenze für den schnellen Sieg */
const MG={
 bauern:{ico:'pawn',ch:'dorf',opp:'lotte',fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1',fast:12,
  t:['Bauernkloppe','Pawn war'],
  line:['Diesmal komme ich mit meinen Bauern durch!','This time my pawns are getting through!'],
  place:['Bauernhain','Bauernhain'],
  story:[['Im Schwarzen Springer klappert es unter dem Tisch. Lotte fischt den letzten Springer aus dem Brotkorb. „Da bleibst du jetzt.“ Auf dem Brett stehen nur noch die Bauern.','Something rattles under the table at the Black Knight. Lotte fishes the last knight out of the bread basket. “You’re staying in there now.” Only the pawns are left on the board.'],
   ['„Na, {n}? Wer ist zuerst drüben?“ Lotte tippt auf die letzte Reihe. „Ich zähle schon mal meine Schritte.“','“Well, {n}? Who gets across first?” Lotte taps the last rank. “I’m already counting my steps.”']],
  task:['Sei vor Lotte am Ziel. Bring einen Bauern auf die letzte Reihe.','Get there before Lotte. Bring a pawn to the last rank.'],
  tip:['Zähle die Schritte bis zum Ziel. Welcher Bauer hat freie Bahn?','Count the steps to the goal. Which pawn has a clear path?'],
  r:['Nur Bauern! Wer zuerst einen Bauern auf die letzte Reihe bringt, gewinnt. Wer keinen Zug mehr hat oder alle Bauern verliert, verliert.','Pawns only! The first to get a pawn to the last rank wins. Whoever has no move left or loses all pawns loses.'],
  tips:[['Bauern schlagen schräg nach vorn. Ein Bauer, den kein gegnerischer Bauer mehr aufhalten kann, heißt Freibauer.','Pawns capture diagonally forward. A pawn no enemy pawn can stop any more is called a passed pawn.'],
   ['Zähle die Züge bis zur letzten Reihe: Wer im Rennen weniger braucht, gewinnt.','Count the moves to the last rank: whoever needs fewer wins the race.'],
   ['Ein Durchbruch hilft oft: Opfere einen Bauern, damit ein anderer frei wird.','A breakthrough often helps: give up one pawn so another one gets free.'],
   ['Halte deine Bauern zusammen – nebeneinander decken sie sich gegenseitig.','Keep your pawns together – side by side they protect each other.']],
  learn:['Bauern führen, Durchbrüche, Umwandlung','Pawn play, breakthroughs, promotion']},
 wuerfel:{ico:'sparkle',ch:'bruecke',opp:'ben',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:30,
  t:['Würfelschach','Dice chess'],
  line:['Würfel her! Ein Ritter nimmt jeden Wurf mit Würde.','Hand me the die! A knight takes every roll with dignity.'],
  place:['Gambit-Brücke','Gambit Bridge'],
  story:[['Ein Holzwürfel hüpft über die Planken. Ben fängt ihn mit dem Helm auf. „Gerettet! Ein Ritter lässt doch keinen Würfel in die Schlucht fallen.“','A wooden die bounces across the planks. Ben catches it with his helmet. “Saved! A knight never lets a die fall into the gorge.”'],
   ['Er hebt den Helm. „Eine Drei! Mein Läufer ist dran. Und ausgerechnet dem steht ein Bauer im Weg.“','He lifts the helmet. “A three! My bishop’s turn. And of all things, a pawn is in its way.”']],
  task:['Zieh die gewürfelte Figur und setz Ben matt. Kann sie nicht ziehen, setzt du aus. Im Schach darfst du dich mit jedem legalen Zug retten.','Move the piece you rolled and checkmate Ben. If it can’t move, you skip your turn. In check you may escape with any legal move.'],
  tip:['Mach früh Platz für Läufer und Dame. Dann kannst du mehr Würfe nutzen.','Make room for bishops and queen early. Then you can use more of your rolls.'],
  r:['Vor jedem Zug wird gewürfelt: 1 Bauer, 2 Springer, 3 Läufer, 4 Turm, 5 Dame, 6 König. Du ziehst mit dieser Figur. Geht das nicht, setzt du aus. Im Schach darfst du jede Figur ziehen. Gewonnen wird durch Matt.','Roll before each move: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king. You move that piece. If you can’t, you skip your turn. In check you may move any piece. Checkmate wins.'],
  tips:[['Öffne früh Linien für Läufer und Dame – sonst verfallen viele Würfe.','Open lines for bishops and queen early – otherwise many rolls are wasted.'],
   ['Lass keine Figur ungedeckt stehen: Vielleicht würfelt der Gegner genau die Figur, die schlagen kann.','Don’t leave pieces unprotected: your opponent may roll exactly the piece that can capture.'],
   ['Schach geben lohnt sich doppelt: Der Gegner muss sich verteidigen, egal was er würfelt.','Giving check pays twice: your opponent has to defend, whatever they roll.']],
  learn:['Wie jede Figur zieht, Chancen nutzen','How each piece moves, seizing chances']},
 huegel:{ico:'crown',ch:'festung',opp:'mira',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:25,
  t:['King of the Hill','King of the Hill'],
  line:['Die Mitte gehört dem, der warten kann.','The centre belongs to whoever can wait.'],
  place:['Die geduldige Festung','The patient fortress'],
  story:[['Im Nebel siehst du vier helle Steine im Burghof. Mira wischt mit dem Ärmel den Tau von einem davon. „Hier hat die Sonne zuerst geschienen.“','In the fog you see four pale stones in the castle yard. Mira wipes the dew off one of them with her sleeve. “This is where the sun shone first.”'],
   ['Sie nimmt ihren König in die Hand. „Meiner mag die Wärme auch.“','She picks up her king. “Mine likes the warmth too.”']],
  task:['Bring deinen König sicher nach d4, e4, d5 oder e5. Auch Matt gewinnt.','Bring your king safely to d4, e4, d5 or e5. Checkmate wins too.'],
  tip:['Prüfe zuerst, welche Felder Mira angreift. Lass deine Figuren den Weg sichern.','First check which squares Mira attacks. Let your pieces secure the way.'],
  r:['Normales Schach – aber du gewinnst auch, wenn dein König sicher eines der vier Zentrumsfelder d4, e4, d5 oder e5 erreicht.','Normal chess – but you also win when your king safely reaches one of the four centre squares d4, e4, d5 or e5.'],
  tips:[['Besetze das Zentrum mit Bauern und Springern – dann kommt der gegnerische König nicht hin.','Occupy the centre with pawns and knights – then the enemy king can’t get there.'],
   ['Dein König braucht Begleitung: erst Figuren entwickeln, dann marschieren.','Your king needs an escort: develop your pieces first, then march.'],
   ['Behalte den gegnerischen König im Auge – er darf auch auf den Hügel.','Keep an eye on the enemy king – it may climb the hill too.']],
  learn:['Zentrum, Königsaktivität, Felder kontrollieren','The centre, king activity, controlling squares']},
 vorteil:{ico:'target',ch:'weg',opp:'vera',fen:'rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:40,
  t:['Vorteil verwerten','Convert the advantage'],
  line:['Ein kleiner Vorteil reicht. Man muss ihn nur behalten.','A small advantage is enough. You just have to keep it.'],
  place:['Der lange Weg','The long road'],
  story:[['Unter einer Pappel schüttelt Vera ein Blatt aus ihrer Tasche. Ein kleiner Holzspringer fällt mit ins Gras. „Da bist du ja. Du bist den ganzen Weg mitgefahren.“','Under a poplar Vera shakes a leaf out of her bag. A small wooden knight falls into the grass with it. “There you are. You’ve come along the whole way.”'],
   ['Sie stellt ihn auf deine Seite. „Jetzt würde ich gern sehen, was er auf eigenen Beinen kann.“','She puts it on your side. “Now I’d like to see what it can do on its own legs.”']],
  task:['Du hast einen Springer mehr. Setz Vera matt. Ein Remis reicht hier nicht.','You are a knight up. Checkmate Vera. A draw is not enough here.'],
  tip:['Tausche gleichwertige Figuren, wenn dein Vorteil dabei erhalten bleibt. Achte am Ende auf Patt.','Trade equal pieces as long as your advantage stays. Watch out for stalemate at the end.'],
  r:['Du hast einen Springer mehr. Gewinn die Partie – nur Matt zählt. Remis ist hier eine Niederlage.','You are a knight up. Win the game – only checkmate counts. A draw counts as a loss here.'],
  tips:[['Tausche Figuren, nicht Bauern: Je weniger Material auf dem Brett, desto mehr zählt deine Mehrfigur.','Trade pieces, not pawns: the less material on the board, the more your extra piece counts.'],
   ['Erst sichern, dann angreifen: Lass nichts hängen – mit einer Figur mehr musst du nichts riskieren.','Secure first, then attack: leave nothing hanging – with an extra piece you don’t need to take risks.'],
   ['Bring alle Figuren ins Spiel. Ein Vorteil, der auf der Grundreihe steht, gewinnt nichts.','Bring every piece into play. An advantage sitting on the back rank wins nothing.']],
  learn:['Mehr Material sicher zum Sieg führen','Turn extra material into a win']},
 ueberleben:{ico:'shield',ch:'hoehle',opp:'schatten',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/R1BQKBNR w KQkq - 0 1',fast:15,
  t:['Überleben','Survive'],
  line:['Dein Schatten sagt nichts. Er stellt nur die Figuren auf.','Your shadow says nothing. It just sets up the pieces.'],
  place:['Höhle am Fuß der Nebelberge','Cave at the foot of the Mist Mountains'],
  story:[['In der Höhle tropft Wasser in eine Schale. Neben dem Brett liegt ein Springer. Du greifst nach ihm. Dein Schatten greift auch danach. Nur auf seiner Seite steht der Springer schon.','In the cave, water drips into a bowl. A knight lies next to the board. You reach for it. Your shadow reaches for it too. Only on its side is the knight already standing.'],
   ['Du zählst die Tropfen. Beim fünfzehnten klingt die Schale plötzlich wie eine kleine Glocke.','You count the drops. At the fifteenth, the bowl suddenly rings like a little bell.']],
  task:['Dir fehlt ein Springer. Halte 15 eigene Züge durch, ohne mattgesetzt zu werden.','You are a knight down. Hold out for 15 moves of your own without being checkmated.'],
  tip:['Schau vor jedem Zug, wo dein Schatten als Nächstes Schach geben könnte.','Before each move, look where your shadow could give check next.'],
  r:['Dir fehlt ein Springer. Halte 15 eigene Züge durch, ohne mattgesetzt zu werden – dann hast du bestanden.','You are a knight down. Hold out for 15 moves of your own without being checkmated – then you pass.'],
  tips:[['Verteidigen heißt: König in Sicherheit, Figuren gedeckt, keine Löcher.','Defending means: king safe, pieces protected, no holes.'],
   ['Tausche, wo es geht – jede getauschte Figur nimmt dem Angriff Kraft.','Trade where you can – every traded piece takes power out of the attack.'],
   ['Frag dich bei jedem gegnerischen Zug: Was droht jetzt?','After every enemy move ask: what is the threat now?']],
  learn:['Verteidigen, Drohungen erkennen','Defending, spotting threats']}};
const MG_IDS=Object.keys(MG);
const mgT=a=>stT(a);
/* ---------- Regeln ---------- */
function mgMoves(id,g,die){
 let ms=g.moves({verbose:true}).filter(m=>!m.promotion||m.promotion=='q');
 if(id=='wuerfel'&&die&&!g.in_check())ms=ms.filter(m=>m.piece==die);
 return ms}
function mgKingSq(g,c){const b=g.board();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(p&&p.type=='k'&&p.color==c)return'abcdefgh'[f]+(8-r)}return null}
function mgCount(g,c){let n=0;g.board().forEach(r=>r.forEach(p=>{if(p&&p.color==c)n++}));return n}
/* Ergebnis nach dem letzten Zug: 'w' | 'b' | 'd' | null. last = der gerade gespielte Zug */
function mgResult(id,g,last,die){
 const me=g.turn(),op=me=='w'?'b':'w';
 if(id=='bauern'){
  if(last&&last.promotion)return last.color;
  if(!mgCount(g,me))return op;
  if(!mgMoves(id,g).length)return op;
  return null}
 if(id=='huegel'){
  if(last&&last.piece=='k'&&MG_CENTER.includes(last.to))return last.color;
  if(g.in_checkmate())return op;
  if(g.in_draw()||g.in_stalemate()||g.in_threefold_repetition())return'd';
  return null}
 if(g.in_checkmate())return op;
 if(g.in_draw()||g.in_stalemate()||g.in_threefold_repetition())return id=='vorteil'?'b':id=='ueberleben'?'w':'d';
 return null}
/* Aussetzen (Würfelschach): Zugrecht wechselt, en passant verfällt */
function mgPass(g){const f=g.fen().split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';g.load(f.join(' '))}
/* ---------- Gegner: kleine Suche mit Bewertung je Spiel ---------- */
function mgEval(id,g,c){
 const b=g.board();let s=0;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const sg=p.color==c?1:-1;let v=MG_PV[p.type];
  if(id=='bauern'&&p.type=='p'){const adv=p.color=='w'?6-r:r-1;v+=adv*adv*12;
   let free=true;const dir=p.color=='w'?-1:1;for(let rr=r+dir;rr>=0&&rr<8;rr+=dir)for(const ff of[f-1,f,f+1])if(ff>=0&&ff<8){const q=b[rr][ff];if(q&&q.type=='p'&&q.color!=p.color)free=false}
   if(free)v+=40+adv*25}
  if(id=='huegel'&&p.type=='k'){const d=Math.max(Math.abs(3.5-f),Math.abs(3.5-r))-.5;v-=d*(25+ (32-mgCount(g,'w')-mgCount(g,'b'))*3)}
  s+=sg*v}
 return s}
/* Zug des Gegners. lvl 1–3 aus der Stärke der Figur (Elo). Im Würfelschach nur mit der gewürfelten Figur. */
function mgBotMove(id,g,lvl,die){
 const c=g.turn(),ms=mgMoves(id,g,die);if(!ms.length)return null;
 const depth=id=='wuerfel'?1:(lvl>=2?2:1);
 const sc=ms.map(m=>{g.move(m);const r=mgResult(id,g,m,die);let v;
  if(r)v=r=='d'?0:(r==c?1e6:-1e6);
  else{v=mgEval(id,g,c);
   if(depth>1){let worst=Infinity;const rs=mgMoves(id,g);for(const q of rs){g.move(q);const r2=mgResult(id,g,q);const e=r2?(r2=='d'?0:(r2==c?1e6:-1e6)):mgEval(id,g,c);g.undo();if(e<worst)worst=e;if(worst<=-1e6)break}if(rs.length)v=worst}
   else if(id=='wuerfel'||lvl<2){/* hängende Figur vermeiden: billigster Gegenschlag auf das Zielfeld */
    const caps=g.moves({verbose:true}).filter(q=>q.to==m.to);if(caps.length)v-=MG_PV[m.piece]*(lvl<2?.5:.9)}}
  g.undo();return{m,v}});
 sc.sort((a,b)=>b.v-a.v);
 const top=lvl<2?sc.filter(x=>x.v>=sc[0].v-60).slice(0,4):lvl<3?sc.filter(x=>x.v>=sc[0].v-25).slice(0,3):sc.filter(x=>x.v>=sc[0].v-5);
 return top[Math.floor(Math.random()*top.length)].m}
/* ---------- Fortschritt ---------- */
function mgState(id){HJ.s.mg=HJ.s.mg||{};return HJ.s.mg[id]=HJ.s.mg[id]||{w:0,st:0,best:0}}
function mgChIdx(id){return HCH.findIndex(c=>c.id==MG[id].ch)}
function mgOpen(id){
 try{if(ls.get('ot-stgall','')=='1')return true}catch(e){}
 const a=(()=>{try{return hjActive()}catch(e){return null}})();
 const cur=a?HCH.findIndex(c=>c.id==a.ch):HCH.length;
 return mgChIdx(id)<=cur}
function mgStars(id){return(HJ.s.mg&&HJ.s.mg[id]&&HJ.s.mg[id].st)||0}
/* Gegner: Figuren der Geschichte, die schon freigeschaltet sind. Stärke aus ihrer Elo. */
function mgOpps(){return CHARS.filter(c=>!c.hid&&!(typeof hjLocked=='function'&&hjLocked(c.id)))}
const mgLvl=c=>!c||c.elo<800?1:c.elo<1300?2:3;
function mgChar(){return CHARS.find(c=>c.id==MGS.opp)||CHARS[0]}
/* ---------- Spiel auf dem normalen Spielbrett (Modus 'mini') ---------- */
const MGS={rid:0};
EXTM.push('mini');
{const g0=extG;extG=function(){return mode=='mini'?MGS.g:g0()}}
{const t0=extTap;extTap=function(n){return mode=='mini'?mgTap(n):t0(n)}}
{const c0=extCard;extCard=function(){return mode=='mini'?mgCardMain():c0()}}
{const a=$('prepa').onclick,b=$('prepb').onclick;$('prepa').onclick=e=>mode=='mini'?mgBtnA():a(e);$('prepb').onclick=e=>mode=='mini'?mgQuit():b(e)}
const mgMyTurn=()=>mode=='mini'&&MGS.g&&!MGS.res&&!MGS.busy&&MGS.g.turn()=='w';
function mgDests(){const S=MGS,d=new Map();if(!mgMyTurn()||S.id=='wuerfel'&&!S.die)return d;
 mgMoves(S.id,S.g,S.die).forEach(m=>{if(!d.has(m.from))d.set(m.from,[]);d.get(m.from).push(m.to)});return d}
function mgMarks(){const m={};if(MGS.id=='huegel')MG_CENTER.forEach(k=>m[k]='mghill');return m}
const mgCo=(t,kind)=>{MGS.co=t;MGS.kind=kind||''};
const mgSay=(k,ev)=>{const c=mgChar();MGS.say=fillSay(pickOne(sayList(c,k)),c,ev||null);SP.lastSay=MGS.say};
function mgStart(id,oppId){
 const d=MG[id];if(!d)return;
 if(!mgOpen(id)){try{hjToast(stT(['Diese Station liegt weiter vorn auf deiner Reise.','This station lies further along your journey.']))}catch(e){}return}
 const ok=mgOpps().map(c=>c.id);let opp=oppId||ls.get('ot-mgopp-'+id,'')||d.opp;if(!ok.includes(opp))opp=ok.includes(d.opp)?d.opp:(ok[0]||CHARS[0].id);ls.set('ot-mgopp-'+id,opp);
 if(view!=='mini'){setView('mini');window.scrollTo(0,0)}
 extEnter('mini');flip=false;prevKey=null;
 Object.assign(MGS,{id,g:new Chess(d.fen),opp,die:null,res:null,mine:0,busy:false,tip:0,rid:MGS.rid+1});
 MGS.lvl=mgLvl(mgChar());mgSay('start');
 // Figurenzeile aus der Story-Bibel, nur beim Standardgegner der Geschichte.
 if(d.line&&opp===d.opp)MGS.say=mgT(d.line);
 mgCo(mgT(d.r)+' '+(id=='wuerfel'?stT(['Du bist Weiß – würfle für deinen ersten Zug.','You are White – roll for your first move.']):stT(['Du bist Weiß und beginnst.','You are White and move first.']))+(d.tip?' '+stT(['Tipp:','Tip:'])+' '+mgT(d.tip):''));
 mgOpponent();draw()}
function mgQuit(){
 if(mode!=='mini')return
 const id=MGS.id
 MGS.rid++
 setView('held')
 const tile=document.querySelector('#hview [data-mg="'+id+'"]')
 if(tile){tile.focus({preventScroll:true});tile.scrollIntoView?.({block:'center'});return}
 const head=document.querySelector('#hview #nbHead')||document.querySelector('#hview .jrTabs [aria-pressed="true"]')||document.querySelector('#hview #hjback')
 head?.focus({preventScroll:true})
}
function mgBtnA(){const S=MGS;if(S.id=='wuerfel'&&mgMyTurn()&&!S.die)mgRoll();else mgStart(S.id,S.opp)}
function mgTap(n){const S=MGS;if(!mgMyTurn())return;
 if(S.id=='wuerfel'&&!S.die){mgCo(stT(['Erst würfeln – unten auf „Würfeln“ tippen.','Roll first – tap “Roll” below.']));draw();return}
 const ms=mgMoves(S.id,S.g,S.die);
 if(sel){const m=ms.find(x=>x.from==sel&&x.to==n);if(m){sel=null;mgPlay(m);return}}
 sel=ms.some(x=>x.from==n)&&sel!=n?n:null;draw()}
function mgPlay(m){
 const S=MGS,mv=S.g.move({from:m.from,to:m.to,promotion:m.promotion?'q':undefined});if(!mv)return;
 if(mv.color=='w')S.mine++;S.die=null;sel=null;
 const r=mgResult(S.id,S.g,mv);if(r){mgEnd(r,mv);return}
 if(S.id=='ueberleben'&&mv.color=='w'&&S.mine>=15){mgEnd('w',mv);return}
 if(mv.color=='w'){mgTip(mv);S.busy=true;draw();const id=S.rid;setTimeout(()=>{if(mode=='mini'&&MGS.rid==id)mgBot()},REDUCED?150:550)}
 else{if(S.g.in_check())mgSay('check',{san:mv.san});mgTip(null);draw()}}
/* Tipp des Trainers nach einem Zug: erst die Lage, sonst einer der allgemeinen Tipps */
function mgTip(mv){
 const S=MGS,g=S.g,d=MG[S.id],c=mgChar();let t='';
 if(S.id=='bauern'){const b=g.board();let mine=null,his=null;
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const dir=p.color=='w'?-1:1;let free=true;
   for(let rr=r+dir;rr>=0&&rr<8;rr+=dir)for(const ff of[f-1,f,f+1])if(ff>=0&&ff<8){const q=b[rr][ff];if(q&&q.color!=p.color)free=false}
   const sq='abcdefgh'[f]+(8-r),adv=p.color=='w'?6-r:r-1;if(free){if(p.color=='w'){if(!mine||adv>mine[1])mine=[sq,adv]}else if(!his||adv>his[1])his=[sq,adv]}}
  if(his&&(!mine||his[1]>=mine[1]))t=stT(['Achtung: {n} hat auf {s} einen freien Bauern. Halte ihn auf – oder sei schneller!','Watch out: {n} has a passed pawn on {s}. Stop it – or be faster!']).replace('{n}',c.n).replace('{s}',his[0]);
  else if(mine)t=stT(['Dein Bauer auf {s} ist frei – kein Bauer kann ihn mehr aufhalten. Schieb ihn!','Your pawn on {s} is passed – no pawn can stop it any more. Push it!']).replace('{s}',mine[0])}
 else if(S.id=='huegel'){const dist=sq=>{if(!sq)return 9;const f='abcdefgh'.indexOf(sq[0]),r=+sq[1]-1;return Math.min(...MG_CENTER.map(x=>Math.max(Math.abs('abcdefgh'.indexOf(x[0])-f),Math.abs(+x[1]-1-r))))};
  const hk=dist(mgKingSq(g,'b')),mk=dist(mgKingSq(g,'w'));
  if(hk<=1)t=stT(['Vorsicht: {n}s König steht direkt am Hügel. Versperre ihm die Zentrumsfelder!','Careful: {n}’s king is right next to the hill. Block the centre squares!']).replace('{n}',c.n);
  else if(mk<=1)t=stT(['Dein König ist nur noch einen Schritt vom Zentrum entfernt – prüfe, ob das Feld sicher ist.','Your king is only one step from the centre – check whether the square is safe.'])}
 else if(S.id=='wuerfel'&&g.in_check()&&g.turn()=='w')t=stT(['Du stehst im Schach: Diesmal darfst du jede Figur ziehen.','You are in check: this time you may move any piece.']);
 if(!t&&mv&&S.mine%3==1){t=mgT(d.tips[S.tip%d.tips.length]);S.tip++}
 if(t)mgCo(t)}
function mgBot(){
 const S=MGS;if(mode!='mini'||!S.g||S.res)return;const id=S.rid;
 let die=null;
 if(S.id=='wuerfel'){die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;draw();
  if(!mgMoves(S.id,S.g,die).length){const c=mgChar();
   setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;mgPass(S.g);S.die=null;S.busy=false;
    mgCo(stT(['{n} kann mit dieser Figur nicht ziehen und setzt aus. Würfle!','{n} can’t move that piece and skips a turn. Roll!']).replace('{n}',c.n));draw()},REDUCED?200:900);return}}
 setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;const m=mgBotMove(S.id,S.g,S.lvl,die);S.busy=false;if(!m){mgEnd('w');return}mgPlay(m)},S.id=='wuerfel'&&!REDUCED?800:0)}
function mgRoll(){
 const S=MGS;if(!mgMyTurn()||S.id!='wuerfel'||S.die)return;
 const die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;
 if(!mgMoves(S.id,S.g,die).length){
  mgCo(stT(['Mit dieser Figur geht kein Zug – du setzt aus.','No move with that piece – you skip your turn.']));S.busy=true;draw();const id=S.rid;
  setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;S.die=null;mgPass(S.g);mgBot()},REDUCED?300:1300);return}
 if(S.g.in_check())mgCo(stT(['Du stehst im Schach: Diesmal darfst du jede Figur ziehen.','You are in check: this time you may move any piece.']));
 draw()}
function mgEnd(r,mv){
 const S=MGS,d=MG[S.id],st=mgState(S.id),c=mgChar();S.res=r;S.busy=false;S.die=null;sel=null;
 if(r=='w'){
  const fast=S.mine<=d.fast,stars=fast?(c.elo>=900?3:2):1,old=st.st||0;
  st.w=(st.w||0)+1;if(stars>old)st.st=stars;if(!st.best||S.mine<st.best)st.best=S.mine;
  const xp=15+(stars>old?10*(stars-old):0);HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();
  mgSay('lose');S.stars=stars;
  let t=S.id=='ueberleben'?stT(['Überlebt! {n} Züge lang hast du gehalten.','Survived! You held out for {n} moves.']).replace('{n}',S.mine):stT(['Stark gespielt! Gewonnen in {n} eigenen Zügen.','Well played! You won in {n} moves of your own.']).replace('{n}',S.mine);
  if(!fast)t+=' '+stT(['Den zweiten Stern gibt es für einen Sieg in höchstens {n} Zügen.','The second star is for a win in at most {n} moves.']).replace('{n}',d.fast);
  else if(stars<3)t+=' '+stT(['Den dritten Stern gibt es für einen schnellen Sieg gegen einen stärkeren Gegner (ab 900).','The third star is for a quick win against a stronger opponent (900+).']);
  mgCo(t,'praise');
  try{hjToast(stT(['Minispiel gewonnen','Mini game won'])+': '+mgT(d.t),xp)}catch(e){}
  try{const sq=mv&&mv.to;if(sq)boardOk($('board'),sq)}catch(e){}}
 else if(r=='d'){mgSay('draw');mgCo(stT(['Remis – keiner kam durch. Noch eine Runde?','Draw – nobody got through. One more round?']))}
 else{S.say=S.id=='wuerfel'||S.g.in_checkmate()?fillSay(pickOne(sayList(c,'win')),c,null):stT(['Ha! Diesmal war ich schneller.','Ha! I was faster this time.']);
  mgCo({bauern:stT(['{n} war im Rennen schneller. Achte auf freie Bauern und zähle die Züge bis zur letzten Reihe.','{n} was faster in the race. Watch for passed pawns and count the moves to the last rank.']),
   huegel:stT(['{n} war zuerst am Ziel. Halte die Zentrumsfelder mit Bauern und Figuren besetzt.','{n} got there first. Keep the centre squares covered with pawns and pieces.']),
   wuerfel:stT(['Diesmal hatte {n} das bessere Glück. Decke deine Figuren – dann kostet ein schlechter Wurf weniger.','This time {n} had better luck. Protect your pieces – then a bad roll costs less.']),
   vorteil:stT(['{n} hat sich gerettet. Tausche mehr Figuren und lass nichts hängen – dann bleibt der Vorteil.','{n} escaped. Trade more pieces and leave nothing hanging – then the advantage stays.']),
   ueberleben:stT(['{n} hat dich erwischt. Schau vor jedem Zug, was droht, und tausche Angreifer ab.','{n} got you. Check the threats before every move and trade off attackers.'])}[S.id].replace('{n}',c.n))}
 draw()}
function mgDie(p){const n=MG_DICE.indexOf(p)+1,PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
 const pc={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}[p];
 const nm=stT({p:['Bauer','Pawn'],n:['Springer','Knight'],b:['Läufer','Bishop'],r:['Turm','Rook'],q:['Dame','Queen'],k:['König','King']}[p]);
 return`<div class="mgdice"><span class="mgdie" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map(i=>`<i${PIPS.includes(i)?' class="on"':''}></i>`).join('')}</span><span class="mgdp">${icon(pc)}<b>${esc(nm)}</b></span></div>`}
/* Karte unter dem Brett: Gegner spricht, Trainer erklärt – wie bei den normalen Partien */
function mgCardMain(){
 const S=MGS,d=MG[S.id],c=mgChar();if(!d)return;
 $('otitle').textContent=mgT(d.t);
 $('oprogtx').textContent='';try{$('otrack').innerHTML=''}catch(e){}
 const my=mgMyTurn();
 const stl=S.res?`<span class="obst${S.res=='w'?' me':''}">${esc(S.res=='w'?stT(['Gewonnen','Won'])+' '+'★'.repeat(S.stars||1)+'☆'.repeat(3-(S.stars||1)):S.res=='d'?stT(['Remis','Draw']):stT(['Verloren','Lost']))}</span>`
  :S.busy||S.g.turn()=='b'?`<span class="obst">${esc(stT(['{n} überlegt …','{n} is thinking …']).replace('{n}',c.n))}</span>`:'<span class="obst me">'+esc(stT(['Du bist am Zug','Your move']))+'</span>';
 $('onum').textContent='';$('olabel').textContent=stT(['Du spielst Weiß','You play White']);
 $('oside').textContent=S.mine?stT(['Zug {n}','Move {n}']).replace('{n}',S.mine):'';
 const ob=`<div class="obub"><span class="obav"${hjAv(c.id)}>${c.e}</span><div class="obtx"><b>${esc(c.n)} <span class="elo">≈ ${c.elo}</span></b>${S.say?`<p class="clamp">${esc(S.say)}</p>`:''}${stl}</div></div>`;
 $('otext').innerHTML=ob+(S.id=='wuerfel'&&S.die?mgDie(S.die):'')+(S.co?coBubHTML(esc(S.co),S.kind):'');
 extRow(S.id=='wuerfel'&&my&&!S.die?stT(['Würfeln','Roll']):stT(['Neu starten','Restart']),stT(['Beenden','Quit']),S.id=='wuerfel'&&my&&!S.die?'a':null);
 $('prepa').disabled=false;$('prepb').disabled=false}
/* Gegnerwahl nur am aktiven Brett. Die Stationsliste gehört zur Reise. */
function mgOpponent(){
 const el=$('mgOpponent'),d=MG[MGS.id]
 el.innerHTML=`<div class="gcard mgopp"><div class="gplayers">${esc(stT(['Gegner für {t}','Opponent for {t}']).replace('{t}',mgT(d.t)))}</div><div class="mgchips">${mgOpps().map(c=>`<button type="button" class="chip${c.id==MGS.opp?' on':''}" data-mgo="${c.id}" aria-pressed="${c.id==MGS.opp}"><span class="mgav"${hjAv(c.id)}>${c.e}</span>${esc(c.n)} <small>≈ ${c.elo}</small></button>`).join('')}</div><p class="hint">${esc(stT(['Stärkere Gegner spielen genauer – ab 900 gibt es den dritten Stern.','Stronger opponents play more precisely – from 900 you can earn the third star.']))}</p></div>`
 el.querySelectorAll('[data-mgo]').forEach(b=>b.onclick=()=>mgStart(MGS.id,b.dataset.mgo))
}
/* Station-Kacheln und Liste: siehe 43b-nebenabenteuer.js (nbTile, nbList) */
/* ================= Nebenabenteuer: eine Liste für Kalenderblätter, Jahreszeit, Rivalen und Minispiele =================
   Karte und Kapitel zeigen unter ihrem Hauptinhalt dieselbe Liste genau einmal (nbItems → nbList).
   Ein geöffnetes Kapitel zeigt nur seine eigenen freigegebenen Minispiele. Reihenfolge:
   Nur kurz (kürzeste Restzeit) → Jahreszeit → Rivale (Reiseabfolge) → Minispiel (Kapitelfolge) → Bald verfügbar (frühester Beginn).
   Fortschritt bleibt, wo er war: HJ.s.done, HJ.s.mg (Sterne, Lesestatus seen). Kein zweiter Speicher. */
const NB_ORDER=['short','season','rival','mini','soon'];
const NB_KIND={short:['cal',['Nur kurz','Only briefly']],season:['snow',['Jahreszeit','Season']],rival:['swords',['Rivale','Rival']],
 mini:['puzzle',['Minispiel','Mini game']],soon:['cal',['Bald verfügbar','Coming soon']]};
function nbItems(chId,now){
 now=now||new Date();const out=[]
 if(!chId){
  HNAR.forEach((c,i)=>{
   if(narOpenAt(c,now))out.push({kind:'short',c,sort:narLeft(c,now),i})
   else{const s=narSoon(c,now);if(s)out.push({kind:'soon',c,start:s,sort:s.getTime(),i})}})
  HSIDE.forEach((c,i)=>{if(!c.nar&&HJ_SEASON())out.push({kind:'season',c,sort:0,i})})
  const bots=new Set()
  hjRevs().forEach((s,i)=>{if(bots.has(s.task.bot))return;bots.add(s.task.bot);out.push({kind:'rival',s,sort:HSTEPS.indexOf(s),i})})
 }
 MG_IDS.forEach((id,i)=>{if(mgOpen(id)&&(!chId||MG[id].ch===chId))out.push({kind:'mini',id,sort:mgChIdx(id),i})})
 return out.sort((a,b)=>NB_ORDER.indexOf(a.kind)-NB_ORDER.indexOf(b.kind)||a.sort-b.sort||a.i-b.i)
}
function nbDate(d){try{return d.toLocaleDateString(LANG||'de',{day:'numeric',month:'short'})}catch(e){return d.getDate()+'.'+(d.getMonth()+1)+'.'}}
function nbSeen(id){return!!(HJ.s.mg&&HJ.s.mg[id])}
function nbStars(n){
 const lbl=stT(['{n} von 3 Sternen','{n} of 3 stars']).replace('{n}',n)
 return`<span class="mgst" role="img" aria-label="${esc(lbl)}">${'★'.repeat(n)}<span>${'☆'.repeat(3-n)}</span></span>`
}
function nbTile(e){
 const [ic,lbl]=NB_KIND[e.kind]
 let img,title,status,attr,stars='',dis=''
 if(e.kind==='mini'){
  const d=MG[e.id],ch=HCH[mgChIdx(e.id)],opp=CHARS.find(c=>c.id===d.opp)
  img=hjImg('p-'+(d.opp==='schatten'?'held':d.opp),icon(d.ico),ch?ch.g:[ART.sky62,ART.sky29],'sm')
  title=esc(mgT(d.t));status=esc((opp?opp.n:d.opp)+' · '+mgT(d.place));attr=`data-mg="${e.id}"`;stars=nbStars(mgStars(e.id))
  // Der Schatten schweigt: seine Zeile ist Erzählung, kein Zitat.
  if(d.line)stars=(d.opp==='schatten'?`<span class="nbLine">${esc(mgT(d.line))}</span>`:`<q class="nbLine">${esc(mgT(d.line))}</q>`)+stars
 }else if(e.kind==='rival'){
  const s=e.s,c=CHARS.find(x=>x.id===s.task.bot)||{n:s.task.bot},ch=HCH.find(x=>x.id===s.ch)
  img=hjImg('p-'+(s.task.bot==='schatten'?'held':s.task.bot),icon('swords'),ch?ch.g:[ART.sky62,ART.sky29],'sm')
  title=esc(c.n+' · +'+(100+150*(HJ.s.ngp||0))+' Elo');status=esc(stT(['Revanche','Rematch']));attr=`data-hjrev="${s.k}"`
 }else{
  const c=e.c;title=esc(HL(c,'t'));img=hjImg(c.steps[0].k,icx(c.ico),c.g,'sm');attr=`data-hjch="${c.id}"`
  if(e.kind==='short'){const n=narLeft(c);status=esc(n>1?stT(['noch {n} Tage','{n} days left']).replace('{n}',n):stT(['nur heute','today only']))}
  else if(e.kind==='season')status=esc(hjTaskLabel(c))
  else{
   attr=`data-nbsoon="${c.id}"`;dis=' disabled'
   img=`<span class="hjimg sm nbsoon" aria-hidden="true">${icon('cal')}</span>`
   status=`${icon('lock')} <span>${esc(stT(['Gesperrt · ab {d}','Locked · from {d}']).replace('{d}',nbDate(e.start)))}</span>`
  }
 }
 return`<button type="button" class="hjch nb nb-${e.kind}" ${attr}${dis}>${img}<span class="hjcht"><small class="nbkind">${icon(ic)}<span>${esc(stT(lbl))}</span></small><b>${title}</b><small>${status}</small>${stars}</span></button>`
}
/* Liste unter Karte bzw. Kapitel. chId: nur die Abenteuer dieses Kapitels */
function nbList(el,chId){
 const items=nbItems(chId);if(!items.length)return
 const box=document.createElement('section')
 box.className='nbList'
 box.innerHTML=`<h3 class="gl-h" id="nbHead" tabindex="-1">${icon('sparkle')} <span>${esc(T('journey.side'))}</span></h3><div class="jrExtra">${items.map(nbTile).join('')}</div>`
 el.appendChild(box)
 hjImgs(box)
 box.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})})
 box.querySelectorAll('[data-hjrev]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjrev),true))
 box.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>nbMini(b.dataset.mg))
}
/* Minispiel öffnen: beim ersten Mal die Geschichte, danach direkt ans Hauptbrett */
function nbMini(id){
 if(!MG[id])return
 if(!mgOpen(id)||nbSeen(id)){mgStart(id);return}
 HJ.mgIntro=id;hjRender();window.scrollTo({top:0})
 document.querySelector('#hview .hjtitle')?.focus({preventScroll:true})
}
function nbIntro(el,id){
 const d=MG[id],ch=HCH[mgChIdx(id)]
 el.innerHTML=`<article class="nbIntro" id="mgIntro"><button type="button" class="btn hjback" id="hjback">${esc(HJT('back'))}</button>
 <p class="hjact nbkind">${icon('puzzle')}<span>${esc(stT(['Minispiel','Mini game']))}</span> · <span>${esc(mgT(d.place))}</span></p>
 <h2 class="hjtitle" tabindex="-1">${esc(mgT(d.t))}</h2>${hjImg(ch?ch.steps[0].k:null,icon(d.ico),ch?ch.g:[ART.sky62,ART.sky29],'big')}
 ${d.line?`<p class="hjp nbLineD">${d.opp==='schatten'?esc(mgT(d.line)):`<q>${esc(mgT(d.line))}</q>`}</p>`:''}
 ${d.story.map(p=>`<p class="hjp">${hjNm(esc(mgT(p)))}</p>`).join('')}
 <p class="hjp nbTask"><b>${esc(stT(['Deine Aufgabe','Your task']))}</b><span>${hjNm(esc(mgT(d.task)))}</span></p>
 <div class="nbGo"><button type="button" class="btn" id="mgGo">${esc(stT(['Ans Brett','To the board']))}</button></div></article>`
 hjImgs(el)
 /* Zurück vor dem Start verbraucht die Geschichte nicht */
 $('hjback').onclick=()=>{HJ.mgIntro=null;hjRender();document.querySelector('#hview [data-mg="'+id+'"]')?.focus({preventScroll:true})}
 $('mgGo').onclick=()=>{
  HJ.mgIntro=null
  mgStart(id)
  if(mode==='mini'&&MGS.id===id){HJ.s.mg=HJ.s.mg||{};HJ.s.mg[id]=Object.assign(HJ.s.mg[id]||{w:0,st:0,best:0},{seen:1});hjSave()}
  else hjRender()
 }
}
/* ================= Gegner-Training: aus euren letzten Partien lernen =================
   Ergänzt „Trainieren → Gegner“ um alles, was aus den eigenen Partien gegen diesen Gegner kommt:
   1+2 seine Eröffnungen/Verteidigungen (Baum um eure echten Partien erweitert),
   3 deine Fehler gegen ihn als Aufgaben, 4 seine Fehler (und welche du übersehen hast),
   5 ein Duell-Plan des Trainers und danach direkt die Revanche.
   Partien: Server-Archiv (Quelle „trainer“) und lokal die letzten 10 je Gegner.
   Analyse: Stockfish im Browser, einmal je Partie, Ergebnis in localStorage (ot-gta). */
const GT_N=10,GT_MS=110,GT_PLY=90;
const GT={c:null,games:[],busy:false,done:0,tot:0,stop:false,gen:0};
const gtNameOk=(c,s)=>!!s&&(s===oppLabel(c)||s.startsWith(c.n+' (')||s.startsWith(c.n+'-Bot'));
function gtCache(){try{return JSON.parse(ls.get('ot-gta','{}'))||{}}catch(e){return{}}}
function gtCacheSet(k,v){const C=gtCache();C[k]=v;const ks=Object.keys(C);if(ks.length>80)ks.sort((a,b)=>(C[a].t||0)-(C[b].t||0)).slice(0,ks.length-80).forEach(x=>delete C[x]);ls.set('ot-gta',JSON.stringify(C))}
function gtLocal(id){try{return JSON.parse(ls.get('ot-gtg-'+id,'[]'))||[]}catch(e){return[]}}
const gtGid=pgn=>{const m=/\[GameId "([^"]+)"\]/.exec(pgn||'');return m?m[1]:null};
function gtParse(pgn){const c=new Chess();try{if(!c.load_pgn(pgn,{sloppy:true}))return null}catch(e){return null}const h=c.history({verbose:true});return h.length?h.map(m=>m.from+m.to+(m.promotion||'')):null}
/* Partien gegen c sammeln: lokal + Server, neueste zuerst, höchstens GT_N */
async function gtGames(c){
 const C=gtCache(),out=[],seen=new Set();
 gtLocal(c.id).forEach(x=>{const gid=gtGid(x.pgn)||hash(x.pgn);if(seen.has(gid))return;seen.add(gid);const k='l'+gid;let e=C[k];
  if(!e){const u=gtParse(x.pgn);if(!u)return;e={u,my:x.my,res:x.res,t:x.t||0};gtCacheSet(k,e)}out.push({k,...e})});
 if(window.__SERVER){try{const r=await api('/api/games?source=trainer&limit=100'),L=((r&&r.games)||[]).filter(g=>gtNameOk(c,g.my_color=='w'?g.black:g.white)||(!g.my_color&&(gtNameOk(c,g.white)||gtNameOk(c,g.black))));
  for(const g of L.slice(0,GT_N*2)){if(out.length>=GT_N*2)break;const k='s'+g.id;let e=C[k];
   if(!e){try{const d=await api('/api/games/'+g.id);const gid=gtGid(d.pgn);if(gid&&seen.has(gid))continue;const u=gtParse(d.pgn);if(!u)continue;
     e={u,my:g.my_color||(gtNameOk(c,g.black)?'w':'b'),res:g.result,t:(g.played_at||0)*1000,gid};gtCacheSet(k,e)}catch(x){stErr(x);continue}}
   if(e.gid&&seen.has(e.gid))continue;if(e.gid)seen.add(e.gid);out.push({k,...e})}}catch(e){stErr(e)}}
 return out.sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,GT_N)}
const gtPh=(i,fen)=>i<20?'eroeffnung':(fen.split(' ')[0].match(/[qrbnQRBN]/g)||[]).length<=6?'endspiel':'mittelspiel';
/* Eine Partie mit Stockfish durchgehen: Fehler beider Seiten */
async function gtAnalyse(e,isCur){
 const g=new Chess(),fens=[g.fen()],sans=[];
 for(const u of e.u.slice(0,GT_PLY)){const m=mvUci(g,u);if(!m)break;sans.push(m.san);fens.push(g.fen())}
 const ev=[];for(const f of fens){if(!isCur())return null;ev.push(await evalPos(f,GT_MS))}
 const me=[],his=[],dd=[];
 for(let i=0;i<sans.length;i++){const a=ev[i],b=ev[i+1],mover=fens[i].split(' ')[1];if(!a||!b||a.src=='keine'||b.src=='keine'){dd.push(0);continue}
  const d=pov(a,mover)-pov(b,mover);dd.push(d);if(d<.15||!a.best)continue;
  const mine=mover==e.my,best=uciSan(new Chess(fens[i]),a.best),ph=gtPh(i,fens[i]);
  if(mine){let hang=false;try{if(b.best){const t=new Chess(fens[i+1]),m=t.move({from:b.best.slice(0,2),to:b.best.slice(2,4),promotion:'q'});hang=!!(m&&m.captured)}}catch(x){}
   me.push({kind:'me',fen:fens[i],san:sans[i],refute:a.best,best,loss:Math.round(d*100),ph,hang,i})}
  else if(b.best)his.push({kind:'his',fen:fens[i+1],san:sans[i],refute:b.best,best,loss:Math.round(d*100),ph,i:i+1})}
 his.forEach(x=>{x.missed=(dd[x.i]||0)>=.12});
 return{me,his,t:Date.now()}}
async function gtLoad(c){
 const gen=++GT.gen;GT.c=c;GT.games=[];GT.busy=true;GT.done=0;GT.tot=0;gtRefresh();
 let L=[];try{L=await gtGames(c)}catch(e){stErr(e)}
 if(GT.gen!=gen)return;GT.games=L;gtBook(c);GT.tot=L.filter(x=>!x.an).length;gtRefresh();
 const isCur=()=>GT.gen==gen&&mode=='prep'&&PR.c&&PR.c.id==c.id;
 for(const e of L){if(e.an)continue;if(!isCur())break;
  try{const an=await gtAnalyse(e,isCur);if(!an)break;e.an=an;const{k,...rest}=e;gtCacheSet(k,rest)}catch(x){stErr(x)}
  GT.done++;if(isCur())gtRefresh()}
 if(GT.gen==gen){GT.busy=false;gtRefresh()}}
/* Bausteine 1+2: eure echten Partien in seinen Eröffnungsbaum einrechnen (erste 16 Halbzüge) */
function gtBook(c){if(!PR.data||!PR.data.book||PR.c!==c)return;const B=PR.data.book;if(B.__gt)return;B.__gt=1;B.me=B.me||{};B.opp=B.opp||{};
 GT.games.forEach(e=>{const g=new Chess(),his=e.my=='w'?'b':'w',sc=e.res=='1/2-1/2'?.5:e.res==(his=='w'?'1-0':'0-1')?1:0;
  for(const u of e.u.slice(0,16)){const k=prepKey(g);if(g.turn()==his){(B.me[k]=B.me[k]||{})[u]=(B.me[k][u]||0)+1}else{const o=(B.opp[k]=B.opp[k]||{});o[u]=o[u]||[0,0];o[u][0]++;o[u][1]+=sc}if(!mvUci(g,u))break}})}
function gtRefresh(){try{if(view=='gegner'&&mode=='prep'){renderTrainList();if(PR.gtPlan)draw()}}catch(e){stErr(e)}}
const gtAll=k=>GT.games.flatMap(e=>(e.an&&e.an[k])||[]);
function gtList(k){return gtAll(k).slice().sort((a,b)=>(b.missed?1:0)-(a.missed?1:0)||b.loss-a.loss).slice(0,12)}
/* ---------- Einstieg in die Liste unter „Trainieren → Gegner“ ---------- */
{const r0=renderTrainList;renderTrainList=function(){r0.apply(this,arguments);try{gtTrainRows()}catch(e){stErr(e)}}}
function gtTrainRows(){
 const box=$('gtrain')&&$('gtrain').querySelector('.tbox'),c=PR.c;if(!box||!c)return;
 if(GT.c!==c&&!GT.busy)return;
 const s=gstat(),st=k=>s[k]&&s[k].n?`${s[k].ok}/${s[k].n} ${stT(['richtig','correct'])}`:'';
 const me=gtAll('me'),his=gtAll('his'),miss=his.filter(x=>x.missed).length,n=GT.games.length;
 const row=(t,sub,btn,ex)=>`<div class="trow gtrow"><div class="tgh"><b>${esc(t)}</b><small>${esc(sub)}${ex?' · '+esc(ex):''}</small></div><div class="tgb">${btn}</div></div>`;
 const bt=(k,t)=>`<button class="btn tl sm gt${PR.gtKey==k&&(PR.gtPlan||PR.drill&&PR.drill.key=='gt:'+k)?' on':''}" data-gt="${k}">${esc(t)}</button>`;
 const prog=GT.busy?(GT.tot?stT(['Analysiere eure Partien … {a} von {b}','Analysing your games … {a} of {b}']).replace('{a}',Math.min(GT.done+1,GT.tot)).replace('{b}',GT.tot):stT(['Lade eure Partien …','Loading your games …'])):'';
 let h=row(stT(['Duell-Plan','Duel plan']),n==1?stT(['Aus eurer letzten Partie','From your last game']):n?stT(['Aus euren letzten {n} Partien','From your last {n} games']).replace('{n}',n):stT(['Noch keine Partien gegeneinander','No games against each other yet']),bt('plan',stT(['Ansehen','View'])),prog);
 if(n){h+=row(stT(['Deine Fehler gegen {n}','Your mistakes against {n}']).replace('{n}',c.n),me.length?(Math.min(me.length,12)==1?stT(['1 Stellung','1 position']):stT(['{k} Stellungen','{k} positions'])).replace('{k}',Math.min(me.length,12)):GT.busy?'…':stT(['Keine groben Fehler gefunden','No big mistakes found']),me.length?bt('me',stT(['Lösen','Solve'])):'',st('gt:me'));
  h+=row(stT(['Fehler von {n} in euren Partien','{n}’s mistakes in your games']).replace('{n}',c.n),his.length?(Math.min(his.length,12)==1?stT(['1 Stellung, {m} davon übersehen','1 position, {m} of them missed']):stT(['{k} Stellungen, {m} davon übersehen','{k} positions, {m} of them missed'])).replace('{k}',Math.min(his.length,12)).replace('{m}',miss):GT.busy?'…':stT(['Keine groben Fehler gefunden','No big mistakes found']),his.length?bt('his',stT(['Bestrafen','Punish'])):'',st('gt:his'))}
 box.insertAdjacentHTML('afterbegin',h);
 box.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{const k=b.dataset.gt;if(k=='plan')gtPlanOpen();else gtDrill(k);window.scrollTo({top:0,behavior:'smooth'})})}
/* ---------- Bausteine 3+4: Aufgaben aus euren Partien (nutzt den vorhandenen Drill) ---------- */
function gtDrill(k){const list=gtList(k);if(!list.length)return;PR.gtPlan=false;PR.gtKey=k;PR.mode='drill';PR.drill={list,i:0,state:'try',hinted:false,msg:'',ok:0,key:'gt:'+k};$('nav').classList.add('hide');pdLoad();renderTrainList()}
{const g0=gstatAdd;gstatAdd=function(k,ok){if(k=='drill'&&PR.drill&&PR.drill.key)k=PR.drill.key;if(ok&&PR.drill&&PR.drill.key)gtMark('prep');return g0(k,ok)}}
{const d0=drillCard;drillCard=function(){const d=PR.drill,x=d&&d.list[d.i];if(!x||!x.kind)return d0.apply(this,arguments);gtDrillCard(d,x)}}
function gtBub(tx,kind){const co=coach();return`<div class="cobub one gtbub ${kind||''}"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b>${tx}</div></div>`}
const GT_PH=()=>({eroeffnung:stT(['Eröffnung','Opening']),mittelspiel:stT(['Mittelspiel','Middlegame']),endspiel:stT(['Endspiel','Endgame'])});
function gtDrillCard(d,x){
 const c=PR.c,sol=()=>esc(de(uciSan(new Chess(x.fen),x.refute)));let tx,lb;
 if(x.kind=='me'){lb=d.state=='ok'?stT(['Richtig!','Correct!']):d.state=='show'?stT(['Lösung','Solution']):stT(['Finde den besseren Zug','Find the better move']);
  tx=esc(stT(['In eurer Partie hast du hier {m} gespielt – das hat dich etwa {p} % Gewinnchance gekostet.','In your game you played {m} here – it cost you about {p} % winning chance.']).replace('{m}',de(x.san)).replace('{p}',x.loss))+(x.hang?' '+esc(stT(['Danach hing eine Figur.','After that a piece was hanging.'])):'')+' '+
   (d.state=='ok'?esc(stT(['Genau: {m} war besser.','Exactly: {m} was better.']).replace('{m}','\u0001')).replace('\u0001','<b>'+sol()+'</b>'):d.state=='show'?esc(stT(['Besser war {m}.','{m} was better.']).replace('{m}','\u0001')).replace('\u0001','<b>'+sol()+'</b>'):esc(stT(['Was wäre besser gewesen?','What would have been better?'])))}
 else{lb=d.state=='ok'?stT(['Richtig!','Correct!']):d.state=='show'?stT(['Lösung','Solution']):stT(['Bestrafe den Fehler','Punish the mistake']);
  tx=esc(stT(['In eurer Partie spielte {n} hier {m} (≈ {p} % Gewinnchance verschenkt).','In your game {n} played {m} here (≈ {p} % winning chance thrown away).']).replace('{n}',c.n).replace('{m}',de(x.san)).replace('{p}',x.loss))+(x.missed?' <b>'+esc(stT(['Du hast es damals übersehen.','You missed it back then.']))+'</b>':'')+' '+
   (d.state=='ok'?esc(stT(['Genau: {m} nutzt das aus.','Exactly: {m} exploits it.']).replace('{m}','\u0001')).replace('\u0001','<b>'+sol()+'</b>'):d.state=='show'?esc(stT(['Die Strafe wäre {m}.','The punishment would be {m}.']).replace('{m}','\u0001')).replace('\u0001','<b>'+sol()+'</b>'):esc(stT(['Finde den Zug, der das ausnutzt.','Find the move that exploits it.'])))}
 if(d.msg)tx+=`<br><small>${esc(d.msg)}</small>`;
 $('onum').textContent=`${d.i+1}/${d.list.length}`;$('olabel').textContent=lb;$('oside').textContent=GT_PH()[x.ph]||'';
 $('otext').innerHTML=gtBub(`<p>${tx}</p>`,d.state=='ok'?'praise':'');
 extRow(d.state=='try'?(d.hinted?stT(['Lösung','Solution']):stT(['Tipp','Hint'])):stT(['Nochmal','Again']),d.i+1<d.list.length?stT(['Weiter','Next']):stT(['Fertig','Done']));$('prepa').disabled=false}
/* ---------- Baustein 5: Duell-Plan ---------- */
function gtPlanOpen(){PR.gtPlan=true;PR.gtKey='plan';PR.drill=null;PR.mode='explore';PR.q=null;PR.g=new Chess();PR.redo=[];hintSq=null;sel=null;gtMark('prep');draw();renderTrainList()}
{const a=prepExplore;prepExplore=function(){PR.gtPlan=false;PR.gtKey=null;return a.apply(this,arguments)}}
{const a=startQuiz;startQuiz=function(){PR.gtPlan=false;PR.gtKey=null;return a.apply(this,arguments)}}
{const a=startRep;startRep=function(){PR.gtPlan=false;PR.gtKey=null;return a.apply(this,arguments)}}
{const a=startPdrill;startPdrill=function(){PR.gtPlan=false;PR.gtKey=null;return a.apply(this,arguments)}}
{const ar=prepArrows;prepArrows=function(){return PR.gtPlan&&!PR.drill?[]:ar.apply(this,arguments)}}
{const c0=prepCard;prepCard=function(){if(PR.gtPlan&&!PR.drill)return gtPlanCard();return c0.apply(this,arguments)}}
{const a0=prepA,b0=prepB;prepA=function(){if(PR.gtPlan&&!PR.drill){const k=gtAll('me').length?'me':gtAll('his').length?'his':null;if(k)gtDrill(k);else startQuiz(hasCol('w')?'w':'b');return}return a0.apply(this,arguments)};
 prepB=function(){if(PR.gtPlan&&!PR.drill){gtRematch();return}return b0.apply(this,arguments)}}
function gtRematch(){const c=PR.c;if(!c)return;PR.gtPlan=false;SP.c=c.id;ls.set('ot-char',c.id);SP.startMoves=null;setView('spiel');try{newBotGame(curChar())}catch(e){stErr(e)}}
function gtTop(arr){const m={};arr.forEach(x=>{if(x)m[x]=(m[x]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]||null}
function gtPlanText(){
 const c=PR.c,L=GT.games,out=[],ph={eroeffnung:stT(['in der Eröffnung','in the opening']),mittelspiel:stT(['im Mittelspiel','in the middlegame']),endspiel:stT(['im Endspiel','in the endgame'])};
 if(!L.length){
  out.push(stT(['Ihr habt noch keine Partien gegeneinander. Spiel eine Partie gegen {n} – danach mache ich dir aus euren Partien einen genauen Plan.','You haven’t played each other yet. Play a game against {n} – afterwards I’ll build an exact plan from your games.']).replace('{n}',c.n));
  if((c.ow||[]).length)out.push(stT(['Mit Weiß spielt {n} gern {o}.','With White {n} likes to play {o}.']).replace('{n}',c.n).replace('{o}',c.ow.slice(0,2).join(' / ')));
  if((c.ob||[]).length)out.push(stT(['Mit Schwarz greift {n} gern zu {o}.','With Black {n} likes to choose {o}.']).replace('{n}',c.n).replace('{o}',c.ob.slice(0,2).join(' / ')));
  return{out,todo:[stT(['Lerne die Eröffnungen von {n} (oben „Lernen“).','Learn {n}’s openings (“Learn” above).']).replace('{n}',c.n)]}}
 const res=e=>e.res=='1/2-1/2'?'d':e.res==(e.my=='w'?'1-0':'0-1')?'w':'l',W=L.filter(e=>res(e)=='w').length,D=L.filter(e=>res(e)=='d').length,Lo=L.length-W-D;
 out.push(L.length==1?stT(['Eure bisher einzige Partie: {r}.','Your only game so far: {r}.']).replace('{r}',W?stT(['Sieg','Win']):D?stT(['Remis','Draw']):stT(['Niederlage','Loss'])):stT(['Eure letzten {n} Partien: {w} Siege, {d} Remis, {l} Niederlagen.','Your last {n} games: {w} wins, {d} draws, {l} losses.']).replace('{n}',L.length).replace('{w}',W).replace('{d}',D).replace('{l}',Lo));
 const opName=(e,col)=>e.my!=col?null:((detectOpening(START_FEN,e.u,{})||{}).line||{}).name;
 const ow=gtTop(L.map(e=>opName(e,'b'))),ob=gtTop(L.map(e=>opName(e,'w')));
 if(ow)out.push(stT(['Hatte {n} Weiß, wurde es meist {o}.','When {n} had White, it mostly became {o}.']).replace('{n}',c.n).replace('{o}',ow[0]));
 if(ob)out.push(stT(['Hatte {n} Schwarz, wurde es meist {o}.','When {n} had Black, it mostly became {o}.']).replace('{n}',c.n).replace('{o}',ob[0]));
 const an=L.filter(e=>e.an),me=gtAll('me'),his=gtAll('his'),todo=[];
 if(!an.length){out.push(stT(['Die Analyse eurer Partien läuft noch – gleich weiß ich mehr.','The analysis of your games is still running – I’ll know more shortly.']));return{out,todo}}
 const pm=gtTop(me.map(x=>x.ph)),hang=me.filter(x=>x.hang).length;
 if(pm)out.push(stT(['Deine meisten Fehler passieren {p} ({k} von {m}).','Most of your mistakes happen {p} ({k} of {m}).']).replace('{p}',ph[pm[0]]).replace('{k}',pm[1]).replace('{m}',me.length));
 if(hang>=2)out.push(stT(['{k}-mal stand danach eine Figur ungeschützt. Frag dich vor jedem Zug: Was greift {n} an, was hängt?','{k} times a piece was left unprotected afterwards. Before every move ask: what is {n} attacking, what is hanging?']).replace('{k}',hang).replace('{n}',c.n));
 const phh=gtTop(his.map(x=>x.ph)),miss=his.filter(x=>x.missed).length;
 if(phh)out.push(stT(['{n} patzt am ehesten {p}.','{n} slips up most often {p}.']).replace('{n}',c.n).replace('{p}',ph[phh[0]]));
 if(miss)out.push(stT(['{k} Fehler von {n} hast du nicht bestraft – da lagen Punkte auf dem Brett.','You didn’t punish {k} of {n}’s mistakes – there were points on the board.']).replace('{n}',c.n).replace('{k}',miss));
 if(me.length)todo.push(stT(['Löse deine {k} Fehlerstellungen gegen {n}.','Solve your {k} mistake positions against {n}.']).replace('{k}',Math.min(me.length,12)).replace('{n}',c.n));
 if(miss)todo.push(stT(['Übe „Bestrafen“ – genau die Chancen, die du verpasst hast.','Practise “Punish” – exactly the chances you missed.']));
 if(pm&&pm[0]=='eroeffnung'||Lo>W)todo.push(stT(['Lerne die Eröffnungen von {n}, damit du nicht schon früh schlechter stehst.','Learn {n}’s openings so you aren’t worse early on.']).replace('{n}',c.n));
 return{out,todo}}
function gtPlanCard(){
 const c=PR.c;if(!c)return;const P=gtPlanText();
 $('otitle').textContent=`${c.e} ${stT(['Duell-Plan gegen {n}','Duel plan against {n}']).replace('{n}',c.n)}`;$('oprogtx').textContent='';try{$('otrack').innerHTML=''}catch(e){}
 $('onum').textContent='';$('olabel').textContent=stT(['Dein Plan für die Revanche','Your plan for the rematch']);$('oside').textContent=GT.busy?'…':'';
 const tx=`<p>${P.out.map(esc).join(' ')}</p>`+(P.todo.length?`<p><b>${esc(stT(['So bereitest du dich vor:','How to prepare:']))}</b></p><ol class="gtodo">${P.todo.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:'');
 $('otext').innerHTML=gtBub(tx,'');
 const hasDrill=gtAll('me').length||gtAll('his').length;
 extRow(hasDrill?stT(['Fehler üben','Practise mistakes']):stT(['Eröffnungen lernen','Learn openings']),stT(['Revanche spielen','Play rematch']));$('prepa').disabled=false;$('prepb').disabled=false;$('preprow').classList.remove('hide')}
/* Daten laden, sobald ein Gegner in der Vorbereitung geöffnet ist */
{const o0=openPrep;openPrep=async function(id){PR.gtPlan=false;PR.gtKey=null;const r=await o0.apply(this,arguments);try{if(PR.c&&mode=='prep'){if(GT.c!==PR.c||!GT.games.length&&!GT.busy)gtLoad(PR.c);else{gtBook(PR.c);renderTrainList()}}}catch(e){stErr(e)}return r}}
/* ---------- Nach der Partie: Partie merken, nach Niederlage das Training anbieten, Erfolg „Gut vorbereitet“ ---------- */
function gtMark(k){const c=PR.c||GT.c;if(!c||!HJ.s)return;HJ.s.gt=HJ.s.gt||{};const o=HJ.s.gt[c.id]=HJ.s.gt[c.id]||{};o[k]=Date.now();try{hjSave()}catch(e){stErr(e)}}
{const ce=coEnd;coEnd=function(){const r=ce.apply(this,arguments);try{gtAfterGame()}catch(e){stErr(e)}return r}}
function gtAfterGame(){
 if(view!='spiel'||mode!='play'||!game)return;const c=curChar(),res=hjEloRes();if(!res||!c||String(c.id).startsWith('ex_')||game.__start)return;
 try{const pgn=trainerPgn(),L=gtLocal(c.id),gid=gtGid(pgn);if(!L.some(x=>gtGid(x.pgn)==gid)){L.unshift({pgn,my:side,res,t:Date.now()});ls.set('ot-gtg-'+c.id,JSON.stringify(L.slice(0,GT_N)))}}catch(e){stErr(e)}
 if(GT.c&&GT.c.id==c.id){GT.c=null;GT.games=[]}
 const won=res==(side=='w'?'1-0':'0-1'),o=(HJ.s.gt||{})[c.id];
 if(won&&o&&o.prep&&Date.now()-o.prep<14*864e5&&!o.win){o.win=Date.now();HJ.s.xp=(HJ.s.xp||0)+30;try{hjSave()}catch(e){stErr(e)}
  try{hjToast(stT(['Gut vorbereitet: Sieg gegen {n}!','Well prepared: win against {n}!']).replace('{n}',c.n),30)}catch(e){stErr(e)}return}
 if(!won){const btn={t:stT(['Gegen {n} trainieren','Train against {n}']).replace('{n}',c.n),pri:true,f:()=>gtOpenFor(c)};
  const el=$('cobub');if(el&&!el.classList.contains('hide')){const b=document.createElement('button');b.className='btn';b.textContent=btn.t;b.onclick=btn.f;$('cobtns').appendChild(b)}
  else coSay(stT(['{n} war diesmal stärker. Sollen wir uns gezielt auf die Revanche vorbereiten?','{n} was stronger this time. Shall we prepare specifically for the rematch?']).replace('{n}',c.n),'',[btn],{force:true})}}
function gtOpenFor(c){guard(()=>{ls.set('ot-gegner',c.id);ls.set('ot-usub','gegner');setView('gegner');setTimeout(()=>{try{if(!PR.c||PR.c.id!=c.id)openPrep(c.id).then(()=>gtPlanOpen());else gtPlanOpen()}catch(e){stErr(e)}},50)})}
/* ================= Trainer-Prüfungen: der alte Lehrer als Gegner =================
   Alternativ zum Duell genügt eine fehlerfreie Lernprobe am Hauptbrett.
   Gilt nur für Trainer, die beim Update noch gesperrt waren (bereits freigeschaltete bleiben: HJ.s.exam[id]='alt').
   Der Lehrer spielt auf deiner Elo + 100 – die Hürde ist der Aspekt, nicht die Spielstärke.
   Nach drei Versuchen mit erfülltem Aspekt, aber ohne Sieg, reicht auch ein Remis. */
const EX_CHAIN=[
 {id:'erna',by:'gustav',a:'blind',prep:null,
  t:['Blindschach light','Blindfold light'],
  r:['Ab deinem zehnten Zug siehst du meine Figuren nicht mehr – so wie ich. Gewinn trotzdem.','From your tenth move on you can’t see my pieces any more – just like me. Win anyway.'],
  ok:['Du hast gesehen, ohne zu sehen. Geh zu Erna – sie wartet mit Apfelkuchen.','You saw without seeing. Go to Erna – she’s waiting with apple cake.']},
 {id:'theo',by:'erna',a:'promo',prep:'endspiel',
  t:['Bauern führen','Lead your pawns'],
  r:['Gewinn gegen mich, und zwar mit einer Umwandlung, Kind. Ein Bauer muss bis ganz nach hinten.','Beat me, child – with a promotion. One pawn has to make it all the way.'],
  ok:['Fein gemacht, mein Schatz. Theo im Tal soll dich weiter schleifen.','Well done, my dear. Theo in the valley shall polish you further.']},
 {id:'fridolin',by:'theo',a:'clean',prep:'taktik',
  t:['Sauber spielen','Play clean'],
  r:['Gewinn ohne einen einzigen Patzer. Ich prüfe danach jeden Zug.','Win without a single blunder. I’ll check every move afterwards.'],
  ok:['Sauber. Kein Patzer. Fridolin in der Bibliothek wird zufrieden sein.','Clean. No blunder. Fridolin in the library will be pleased.']},
 {id:'irina',by:'fridolin',a:'book',prep:'auto',
  t:['Eröffnungstreue','True to the book'],
  r:['Spielen Sie acht Züge lang eine bekannte Eröffnung sauber nach – und gewinnen Sie danach.','Play a known opening cleanly for eight moves – and then win.'],
  ok:['Bemerkenswert. Gehen Sie zu Irina. Sie ist strenger als ich.','Remarkable. Go to Irina. She is stricter than I am.']}];
const exDef=id=>EX_CHAIN.find(x=>x.id==id);
const exCo=id=>{const c=COACHES.find(x=>x.id==id)||{id,n:id,e:''};let n=c.n;try{n=trS(c.n)||c.n}catch(e){}return Object.assign({},c,{n})};
const EX={on:false,x:null,checking:false};
/* Prüfungsgegner: verborgene Figuren in CHARS, damit Spiel, Elo und Gegnerkarte normal funktionieren */
EX_CHAIN.forEach(d=>{const c=exCo(d.by);CHARS.push({id:'ex_'+d.by,e:c.e,n:c.n,elo:900,d:stT(d.t),ow:['Italienisch','Damengambit'],ob:['Caro-Kann','Französisch'],hid:true,exam:d.id})});
{const a0=hjAv;hjAv=function(id){return a0.call(this,typeof id=='string'&&id.startsWith('ex_')?id.slice(3):id)}}
function exState(){const S=HJ.s||{};if(!S.exam)S.exam={};const E=S.exam;if(!E.__init&&EX.l0&&HJ.s){E.__init=1;EX_CHAIN.forEach(d=>{if(!EX.l0(d.id))E[d.id]=E[d.id]||'alt'})}return E}
/* Sperre: Reise-Tor wie bisher UND bestandene Prüfung */
{const l0=hjLocked;EX.l0=l0;hjLocked=function(id){if(!exDef(id))return l0.apply(this,arguments);const E=exState(),r=l0.apply(this,arguments);if(r||!hjGateOn())return r;return!E[id]}}
const exGateOpen=id=>!EX.l0(id);
const exPassed=id=>!!exState()[id];
const exReady=id=>exDef(id)&&hjGateOn()&&exGateOpen(id)&&!exPassed(id);
function exTries(id){const S=HJ.s;S.exTry=S.exTry||{};return S.exTry[id]=S.exTry[id]||{n:0,part:0}}
function exStart(id){
 const d=exDef(id);if(!exReady(id))return;const c=CHARS.find(x=>x.id=='ex_'+d.by);
 c.elo=Math.max(400,Math.min(2200,Math.round((HJ.s.elo||800)/50)*50+100));try{SAY_CHAR[c.id]={start:[stT(d.r)]}}catch(e){stErr(e)}
 spGuard(()=>{EX.on=true;EX.x=id;SP.c=c.id;ls.set('ot-char',c.id);side='w';if(view!='spiel')setView('spiel');setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})})}
/* Aspekt während der Partie: Blindschach blendet die gegnerischen Figuren aus */
function exBlindOn(){return EX.on&&view=='spiel'&&mode=='play'&&game&&EX.x=='erna'&&!game.game_over()&&game.history().length>=18&&curChar().id=='ex_gustav'}
{const d0=draw;draw=function(){const r=d0.apply(this,arguments);try{const b=$('board');if(b)b.classList.toggle('exblind',!!exBlindOn())}catch(e){stErr(e)}return r}}
{const p0=pop;pop=function(){const r=p0.apply(this,arguments);try{if(EX.on&&view=='spiel'&&mode=='play'&&curChar().id.startsWith('ex_')){const d=exDef(EX.x);
  $('otext').insertAdjacentHTML('beforeend',`<p class="exst">${icon('target')} <b>${esc(stT(['Prüfung','Exam']))}:</b> ${esc(stT(d.t))}</p>`)}}catch(e){stErr(e)}return r}}
/* Bewertung nach der Partie */
async function exAspect(d,g,my){
 const h=g.history({verbose:true});
 if(d.a=='blind')return h.length>=18;
 if(d.a=='promo')return h.some(m=>m.color==my&&m.promotion);
 if(d.a=='book'){const op=detectOpening(START_FEN,h.map(m=>m.from+m.to+(m.promotion||'')),{});return!!op&&op.len>=16}
 if(d.a=='clean'){try{const s=await tvQuick(trainerPgn(),my);return!!s&&!(s.blun||0)&&!(s.mmate||0)}catch(e){stErr(e);return false}}
 return false}
{const ce=coEnd;coEnd=function(){const r=ce.apply(this,arguments);try{exAfter()}catch(e){stErr(e)}return r}}
async function exAfter(){
 if(!EX.on||view!='spiel'||mode!='play'||!game)return;const c=curChar();if(!c.id.startsWith('ex_'))return;
 const d=exDef(EX.x),res=hjEloRes();if(!d||!res)return;EX.on=false;
 const won=res==(side=='w'?'1-0':'0-1'),draw=res=='1/2-1/2',T=exTries(d.id),old=exCo(d.by),nw=exCo(d.id);T.n++;
 if(d.a=='clean'){coSay(stT(['{n} prüft deine Züge …','{n} is checking your moves …']).replace('{n}',old.n),'think',[],{force:true})}
 const ok=await exAspect(d,game,side);
 if(ok&&(won||draw&&T.part>=3)){exState()[d.id]='ok';HJ.s.xp=(HJ.s.xp||0)+50;hjSave();
  coSay(`${stT(d.ok)} ${stT(['Neuer Trainer: {n}.','New trainer: {n}.']).replace('{n}',nw.n)}`,'praise',[{t:stT(['{n} als Trainer wählen','Choose {n} as trainer']).replace('{n}',nw.n),pri:true,f:()=>{CO.id=d.id;CO.on=true;ls.set('ot-coach',d.id);ls.set('ot-coach-on','1');coSay(stT(['{n} schaut dir ab jetzt über die Schulter.','{n} is watching over your shoulder from now on.']).replace('{n}',nw.n),'',[],{force:true});coMenu()}}],{force:true});
  try{hjToast(stT(['Prüfung bestanden: {n} ist dein neuer Trainer','Exam passed: {n} is your new trainer']).replace('{n}',nw.n),50)}catch(e){stErr(e)}return}
 if(ok)T.part++;hjSave();
 const again={t:stT(['Nochmal antreten','Try again']),pri:true,f:()=>exStart(d.id)},prep=d.prep?[{t:stT(['Vorbereiten','Prepare']),f:()=>guard(()=>setView(d.prep))}]:[];
 const msg=ok?(T.part>=3?stT(['Den Teil hast du gemeistert, nur der Sieg fehlt. Beim nächsten Mal reicht mir auch ein Remis.','You’ve mastered that part, only the win is missing. Next time a draw is enough for me.']):stT(['Fast! Den Aspekt hast du erfüllt – jetzt fehlt nur noch der Sieg.','Almost! You met the requirement – now only the win is missing.']))
  :won?stT(['Gewonnen, ja – aber nicht so, wie ich es verlangt habe: {a}','You won, yes – but not the way I asked: {a}']).replace('{a}',stT(d.r)):stT(['Diesmal nicht. Schau dir die Partie an und versuch es nochmal.','Not this time. Look at the game and try again.']);
 coSay(msg,'',[again,...prep],{force:true})}
/* Trainerliste: gesperrte Trainer zeigen die Prüfung, sobald das Reise-Tor offen ist */
{const r0=renderCoaches;renderCoaches=function(){const r=r0.apply(this,arguments);try{exCoachList()}catch(e){stErr(e)}return r}}
function exCoachList(){
 const el=$('colist');if(!el)return;
 EX_CHAIN.forEach(d=>{if(!exReady(d.id))return;const i=COACHES.findIndex(c=>c.id==d.id),row=el.children[i];if(!row)return;const tries=exTries(d.id),old=exCo(d.by);
  row.classList.remove('lockd');row.classList.add('exready');const box=document.createElement('div');box.className='exbox';
  box.innerHTML=`<p><b>${esc(stT(['Prüfung bei {n}','Exam with {n}']).replace('{n}',old.n))}</b></p><p>${esc(T('learn.'+({erna:'save',theo:'promote',fridolin:'ask',irina:'defend'})[d.id]))}</p><details><summary>${esc(T('learn.duel'))} · ${esc(stT(d.t))}</summary><p>${esc(stT(d.r))}</p></details>${tries.n?`<small>${esc(stT(['Versuche: {n}','Attempts: {n}']).replace('{n}',tries.n))}</small>`:''}<div class="cobtns"><button class="btn pri" data-study>${esc(T('learn.test'))}</button><button class="btn" data-ex="${d.id}">${esc(T('learn.duel'))}</button></div>`;
  row.appendChild(box);box.querySelector('[data-study]').onclick=e=>{e.stopPropagation();closeCoaches();studyStart(d.id)};box.querySelector('[data-ex]').onclick=e=>{e.stopPropagation();closeCoaches();exStart(d.id)}})}
/* Hinweis, sobald eine Prüfung neu möglich ist */
{const s0=hjSave;hjSave=function(){const r=s0.apply(this,arguments);try{exAnnounce()}catch(e){stErr(e)}return r}}
function exAnnounce(){const E=exState();EX_CHAIN.forEach(d=>{if(exReady(d.id)&&!(E.ann||{})[d.id]){E.ann=E.ann||{};E.ann[d.id]=1;const old=exCo(d.by),nw=exCo(d.id);
 try{hjToast(stT(['{a} wartet auf dich – erst nach der Prüfung bei {b}. Trainer → {a}.','{a} is waiting for you – after the exam with {b}. Trainer → {a}.']).replace(/\{a\}/g,nw.n).replace('{b}',old.n))}catch(e){stErr(e)}}})}
{const t0=hjLockTx;hjLockTx=function(id){try{if(exReady(id))return stT(['Erst nach der Prüfung bei {n}','Only after the exam with {n}']).replace('{n}',exCo(exDef(id).by).n)}catch(e){stErr(e)}return t0.apply(this,arguments)}}
/* ================= Vorgabe-Treppe und Lernpartie gegen starke Gegner =================
   Ist ein Gegner deutlich stärker (≥ 150 über deiner Elo), bietet seine Karte unter „Spielen“ eine Treppe an:
   er spielt ohne Springer → ohne zwei Bauern → ohne f-Bauern → voll. Jede gewonnene Stufe wird gemerkt (HJ.s.odds).
   Vorgabe-Partien zählen nicht für die Elo. Lernpartie: Der Trainer bietet nach Fehlern das Zurücknehmen an;
   je öfter du sie gegen diesen Gegner spielst, desto seltener (nur noch größere Fehler). */
const ODDS=[
 {k:'n',sq:['b1','b8'],t:['ohne Springer','without a knight']},
 {k:'pp',sq:['c2','f2','c7','f7'],t:['ohne zwei Bauern','without two pawns']},
 {k:'p',sq:['f2','f7'],t:['ohne f-Bauern','without the f-pawn']}];
const oddsOf=k=>ODDS.find(o=>o.k==k);
function oddsFen(k,bot){const o=oddsOf(k),g=new Chess();o.sq.forEach(q=>{const p=g.get(q);if(p&&p.color==bot)g.remove(q)});
 const f=g.fen().split(' ');if(k=='n'){/* Rochade bleibt erlaubt */}return f.join(' ')}
const oddsDone=id=>((HJ.s&&HJ.s.odds)||{})[id]||0;   /* Anzahl geschaffter Stufen von oben (0…3) */
const oddsShow=c=>!!c&&!c.bot&&!String(c.id).startsWith('ex_')&&(c.elo||0)>=((HJ.s&&HJ.s.elo)||800)+150;
const VG={odds:null,learn:false,lp:null};
/* Karte unter „Spielen“ um die Treppe ergänzen */
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{vgCard()}catch(e){stErr(e)}return r}}
function vgCard(){
 const el=$('scur');if(!el||!chosen())return;const c=curChar();if(!oddsShow(c))return;const done=oddsDone(c.id);
 const chip=(k,t,i)=>`<button type="button" class="chip${i<done?' done':''}" data-vg="${k}">${i<done?icon('check')+' ':''}${esc(t)}</button>`;
 const h=`<div class="vgbox"><div class="gplayers">${esc(stT(['Schritt für Schritt gegen {n}','Step by step against {n}']).replace('{n}',c.n))}</div>
  <p class="hint">${esc(stT(['{n} gibt dir eine Vorgabe. Gewinn eine Stufe, dann nimm die nächste. Diese Partien zählen nicht für die Elo.','{n} gives you odds. Win a step, then take the next one. These games don’t count for Elo.']).replace('{n}',c.n))}</p>
  <div class="mgchips">${ODDS.map((o,i)=>chip(o.k,stT(o.t),i)).join('')}<button type="button" class="chip" data-vg="learn">${icon('book')} ${esc(stT(['Lernpartie','Learning game']))}</button></div></div>`;
 el.insertAdjacentHTML('beforeend',h);
 el.querySelectorAll('[data-vg]').forEach(b=>b.onclick=()=>{const k=b.dataset.vg;if(k=='learn'){VG.learn=true;VG.odds=null}else{VG.odds=k;VG.learn=false}VG.t=Date.now();newBotGame(c)})}
/* Partie mit Vorgabe/Lernpartie starten */
{const s0=setMode;setMode=function(m){vgRestore();const r=s0.apply(this,arguments);try{vgApply(m)}catch(e){stErr(e)}return r}}
function vgApply(m){
 if(m!='play'||view!='spiel'||!game||Date.now()-(VG.t||0)>120000){VG.odds=null;VG.learn=false;return}const c=curChar();
 if(VG.odds){const k=VG.odds;VG.odds=null;const f=oddsFen(k,side=='w'?'b':'w');game.load(f);game.__start=f;game.__odds=k;game.__elo=1;game.__archive=null;prevKey=null;
  SP.say=stT(['Heute spiele ich {o}. Zeig mir, dass du den Vorteil nutzen kannst.','Today I’m playing {o}. Show me you can use the advantage.']).replace('{o}',stT(oddsOf(k).t));draw()}
 if(VG.learn){VG.learn=false;const S=HJ.s;S.lp=S.lp||{};const n=S.lp[c.id]||0,co=coach();
  VG.lp={id:co.id,take:co.take,crit:co.crit,on:CO.on};co.take=true;co.crit=[.12,.2,.3][Math.min(n,2)];CO.on=true;game.__learn=1;
  coSay(stT(['Lernpartie: Wenn dir ein Fehler passiert, halte ich an und du darfst zurücknehmen.','Learning game: if you make a mistake, I’ll stop and you may take it back.']),'',[],{force:true});draw()}}
function vgRestore(){const L=VG.lp;if(!L)return;const co=COACHES.find(x=>x.id==L.id);if(co){co.take=L.take;co.crit=L.crit}CO.on=L.on;VG.lp=null}
/* Ergebnis merken */
{const ce=coEnd;coEnd=function(){const g=game,r=ce.apply(this,arguments);try{vgAfter(g)}catch(e){stErr(e)}return r}}
function vgAfter(g){
 if(!g||view!='spiel')return;const c=curChar(),res=hjEloRes();if(!res)return;const won=res==(side=='w'?'1-0':'0-1');
 if(g.__learn){HJ.s.lp=HJ.s.lp||{};HJ.s.lp[c.id]=(HJ.s.lp[c.id]||0)+1;vgRestore();hjSave()}
 if(g.__odds&&won){const i=ODDS.findIndex(o=>o.k==g.__odds),S=HJ.s;S.odds=S.odds||{};if(i+1>(S.odds[c.id]||0)){S.odds[c.id]=i+1;S.xp=(S.xp||0)+15;hjSave();
   const nx=ODDS[i+1];try{hjToast(nx?stT(['Stufe geschafft! Nächste: {n} {o}.','Step done! Next: {n} {o}.']).replace('{n}',c.n).replace('{o}',stT(nx.t)):stT(['Treppe geschafft! Jetzt {n} ohne Vorgabe.','Staircase done! Now {n} without odds.']).replace('{n}',c.n),15)}catch(e){stErr(e)}
   try{renderChars()}catch(e){stErr(e)}}}}
/* ================= Rivalen kehren zurück =================
   Wen du in der Geschichte besiegt hast, der übt weiter: 7 Tage nach deinem Sieg kommt er zurück –
   jedes Mal 200 Elo stärker (höchstens dreimal). Schlägst du ihn, kommt er nach weiteren 7 Tagen wieder.
   Zustand: HJ.s.riv[id] = {lv: Stufe, next: Zeitpunkt der Rückkehr}. */
const RV_IDS=['lotte','ben','mira','kai','vera'],RV_DAY=864e5,RV_WAIT=7,RV_MAX=3;
const RV={active:null,t:0};
const RV_SAY={lotte:['Ich habe geübt! Diesmal hängt bei mir nichts mehr.','I’ve been practising! Nothing of mine is hanging this time.'],
 ben:['Neue Brücke, neue Gambits. Diesmal falle ich nicht selbst hinein.','New bridge, new gambits. This time I won’t fall into them myself.'],
 mira:['Ich hatte Zeit. Viel Zeit. Meine Festung hat jetzt eine zweite Mauer.','I had time. Lots of time. My fortress has a second wall now.'],
 kai:['Der Blitz schlägt zweimal ein. Bist du bereit?','Lightning strikes twice. Are you ready?'],
 vera:['Ich bin den Weg noch einmal gegangen – langsamer, genauer.','I walked the road once more – slower, more precisely.']};
function rvState(){const S=HJ.s||{};S.riv=S.riv||{};return S.riv}
function rvWins(id){const o=((HJ.s||{}).opp||{})[id];return o?(typeof o.w=='number'?o.w:(o.w?1:0)):0}
/* Wer ist gerade zurück? */
function rvDue(){const R=rvState(),now=Date.now();
 RV_IDS.forEach(id=>{if(!R[id]&&rvWins(id)>0&&!hjLocked(id))R[id]={lv:0,next:now+RV_WAIT*RV_DAY}});
 return RV_IDS.filter(id=>{const r=R[id];return r&&r.lv<RV_MAX&&now>=r.next&&!hjLocked(id)})}
/* Stärke: +200 je Rückkehr, nur wenn die Herausforderung angenommen wurde */
{const b0=hjBoost;hjBoost=function(id){const b=b0.apply(this,arguments);try{if(RV.active==id){const r=rvState()[id];return b+200*((r?r.lv:0)+1)}}catch(e){stErr(e)}return b}}
function rvChallenge(id){const c=allOpp().find(x=>x.id==id);if(!c)return;RV.active=id;RV.t=Date.now();newBotGame(curChar().id==id?curChar():Object.assign({},c))}
{const s0=setMode;setMode=function(m){const r=s0.apply(this,arguments);try{if(RV.active&&(m!='play'||view!='spiel'||Date.now()-RV.t>120000||!game||curChar().id!=RV.active)){if(m=='play'&&view=='spiel'&&curChar().id!=RV.active)RV.active=null}
  else if(RV.active&&m=='play'&&!(typeof SPV!='undefined'&&SPV.res)){SP.say=stT(RV_SAY[RV.active]);draw()}}catch(e){stErr(e)}return r}}
{const ce=coEnd;coEnd=function(){const r=ce.apply(this,arguments);try{rvAfter()}catch(e){stErr(e)}return r}}
function rvAfter(){
 const id=RV.active;if(!id||view!='spiel'||!game)return;const c=curChar();if(c.id!=id)return;const res=hjEloRes();if(!res)return;RV.active=null;
 if(res==(side=='w'?'1-0':'0-1')){const r=rvState()[id];r.lv++;r.next=Date.now()+RV_WAIT*RV_DAY;HJ.s.xp=(HJ.s.xp||0)+25;hjSave();
  try{hjToast(r.lv<RV_MAX?stT(['Rivale geschlagen! {n} übt weiter und kommt in 7 Tagen zurück.','Rival beaten! {n} keeps practising and returns in 7 days.']).replace('{n}',c.n):stT(['{n} ist endgültig geschlagen – Respekt!','{n} is beaten for good – respect!']).replace('{n}',c.n),25)}catch(e){stErr(e)}
  try{renderChars()}catch(e){stErr(e)}}}
/* Rivalen erscheinen unter „Spielen → Bots“ in der rechten Spalte (spSide, 48-spielauswahl.js) */
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{rvCard()}catch(e){stErr(e)}return r}}
function rvCard(){spSide()}
/* ================= Würfel-Episoden und persönliche Quests (Heute) =================
   Episode des Tages: fünf Würfe aus den Tabellen der Story-Bibel (Ort, Auftraggeber, Problem, Thema, Wendung),
   fest je Tag. Aufgabe: 2 Taktikaufgaben zum Thema; die Wendung erzählt der Trainer am Ende (+20 XP).
   Persönliche Quest der Woche: aus deinem Fehlerprofil (hängende Figuren, verpasste Matts, Endspiel …), 3 Aufgaben (+30 XP).
   Zustand: localStorage ot-epi {d, seq, solved, done} und ot-quest {w, seq, solved, done}. */
const EP_T={
 ort:[['im Wirtshaus','at the inn'],['an der Brücke','at the bridge'],['im Festungshof','in the fortress yard'],['am Donnerpass','at Thunder Pass'],['in der Bibliothek','in the library'],['an der Pappelallee','on the poplar avenue']],
 wer:['lotte','ben','mira','kai','fridolin','vera'],
 prob:[['Ein Brett ist verschwunden.','A board has gone missing.'],['Jemand blockiert den Weg.','Someone is blocking the way.'],['Es gibt Streit um eine Regel.','There is an argument about a rule.'],['Ein Sturm zieht auf.','A storm is coming.'],['Ein Buch hat leere Seiten.','A book has empty pages.'],['Die Karte stimmt nicht.','The map is wrong.']],
 th:['fork','pin','promotion','mateIn2','opening','endgame'],
 wend:[['Der Dieb war ein Rabe – er mag glänzende Figuren.','The thief was a raven – it likes shiny pieces.'],['Der Gegner war ein alter Freund.','The opponent was an old friend.'],['Am Ende hatten beide recht.','In the end both were right.'],['Es war nur ein Test – und du hast bestanden.','It was only a test – and you passed.'],['Die Lösung stand die ganze Zeit am Rand.','The answer was in the margin all along.'],['Der Umweg war kürzer.','The detour was shorter.']]};
function epRolls(seed){let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const r=[];for(let i=0;i<5;i++){h=(h*1103515245+12345)>>>0;r.push((h>>>16)%6)}return r}
function epName(id){const c=CHARS.find(x=>x.id==id)||COACHES.find(x=>x.id==id);let n=c?c.n:id;try{n=trS(n)||n}catch(e){}return n}
function epToday(){const d=hjToday(),[a,b,c,t,w]=epRolls('ep'+d);return{d,ort:EP_T.ort[a],wer:EP_T.wer[b],prob:EP_T.prob[c],th:EP_T.th[t],wend:EP_T.wend[w]}}
function epWeek(){const n=new Date(),j=new Date(n.getFullYear(),0,1);return n.getFullYear()+'-'+Math.ceil(((n-j)/864e5+j.getDay()+1)/7)}
/* Persönliche Quest aus dem Fehlerprofil */
function qWeak(){const m={hang:0,mate:0,mated:0},ph={o:0,m:0,e:0};
 try{(TV.data&&TV.data.games||[]).forEach(g=>{const s=g.summary;if(!s)return;if(s.mot)Object.keys(m).forEach(k=>m[k]+=s.mot[k]||0);if(s.ph)Object.keys(ph).forEach(k=>ph[k]+=(s.ph[k]||[0])[0]||0)})}catch(e){stErr(e)}
 const top=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
 if(top&&top[1]>=2)return top[0]=='hang'?{k:'hang',who:'erna',th:'hangingPiece'}:top[0]=='mate'?{k:'mate',who:'kai',th:'mateIn2'}:{k:'mated',who:'theo',th:'defensiveMove'};
 if(ph.e>ph.m&&ph.e>ph.o&&ph.e>=2)return{k:'end',who:'irina',th:'endgame'};
 return null}
const Q_TX={hang:[['Erna braucht Hilfe: „Meine Läufer stehen immer allein.“ Finde, was ungedeckt steht.','Erna needs help: “My bishops always stand alone.” Find what is unprotected.'],'erna'],
 mate:[['Kai wettet am Donnerpass: Findest du das Matt schneller als er?','Kai bets at Thunder Pass: can you find the mate faster than him?'],'kai'],
 mated:[['Theo sagt: „Du wirst zu oft überrascht.“ Finde die beste Verteidigung.','Theo says: “You get surprised too often.” Find the best defence.'],'theo'],
 end:[['Irina: „Wer die Brücke nicht bauen kann, kommt nicht nach oben.“ Endspielaufgaben.','Irina: “Whoever cannot build the bridge will not reach the top.” Endgame puzzles.'],'irina']};
function epLoad(k,key,init){let o=null;try{o=JSON.parse(ls.get(k,'null'))}catch(e){}if(!o||o.key!==key){o=Object.assign({key,seq:tdEvents().seq,solved:0,done:false},init||{});ls.set(k,JSON.stringify(o))}return o}
function epCount(o,th,target,k,xp,fin){if(o.done)return;const E=tdEvents(),s=new Set(E.items.filter(e=>e.seq>o.seq&&e.kind==='tac'&&(e.themes||[]).includes(th)).map(e=>e.puzzle||e.seq));o.solved=Math.max(o.solved,s.size);
 if(o.solved>=target){o.done=true;HJ.s.xp=(HJ.s.xp||0)+xp;try{hjSave()}catch(e){stErr(e)}try{fin()}catch(e){stErr(e)}}ls.set(k,JSON.stringify(o))}
function epTasks(){
 const out=[],E=epToday(),o=epLoad('ot-epi',E.d);
 epCount(o,E.th,2,'ot-epi',20,()=>hjToast(`${stT(E.wend)} ${stT(['Episode geschafft!','Episode done!'])}`,20));
 out.push({ic:'map',done:o.done,t:stT(['Episode: {n} {o}','Episode: {n} {o}']).replace('{n}',epName(E.wer)).replace('{o}',stT(E.ort)),
  s:`${stT(E.prob)} ${stT(['2 Aufgaben: {t}','2 puzzles: {t}']).replace('{t}',tvTheme(E.th))}${o.solved?' · '+stT(['Gelöst: {n} von {m}','Solved: {n} of {m}']).replace('{n}',Math.min(o.solved,2)).replace('{m}',2):''}`,
  f:stT(['{n} hat ein Problem: {p}','{n} has a problem: {p}']).replace('{n}',epName(E.wer)).replace('{p}',stT(E.prob)),go:()=>tvGo('tac:'+E.th)});
 const W=qWeak();if(W){const q=epLoad('ot-quest',epWeek()+':'+W.k);
  epCount(q,W.th,3,'ot-quest',30,()=>hjToast(stT(['Persönliche Quest geschafft!','Personal quest done!']),30));
  out.push({ic:'tac',done:q.done,t:stT(['Deine Quest der Woche','Your quest of the week']),s:`${stT(Q_TX[W.k][0])}${q.solved?' · '+stT(['Gelöst: {n} von {m}','Solved: {n} of {m}']).replace('{n}',Math.min(q.solved,3)).replace('{m}',3):''}`,go:()=>tvGo('tac:'+W.th)})}
 return out}
/* ================= Spielen: Auswahl ohne Brett, Schnellstart, gemeinsame Einrichtung =================
   „Spielen“ öffnet zuerst die Auswahl (body.spsel, kein Brett). Erst Start, Fortsetzen oder eine
   konkrete Freundespartie zeigen #board. Ein gespeicherter Botstand (ot-spsave) wird beim Anzeigen
   nur gelesen; ersetzt wird er erst nach Bestätigung („Partie ersetzen“) und erfolgreichem Start. */
const SPV={sel:true,d:null,grp:'reise',tab:'list',y:0,focus:0};
function spS(de,en,o){let s=stT([de,en]);if(o)for(const k in o)s=s.split('{'+k+'}').join(o[k]);return s}
function spRaw(){try{const R=JSON.parse(ls.get('ot-spsave','')||'null');if(!R||!R.m||!R.m.length||Date.now()-R.ts>14*864e5)return null;return R}catch(e){return null}}
function spOpp(id){return id?allOpp().find(c=>c.id==id):null}
function spOk(c){return!!c&&(!c.bot||c.status=='ready')&&!hjLocked(c.id)}
function spPlace(c){const ch=HCH.find(x=>x.boss==c.id);if(ch&&ch.id=='dorf')return stT(['Bauernhain','Pawnhollow']);return ch?HL(ch,'t'):(c.sub||'')}
function spElo(c){return c&&c.elo?Number(c.elo).toLocaleString(LANG||'de')+' Elo':''}
function spColTx(c){return c=='b'?stT(['Schwarz','Black']):c=='r'?stT(['Zufall','Random']):stT(['Weiß','White'])}
function spTcTx(tc){return!tc||tc=='off'?spS('ohne Uhr','no clock'):tc}
function spTcHint(tc){if(!tc||tc=='off')return spS('Ohne Uhr – du hast so viel Zeit, wie du brauchst.','No clock – take as much time as you need.');const[m,s]=tc.split('+');return spS('{m} Minuten plus {s} Sekunden je Zug','{m} minutes plus {s} seconds per move',{m,s})}
function spCand(){if(chosen())return curChar();const L=allOpp();return L.find(c=>c.id=='lotte'&&spOk(c))||L.find(spOk)||null}
function spAv(c,big){return`<span class="oav${big?' big':''}"${hjAv(c.id)}>${esc(c.e)}</span>`}
function spRvBonus(id){try{const r=rvState()[id];return 200*((r?r.lv:0)+1)}catch(e){return 200}}

/* Belegte Einordnung des Gegners: eigene Bilanz, sonst Vergleich mit der eigenen Wertung, sonst nichts. */
function spRec(c){
 if(!c)return''
 const r=(SP.rec||{})[c.bot?c.n+'-Bot':c.n],n=r?r.w+r.d+r.l:0
 let t=''
 if(n)t=T('sp.rec',{n:c.n,w:r.w,d:r.d,l:r.l})
 else{let me=null;try{me=hjRating()}catch(e){stErr(e)}
  if(me&&c.elo){const d=c.elo-me,o={n:c.n,r:Number(me).toLocaleString(LANG||'de')};t=T(d>150?'sp.cmp.up':d<-150?'sp.cmp.down':'sp.cmp.even',o)}}
 return t?`<p class="hint sprec" id="sprec">${esc(t)}</p>`:''
}
/* Erste Karte: laufende Partie fortsetzen oder Schnellstart gegen den benannten Gegner */
function spInvitation(c){
 if(!c||c.bot||c.custom||!FX_ID.includes(c.id)||CUST[c.id]?.say?.start?.length)return ''
 return '<p class="spInvitation"><q>'+esc(T('invite.'+c.id))+'</q></p>'
}
function spCard(){
 const R=spRaw(),rc=R&&spOpp(R.c);
 if(R&&spOk(rc)){
  const n=R.m.length,mine=(n%2==0?'w':'b')==R.side,mv=Math.floor(n/2)+1,left=R.tc&&R.tc!='off'&&R.ck&&R.ck[R.side]!=null?ckFmt(R.ck[R.side]):'';
  return`<div class="spch">${icon('undo')}<h3>${esc(spS('Laufende Partie','Game in progress'))}</h3></div>`+
   `<div class="ocur">${spAv(rc,1)}<div class="sptx"><b class="spn">${esc(rc.n)}</b><small>${esc(mine?stT(['Du bist am Zug','Your move']):spS('{n} ist am Zug','{n} to move',{n:rc.n}))} · ${esc(spS('{n}. Zug','move {n}',{n:mv}))}</small><small>${esc(spColTx(R.side))}${left?' · '+esc(spS('{t} verbleibend','{t} left',{t:left})):''}</small></div></div>`+
   `<div class="spbtns"><button class="btn pri" data-sp="resume">${esc(spS('Partie fortsetzen','Resume your game'))}</button><button class="btn" data-sp="setup">${esc(spS('Neue Partie einrichten','Set up a new game'))}</button></div>`}
 const c=spCand();
 if(!c)return`<div class="spch">${icon('swords')}<h3>${esc(stT(['Neue Partie','New game']))}</h3></div><p class="hint">${esc(spS('Gerade ist kein Gegner spielbereit. Auf der Reise triffst du die ersten.','No opponent is ready right now. You will meet the first ones on the journey.'))}</p><div class="spbtns"><button class="btn pri" data-sp="reise">${esc(spS('Zur Reise','To the journey'))}</button></div>`;
 const col=ls.get('ot-ngcol','w'),pl=spPlace(c);
 return`<div class="spch">${icon('swords')}<h3>${esc(stT(['Neue Partie','New game']))}</h3></div>`+
  `<div class="ocur">${spAv(c,1)}<div class="sptx"><b class="spn">${esc(c.n)}</b><small>${esc([spElo(c),pl].filter(Boolean).join(' · '))}</small><small>${esc(spColTx(col))} · ${esc(spTcTx(CK.tc))}</small></div></div>`+
  spInvitation(c)+spRec(c)+
  `<div class="spbtns"><button class="btn pri" data-sp="quick" data-spc="${esc(c.id)}">${esc(spS('Gegen {n} spielen','Play {n}',{n:c.n}))}</button><button class="btn" data-sp="setup">${esc(spS('Gegner, Farbe und Zeit wählen','Choose opponent, colour and time'))}</button></div>`}
/* Kompakte Gegnerzeile neben dem Brett (Trainerwahl #corow hängt coPlace() an) */
function spMini(c){if(!c)return'';const res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,10);
 // Name und Stärke stehen bereits in der Gegnerzeile über dem Brett und in der Sprechblase: hier nur die eigene Funktion (bisherige Ergebnisse).
 return res.length?`<div class="rres">${esc(stT(['Deine Partien:','Your games:']))} ${res.map(chkDot).join('')}</div>`:''}

/* Gemeinsame Einrichtung: Gegner, Farbe, Bedenkzeit */
function spLists(){const all=gegnerList();
 const R=G_REISE.map(id=>all.find(c=>c.id==id)||CHARS.find(c=>c.id==id)).filter(c=>c&&(!c.hid||!hjLocked(c.id))&&!(c.id=='frost'&&typeof HJ_SEASON=='function'&&!HJ_SEASON()));
 return{reise:R.filter(c=>!hjLocked(c.id)).concat(R.filter(c=>hjLocked(c.id))),spezial:all.filter(c=>!G_REISE.includes(c.id)&&!c.hid)}}
function spRow(c,cur){
 if(hjLocked(c.id))return`<div class="trow sprow lockd" aria-disabled="true"><span class="oav">${icon('lock')}</span><span class="tgh"><b>${esc(c.n)}</b><small>${esc(spS('Gesperrt','Locked'))} · ${esc(String(hjLockTx(c.id)).replace(/^🔒\s*/,''))}</small></span></div>`;
 const busy=c.bot&&c.status!='ready',on=c.id==cur;
 return`<button type="button" class="trow sprow${on?' on':''}" data-spc="${esc(c.id)}" aria-pressed="${on}"${busy?' disabled':''}>${spAv(c)}<span class="tgh"><b>${esc(c.n)}</b><small>${busy?esc(c.status=='error'?(c.msg||spS('Fehler beim Bauen','Build failed')):(c.msg||spS('Wird noch gebaut …','Still being built …'))):esc([spPlace(c),spElo(c)].filter(Boolean).join(' · '))}</small></span>${on?icon('check','spok'):''}</button>`}
function spSetupHTML(){const d=SPV.d,c=spOpp(d.c),L=spLists(),list=L[SPV.grp];
 const cfg=c?`<div class="gcard spcfg"><div class="ocur">${spAv(c,1)}<div class="sptx"><h3 class="spn" id="spcfgh" tabindex="-1">${esc(c.n)}</h3><small>${esc([spElo(c),spPlace(c)].filter(Boolean).join(' · '))}</small></div></div>`+
  (d.rv?'':spInvitation(c))+spRec(c)+
  (d.rv?`<p class="hint sprv">${icon('swords')} ${esc(spS('Rivalenbonus: +{e} Elo, gilt ab dem Start','Rival bonus: +{e} Elo, applies once you start',{e:spRvBonus(c.id)}))}</p>`:'')+
  `<p class="ngl">${esc(stT(['Deine Farbe','Your colour']))}</p><div class="seg ngseg" role="group" aria-label="${esc(stT(['Deine Farbe','Your colour']))}">${['w','r','b'].map(k=>`<button type="button" data-spcol="${k}" aria-pressed="${d.col==k}"${d.col==k?' class="on"':''}>${esc(spColTx(k))}</button>`).join('')}</div>`+
  `<p class="ngl">${esc(stT(['Bedenkzeit','Time control']))}</p><div class="seg ngseg" role="group" aria-label="${esc(stT(['Bedenkzeit','Time control']))}">${['off','5+3','10+5','15+10'].map(k=>`<button type="button" data-sptc="${k}" aria-pressed="${d.tc==k}"${d.tc==k?' class="on"':''}>${esc(k=='off'?stT(['Ohne','None']):k)}</button>`).join('')}</div>`+
  `<p class="hint">${esc(spTcHint(d.tc))}</p><button type="button" class="btn pri" data-sp="go"${spOk(c)?'':' disabled'}>${esc(spS('Gegen {n} spielen','Play {n}',{n:c.n}))}</button></div>`
  :`<div class="gcard spcfg"><h3 class="spn" id="spcfgh" tabindex="-1">${esc(stT(['Gegner wählen','Choose opponent']))}</h3></div>`;
 const rows=list.length?`<div class="tbox">${list.map(x=>spRow(x,d.c)).join('')}</div>`:`<p class="hint">${esc(spS('Eigene Gegner und Nachbauten echter Spieler erstellst du unter Trainieren → Gegner-Vorbereitung.','Create your own opponents and rebuilds of real players under Train → Opponent prep.'))}</p>`;
 return`<div class="spset">${cfg}<div class="splist"><h3 class="sph3">${esc(stT(['Gegner wählen','Choose opponent']))}</h3><div class="seg tabs" role="group">${['reise','spezial'].map(k=>`<button type="button" data-spg="${k}" aria-pressed="${SPV.grp==k}"${SPV.grp==k?' class="on"':''}>${esc(k=='reise'?stT(['Reise','Journey']):stT(['Spezial','Special']))}</button>`).join('')}</div>${rows}</div></div>`}
function spSetup(id,o){const c=spOpp(id)||spCand();SPV.d={c:c?c.id:null,col:ls.get('ot-ngcol','w'),tc:CK.tc,rv:!!(o&&o.rv)};SPV.grp=c&&!G_REISE.includes(c.id)?'spezial':'reise';SPV.focus=1;spRender();window.scrollTo(0,0)}
function spSetupClose(){SPV.d=null;SPV.focus=0;spRender();try{$('sph').focus()}catch(e){stErr(e)}}

/* Auswahl darstellen */
function spRender(){if(view!='spiel')return;renderChars()}
function spPaint(){const el=$('scur'),st=$('spsetup');if(!el||!st)return;try{spSide()}catch(e){stErr(e)}
 if(!SPV.sel){el.innerHTML=spMini(chosen()?curChar():null);st.classList.add('hide');st.innerHTML='';el.classList.remove('hide');$('spsetx').classList.add('hide');return}
 const setup=!!SPV.d;el.classList.toggle('hide',setup);st.classList.toggle('hide',!setup);$('spsetx').classList.toggle('hide',!setup);$('so-list').classList.toggle('spsetting',setup);
 if(setup){st.innerHTML=spSetupHTML();spBindSetup(st)}else{st.innerHTML='';el.innerHTML=spCard();spBindCard(el)}}
function spBindCard(el){el.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const k=b.dataset.sp;
 if(k=='resume')spResume();else if(k=='setup')spSetup(null);else if(k=='reise')goTab('held');
 else if(k=='quick'){const c=spOpp(b.dataset.spc);if(spOk(c))spGuard(()=>spStart(c,ls.get('ot-ngcol','w'),CK.tc,false))}})}
function spBindSetup(st){const d=SPV.d,keep=a=>{spRender();const x=$('spsetup').querySelector(a);if(x)x.focus()};
 st.querySelectorAll('[data-spcol]').forEach(b=>b.onclick=()=>{d.col=b.dataset.spcol;keep(`[data-spcol="${d.col}"]`)});
 st.querySelectorAll('[data-sptc]').forEach(b=>b.onclick=()=>{d.tc=b.dataset.sptc;keep(`[data-sptc="${d.tc}"]`)});
 st.querySelectorAll('[data-spg]').forEach(b=>b.onclick=()=>{SPV.grp=b.dataset.spg;keep(`[data-spg="${SPV.grp}"]`)});
 st.querySelectorAll('[data-spc]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const id=b.dataset.spc;if(id!=d.c){d.c=id;d.rv=false}spRender();
  const h=$('spcfgh');if(h&&window.matchMedia&&window.matchMedia('(max-width:780px)').matches){h.focus({preventScroll:true});h.scrollIntoView({block:'center'})}else{const x=$('spsetup').querySelector(`[data-spc="${id}"]`);if(x)x.focus()}});
 const go=st.querySelector('[data-sp="go"]');if(go)go.onclick=()=>{const c=spOpp(d.c);if(!spOk(c)||go.disabled)return;spGuard(()=>spStart(c,d.col,d.tc,d.rv))};
 if(SPV.focus){SPV.focus=0;const h=$('spcfgh');if(h)h.focus({preventScroll:true})}}

/* Schutz laufender Partien: erst nach „Partie ersetzen“ starten */
function spGuard(fn){const R=spRaw();if(!R){fn();return}
 const c=spOpp(R.c),w=hjModal('spmod',esc(spS('Laufende Partie ersetzen?','Replace the game in progress?')),
  `<p>${esc(spS('Du spielst noch gegen {n}. Wenn du neu startest, geht diese Partie verloren.','You are still playing {n}. If you start again, that game will be lost.',{n:c?c.n:stT(['deinen Gegner','your opponent'])}))}</p><div class="spbtns"><button type="button" class="btn" data-spno="1">${esc(stT(['Zurück','Back']))}</button><button type="button" class="btn pri" data-spyes="1">${esc(spS('Partie ersetzen','Replace game'))}</button></div>`);
 const close=()=>w.__close();
 w.querySelector('[data-spno]').onclick=close;
 w.querySelector('[data-spyes]').onclick=e=>{const b=e.currentTarget;if(b.disabled)return;b.disabled=true;close();fn()};
 setTimeout(()=>{const b=w.querySelector('[data-spno]');if(b)b.focus()},0)}

/* Start, Fortsetzen, Rückweg */
function spStart(c,col,tc,rv){
 ls.set('ot-ngcol',col);CK.tc=tc;ls.set('ot-tc',tc);SP.c=c.id;ls.set('ot-char',c.id);side=col=='r'?(Math.random()<.5?'w':'b'):col;SP.resume=null;SP.startMoves=null;SPV.d=null;
 try{if(rv){RV.active=c.id;RV.t=Date.now()}else RV.active=null}catch(e){stErr(e)}
 SPV.y=window.scrollY||0;setMode('play',true);window.scrollTo(0,0)}
function spResume(){const R=spRaw(),c=R&&spOpp(R.c);if(!spOk(c))return;
 SP.c=R.c;ls.set('ot-char',R.c);side=R.side;if(R.tc)CK.tc=R.tc;SP.resume=R;SP.startMoves=null;
 try{if(R.rv){RV.active=R.c;RV.t=Date.now()}else RV.active=null}catch(e){stErr(e)}
 SPV.y=window.scrollY||0;SPV.res=true;try{setMode('play',true)}finally{SPV.res=false}window.scrollTo(0,0)}
function spSelEnter(tab){
 if(view=='spiel'&&!SPV.sel&&mode=='play'&&game&&game.history().length){try{if(CK.run){CK.t[CK.run]=ckLeft(CK.run);CK.run=null}spSave()}catch(e){stErr(e)}}
 if(mode=='match')try{mtStop()}catch(e){stErr(e)}
 reqId++;thinking=false;busy=false;if(CK.iv){clearInterval(CK.iv);CK.iv=null}CK.run=null;
 SPV.sel=true;if(tab)SPV.tab=tab;oTab('spiel',SPV.tab);spSync();renderChars()}
function spBack(){const tab=mode=='match'?'friends':SPV.tab,y=SPV.y;spSelEnter(tab);try{$('sph').focus({preventScroll:true})}catch(e){stErr(e)}window.scrollTo(0,y)}
function spSync(){const sp=view=='spiel',sel=sp&&SPV.sel;document.body.classList.toggle('spsel',sel);
 $('spcrumb').classList.toggle('hide',!sp||SPV.sel);
 if(sp){$('sphead').classList.toggle('hide',!sel);$('sotabs').classList.toggle('hide',!sel);
  if(!sel){$('so-list').classList.toggle('hide',mode=='match');$('so-friends').classList.toggle('hide',mode!='match');$('so-live').classList.add('hide');$('so-add').classList.add('hide')}}
 try{syncTopAction()}catch(e){stErr(e)}}
$('spback').onclick=spBack;$('spsetx').onclick=spSetupClose;

/* Einhängen: Brett nur nach Start; Uhr ruht in der Auswahl; Rivalen öffnen die Einrichtung */
{const s0=setMode;setMode=function(m){if(view=='spiel'&&m=='play')SPV.sel=false;const r=s0.apply(this,arguments);try{if(view=='spiel'){spSync();spPaint();coPlace()}}catch(e){stErr(e)}return r}}
{const e0=extEnter;extEnter=function(m){if(view=='spiel')SPV.sel=false;const r=e0.apply(this,arguments);try{if(view=='spiel')spSync()}catch(e){stErr(e)}return r}}
{const k0=ckOn;ckOn=function(){return!(view=='spiel'&&SPV.sel)&&k0()}}
{const o0=oTab;oTab=function(ctx,t){const r=o0.apply(this,arguments);try{if(ctx=='spiel'&&view=='spiel'){if(SPV.sel)SPV.tab=t;spSync()}}catch(e){stErr(e)}return r}}
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{if(view=='spiel'){spPaint();if(SPV.sel&&!SPV.d&&!spRaw())vgCard();coPlace()}}catch(e){stErr(e)}return r}}
rvChallenge=function(id){if(!allOpp().some(x=>x.id==id))return;if(view!='spiel')goTab('spielen');spSetup(id,{rv:1})};
{const v0=setView0;setView0=function(v){const r=v0.apply(this,arguments);try{if(view!='spiel')spSync()}catch(e){stErr(e)}return r}}
/* Rechte Spalte der Spielauswahl: fällige Rivalen und „Zuletzt gespielt“ (aus SP.recent, kein eigener Speicher) */
function spRecent(skip){const L=allOpp();return(SP.recent||[]).map(k=>L.find(c=>(c.bot?c.n+'-Bot':c.n)==k)).filter((c,i,a)=>c&&spOk(c)&&!skip.includes(c.id)&&a.indexOf(c)==i).slice(0,2)}
function spSide(){const host=$('so-list');if(!host)return;const old=$('spside');if(old)old.remove();
 if(view!='spiel'||!SPV.sel||SPV.d)return;
 const L=allOpp(),R=rvState(),due=rvDue().filter(id=>spOk(L.find(x=>x.id==id)));
 const r=spRaw(),cur=r&&spOk(spOpp(r.c))?r.c:(spCand()||{}).id,rec=spRecent([cur].concat(due));
 if(!due.length&&!rec.length)return;
 const n=x=>Number(x).toLocaleString(LANG||'de');
 let h='';
 if(due.length)h+=`<section class="spsec"><h3 class="sph3">${icon('swords')} ${esc(stT(['Rivalen sind zurück','Rivals are back']))}</h3><div class="tbox">`+due.map(id=>{const c=L.find(x=>x.id==id),b=200*((R[id].lv||0)+1);
  return`<button type="button" class="trow sprow" data-sprv="${esc(id)}">${spAv(c)}<span class="tgh"><b>${esc(spS('Revanche mit {n}','Rematch with {n}',{n:c.n}))}</b><small>${esc(spS('{c} Elo · {b} stärker als sonst','{c} Elo · {b} stronger than usual',{c:n(c.elo+b),b:n(b)}))}</small></span></button>`}).join('')+`</div></section>`;
 if(rec.length)h+=`<section class="spsec"><h3 class="sph3">${esc(spS('Zuletzt gespielt','Recently played'))}</h3><div class="tbox">`+rec.map(c=>`<button type="button" class="trow sprow" data-sprec="${esc(c.id)}">${spAv(c)}<span class="tgh"><b>${esc(c.n)}</b><small>${esc([spPlace(c),spElo(c)].filter(Boolean).join(' · '))}</small></span></button>`).join('')+`</div></section>`;
 $('scur').insertAdjacentHTML('afterend',`<div class="spside" id="spside">${h}</div>`);
 const el=$('spside');el.querySelectorAll('[data-sprv]').forEach(b=>b.onclick=()=>rvChallenge(b.dataset.sprv));el.querySelectorAll('[data-sprec]').forEach(b=>b.onclick=()=>spSetup(b.dataset.sprec));
}
// Lokale Kalendertage als fortlaufende Nummern, auch beim Wechsel der Sommerzeit.
function trainingDay(t){
 const d=new Date(t)
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
function trainingCounts(today,...sources){
 const counts={}
 for(const source of sources)for(const [key,n] of Object.entries(source||{})){
  const day=Number(key)
  if(Number.isInteger(day)&&day>today-365&&day<=today&&Number.isInteger(n)&&n>0)
   counts[day]=Math.max(counts[day]||0,Math.min(n,4))
 }
 return counts
}
function trainingHistory(today){
 const retained={}
 for(const e of [...tdEvents().items,...(HJ.s.eloH||[])]){
  if(!e||!Number.isFinite(e.t)||e.t<(HJ.s.rst||0))continue
  if(e.kind && !(e.kind==='tac'||e.kind==='end'||(e.kind==='opening'&&e.passed)))continue
  const day=trainingDay(e.t)
  retained[day]=(retained[day]||0)+1
 }
 return trainingCounts(today,retained,HJ.s.trainDays)
}
// Vor dem Eintragen ins begrenzte Ereignisprotokoll sichern, damit nichts doppelt zählt.
function trainingRecord(){
 if(!HJ.s)return
 const today=trainingDay(Date.now()),days=trainingHistory(today)
 days[today]=Math.min(4,(days[today]||0)+1)
 HJ.s.trainDays=days
 hjSave()
}
function trainingStreak(days,today){
 let n=0,last=days[today]?today:today-1
 while(days[last-n])n++
 return n
}
function trainingHero(){
 const today=trainingDay(Date.now()),days=trainingHistory(today),n=trainingStreak(days,today)
 const date=i=>new Date(i*86400000)
 const format=opts=>new Intl.DateTimeFormat(LANG,{timeZone:'UTC',...opts})
 const month=format({month:'short'}),weekday=format({weekday:'short'}),full=format({dateStyle:'long'})
 const start=today-364,monday=start-(date(start).getUTCDay()+6)%7
 let weeks='',record=0,run=0
 for(let j=start;j<=today;j++){run=days[j]?run+1:0;record=Math.max(record,run)}
 for(let i=monday;i<=today;i+=7){
  const first=i<=today-14&&date(i+6).getUTCDate()<=7&&date(i+6).getUTCMonth()===date(Math.min(i+6,today)).getUTCMonth()
  let cells=''
  for(let j=i;j<i+7;j++){
   const k=days[j]||0
   cells+=j<start||j>today?'<i></i>':`<i data-day="${j}" data-heat="${k}" ${j===today?'aria-current="date"':''} title="${esc(full.format(date(j))+' · '+k+(k===4?'+':''))}"></i>`
  }
  weeks+=`<div><small>${first?esc(month.format(date(i+6))):''}</small>${cells}</div>`
 }
 const summary=T('train.active',{n:Object.keys(days).length})
 return `<section class="trainingHero">
 <div class="trainingFire">${icon('flame')}<strong>${n===365?'365+':n}</strong>
 <b>${esc(n===1?stT(['Tag in Folge','day in a row']):stT(['Tage in Folge','days in a row']))}</b>
 <span>${esc(T('train.record'))} · ${record}</span></div>
 <div class="trainingYear"><b>${esc(summary)}</b>
 <div class="trainingChart"><div aria-hidden="true"><small></small>${Array.from({length:7},(_,i)=>`<small>${i%2?'':esc(weekday.format(date(monday+i)))}</small>`).join('')}</div>
 <div class="trainingScroll" tabindex="0" role="region" aria-label="${esc(summary)}">${weeks}</div></div>
 <div class="trDates"><span class="trDayNav"><button type="button" class="btn" data-dd="-1" aria-label="${esc(stT(['Vorheriger Tag','Previous day']))}">${icon('chevron','trPrev')}</button><button type="button" class="trSelected"></button><button type="button" class="btn" data-dd="1" aria-label="${esc(stT(['Nächster Tag','Next day']))}">${icon('chevron','trNext')}</button></span><div class="trainingKey"><span>0</span>${[0,1,2,3,4].map(k=>`<i data-heat="${k}"></i>`).join('')}<span>4+</span></div></div></div></section>`
}

// Die Matrix dient auch als Datumsauswahl. Ein einziger Tabstopp für 365 Tage.
function trainingCalendar(el){
 const grid=el.querySelector('.trainingScroll'),details=el.querySelector('.trSelected')
 const cells=[...grid.querySelectorAll('[data-day]')]
 let index=cells.length-1
 function select(i,scroll){
  cells[index].classList.remove('trChosen')
  index=Math.max(0,Math.min(cells.length-1,i))
  const cell=cells[index]
  cell.classList.add('trChosen')
  details.textContent=cell.title.split(' · ')[0]+' · '+(+cell.dataset.heat?T('train.units')+' '+cell.dataset.heat+(+cell.dataset.heat===4?'+':''):T('train.rest'))
  grid.setAttribute('aria-label',cell.title)
  if(scroll)cell.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function open(){
  const cell=cells[index],day=+cell.dataset.day
  const activities=new Map()
  function add(t,key){
   if(t>=(HJ.s.rst||0)&&trainingDay(t)===day)activities.set(key,(activities.get(key)||0)+1)
  }
  for(const entry of tdEvents().items){
   if(entry.kind==='opening'&&entry.passed)add(entry.t,'sub.openings')
   if(entry.kind==='tac')add(entry.t,entry.own?'own.title':'sub.tactics')
   if(entry.kind==='end')add(entry.t,'sub.endgames')
  }
  for(const game of HJ.s.eloH||[])add(game.t,'tab.play')
  const rows=[...activities].map(([key,count])=>`<li>${esc(T(key))} · ${count}</li>`).join('')
  const status=+cell.dataset.heat?T('train.units')+' · '+cell.dataset.heat+(+cell.dataset.heat===4?'+':''):T('train.rest')
  const dlg=hjModal('trainingDetail',esc(cell.title.split(' · ')[0]),`<p>${esc(status)}</p>${rows?'<ul>'+rows+'</ul>':''}`)
  const close=dlg.querySelector('[data-x]'),hide=close.onclick
  close.onclick=()=>{hide();details.focus()}
  dlg.onkeydown=e=>{if(e.key==='Escape')close.click()}
  close.focus()
 }
 grid.onclick=e=>{
  const cell=e.target.closest('[data-day]')
  if(cell){select(cells.indexOf(cell));details.focus({preventScroll:true})}
 }
 grid.onkeydown=e=>{
  const step={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1,Home:-365,End:365}[e.key]
  if(step){e.preventDefault();select(index+step,true)}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}
 }
 details.onclick=open
 el.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>select(index+ +b.dataset.dd,true))
 const align=()=>{
  const left=grid.getBoundingClientRect().left
  grid.querySelectorAll('small').forEach(label=>{label.style.visibility=label.getBoundingClientRect().left<left?'hidden':'visible'})
 }
 grid.onscroll=align
 grid.scrollLeft=grid.scrollWidth
 align()
 select(index)
}

function trainingOptions(){
 const mot=TV.sk?.W?.mot||{}
 const kind=['hang','mate','mated','other'].sort((a,b)=>(mot[b]||0)-(mot[a]||0))[0]
 return [
  // Gruppe: basics = Grundlagen, apply = Anwendung, prep = Vorbereitung. Lernprobe und eigene Fehler mit verschiedenen Icons.
  ['study','swords',T('learn.title'),studySummary(),()=>studyStart(studySet()),'basics'],
  ['taktik','puzzle',T('sub.tactics'),T('train.patterns'),()=>{TC.own=null;TC.inject=null;TC.mt=null;tvGo('tac')},'basics'],
  ['endspiel','rook',T('sub.endgames'),T('tv.l.endhead'),()=>tvGo('end'),'basics'],
  ['own','target',T('own.title'),mot[kind]?T('tv.l.mot.'+kind):T('tv.rec.games'),()=>{TC.inject=null;TC.mt=null;tvGo('mist:'+kind)},'apply'],
  ['game','chart',stT(['Partieanalyse','Game analysis']),T('sub.mygames'),()=>tvGo('games'),'apply'],
  ['open','compass',T('open.tile'),T('open.sub'),()=>studyStart('open'),'apply'],
  ['auto','book',T('sub.openings'),T('train.repertoire'),()=>tvGo('open'),'prep'],
  ['gegner','search',stT(['Gegner vorbereiten','Prepare for opponent']),T('train.prepare'),()=>setView('gegner'),'prep']
 ]
}
function trainingLaunch(item){
 HJ.train=null
 hjBackHide()
 trainingPending=['opening','tac','end','study'].includes(item.action)?tdMentor():null
 try{item.go()}finally{trainingPending=null}
 if(view!=='training')window.scrollTo({top:0,behavior:'instant'})
 if(!item.done&&item.id&&['opening','tac','end'].includes(item.action)){
  trainingCurrent=item.id
  $('trainingLabel').textContent=item.t
 }
}
let trainingCurrent=null,trainingPending=null
function trainingBar(v){
 trainingCurrent=null
 trainingCoach=trainingPending
 if(!trainingCoach&&HJ.train&&['auto','taktik','endspiel'].includes(v)){
  const step=hjStep(HJ.train)
  if(step?.m)trainingCoach=hjMentor(step.m)
 }
 const bar=$('trainingBar')
 bar.classList.toggle('hide',v!=='study'&&!LVIEWS.includes(v)&&!UVIEWS.includes(v))
 bar.replaceChildren()
 if(bar.classList.contains('hide'))return
 bar.innerHTML=`<button type="button" class="btn" id="trainingBack">${esc(T('train.back'))}</button><span id="trainingLabel" role="status"></span>`
 $('trainingBack').onclick=()=>goTab('train')
}
function trainingResult(){
 if(!trainingCurrent)return
 const {tasks}=tdPlan(),current=tasks.find(t=>t.id===trainingCurrent)
 if(!current)return
 const label=$('trainingLabel')
 if(!current.done){label.textContent=current.t+(current.s?' · '+current.s:'');return}
 trainingCurrent=null
 const next=tasks.find(t=>!t.done)
 label.classList.add('trSuccess')
 if(fxLevel()==='voll')label.classList.add('trCelebrate')
 label.innerHTML=icon('check')+'<span>'+esc(T('train.progress',{n:tasks.filter(t=>t.done).length,m:tasks.length}))+'</span>'
 if(!next)return
 const button=document.createElement('button')
 button.className='btn'
 button.textContent=T('train.next')
 button.onclick=()=>trainingLaunch(next)
 $('trainingBar').append(button)
}

function trainingRender(el,{tasks,extras,co,first,mins,say,date,scene,av}){
 // Nur tatsächlich geöffnete Saisonkapitel, bereits geplante Aufgaben nicht doppelt zeigen.
 if(stgCur()>=2)for(const chapter of hjSideOpen()){
  if(tasks.some(t=>t.nar===chapter.id))continue
  extras.push({ic:'cal',t:HL(chapter,'t'),s:hjSideLbl(chapter),done:!hjSideActive(chapter),
   go:()=>{HJ.open=chapter.id;HJ.diary=false;HJ.read=null;goTab('held')}})
 }
 // Wiederholungen stehen direkt unter dem Plan, nicht bei den Herausforderungen.
 const repeats=[];studyExtras(repeats)
 const options=trainingOptions(),good=tasks.filter(t=>t.done).length
 const jump=`<p class="trJump"><button type="button" class="pvlink" id="trJumpFree">${esc(stT(['Direkt zum freien Training','Go to free practice']))}</button></p>`
 const plan=tasks.length&&!first?`<section class="trainingTasks"><div class="trSteps"><details><summary class="trDone">${icon('check')} ${esc(T('train.plan'))} · ${esc(T('train.progress',{n:good,m:tasks.length}))}</summary><ol class="tdlist">${tdRows(tasks,0,null)}</ol></details>${jump}</div></section>`:tasks.length?`<section class="trainingTasks">
 <div class="tdph"><h3>${esc(T('train.plan'))}</h3><span>${esc(T('train.progress',{n:good,m:tasks.length}))}${mins?' · '+esc(T('today.duration',{m:mins})):''}</span></div>
 <div class="trPlan tdplan"><div class="trScene" style="--td-scene:url('${esc(HJ_IMG+scene)}.jpg')">
 <div class="trMentor"><span class="trPortrait" aria-hidden="true" ${av}></span><div><b>${esc(co.n)}</b>${tdRole(co)?`<small class="trRole">${esc(tdRole(co))}</small>`:''}<p>${esc(say)}</p></div></div></div>
 <div class="trSteps">
 ${first?`<button type="button" class="btn pri" id="trainingStart" aria-describedby="trainingNext">${esc(good||first.solved?T('train.continue'):stT(['Training beginnen','Start training']))}</button>`:`<p class="trDone">${icon('check')} ${esc(stT(['erledigt','done']))}</p>`}
 ${jump}<ol class="tdlist">${tdRows(tasks,0,first)}</ol>
 </div></div></section>`:''
 const groups=['basics','apply','prep'].map(g=>`<div class="trGroup"><h4>${esc(T('train.g.'+g))}</h4><div class="trGrid">${options.filter(o=>o[5]===g).map(([id,ic,title,sub])=>`<button type="button" id="free-${id}" class="trTile">${icon(ic)}<span class="tdtx"><b>${esc(title)}</b><small>${esc(sub)}</small></span></button>`).join('')}</div></div>`).join('')
 const ext=tasks.length?'':jump
 el.innerHTML=`<div class="trHead"><h2 tabindex="-1">${esc(T('train.title'))}</h2><small>${esc(date)}</small></div>
 ${plan}${ext}
 ${repeats.length?`<section class="tdextras trRepeat"><h3>${esc(T('train.repeat'))}</h3><ul class="tdlist">${tdRows(repeats,tasks.length)}</ul></section>`:''}
 <section id="trainingFree"><h3 tabindex="-1" id="trainingFreeH">${esc(T('train.free'))}</h3>${groups}</section>
 ${extras.length?`<section class="tdextras"><h3>${esc(T('train.challenges'))}</h3><ul class="tdlist">${tdRows(extras,tasks.length+repeats.length)}</ul></section>`:''}
 ${trainingHero()}`
 trainingCalendar(el)
 stgApply()
 if(first)$('trainingStart').onclick=()=>trainingLaunch(first)
 if($('trJumpFree'))$('trJumpFree').onclick=()=>{const h=$('trainingFreeH');h.scrollIntoView({block:'start',behavior:REDUCED?'auto':'smooth'});h.focus({preventScroll:true})}
 for(const [id,,,,go] of options)$('free-'+id).onclick=()=>trainingLaunch({go})
 const entries=tasks.concat(repeats,extras)
 el.querySelectorAll('.tdrow').forEach(b=>b.onclick=()=>trainingLaunch(entries[+b.dataset.i]))
 const free=el.querySelector('#trainingFree')
 const challenges=()=>{let l=el.querySelector('.tdextras:not(.trRepeat) ul');if(!l){free.insertAdjacentHTML('afterend',`<section class="tdextras"><h3>${esc(T('train.challenges'))}</h3><ul class="tdlist"></ul></section>`);l=el.querySelector('.tdextras:not(.trRepeat) ul')}return l}
 if(stgCur()>=6&&window.__SERVER&&typeof api==='function'){
  api('/api/daily').then(d=>{
   if(!free.isConnected||view!=='training'||!d?.p)return
   const list=challenges()
   SO.daily=d
   const daily={ic:'tac',t:stT(['Tagesrätsel','Daily puzzle']),s:d.p.rating?'≈ '+d.p.rating:'',done:!!d.me?.ok,go:d.me?soReview:soDaily}
   list.insertAdjacentHTML('beforeend',tdRows([daily],entries.length))
   list.lastElementChild.querySelector('button').onclick=()=>trainingLaunch(daily)
  }).catch(stErr)
 }
}
/* Kurze Entscheidungen am Hauptbrett. Keine Taktikwertung oder künstlichen Partiedaten. */
const STUDY_BANK={
 take:['6k1/8/n7/8/8/8/8/R5K1 w','a1a6','take'],
 hold:['6k1/1p6/n7/8/8/8/8/R5K1 w','a1a6','hold','b7a6'],
 mate:['7k/8/5KQ1/8/8/8/8/8 w','g6g7','mate'],
 takeB:['6kr/8/8/8/8/7B/8/6K1 b','h8h3','take'],
 holdB:['6kr/8/8/8/8/7B/6P1/6K1 b','h8h3','hold','g2h3'],
 mateB:['8/8/8/8/8/1qk5/8/K7 b','b3b2','mate'],
 takeC:['6k1/8/3n4/8/8/8/8/3R2K1 w','d1d6','take'],
 holdC:['6k1/4p3/3n4/8/8/8/8/3R2K1 w','d1d6','hold','e7d6'],
 mateC:['k7/8/1QK5/8/8/8/8/8 w','b6b7','mate'],
 takeD:['1k2r3/8/8/8/8/4B3/8/1K6 b','e8e3','take'],
 holdD:['1k2r3/8/8/8/8/4B3/3P4/1K6 b','e8e3','hold','d2e3'],
 mateD:['8/8/8/8/8/5kq1/8/7K b','g3g2','mate'],
 takeE:['1kr5/8/8/8/8/2N5/8/6K1 b','c8c3','take'],
 holdE:['1kr5/8/8/8/8/2N5/1P6/6K1 b','c8c3','hold','b2c3'],
 mateE:['8/8/8/8/8/5k2/4q3/7K b','e2g2','mate'],
 takeF:['6k1/8/1n6/8/8/8/8/1R4K1 w','b1b6','take'],
 holdF:['6k1/2p5/1n6/8/8/8/8/1R4K1 w','b1b6','hold','c7b6'],
 mateF:['7k/4Q3/5K2/8/8/8/8/8 w','e7g7','mate'],
 takeG:['1k1r4/8/8/8/8/3N4/8/6K1 b','d8d3','take'],
 holdG:['1k1r4/8/8/8/8/3N4/4P3/6K1 b','d8d3','hold','e2d3'],
 mateG:['8/8/8/8/8/2k5/3q4/K7 b','d2b2','mate'],
 takeH:['1k6/8/5b2/8/8/8/8/1K3R2 w','f1f6','take'],
 holdH:['1k6/4p3/5b2/8/8/8/8/1K3R2 w','f1f6','hold','e7f6'],
 mateH:['k7/3Q4/2K5/8/8/8/8/8 w','d7b7','mate'],
 save:['6k1/1p6/R7/8/8/8/8/6K1 w','a6a5','save'],
 promote:['k7/4P3/4K3/8/8/8/8/8 w','e7e8q','promote'],
 defend:['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b','g7g6','defend'],
 finish:['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w','h5f7','mate'],
 // Prüfungsvarianten (1.63.0). Eine Liste statt eines Zugs ist eine feste Folge mit Gegenzug.
 saveB:['7k/8/8/8/r7/1P6/8/7K b','a4a5','save'],
 promote2:['k7/2K5/4P3/8/8/8/8/8 w',['e6e7','a8a7','e7e8q'],'promote'],
 promote2B:['8/8/8/8/8/4p3/2k5/K7 b',['e3e2','a1a2','e2e1q'],'promote'],
 take2:['6k1/8/8/8/8/8/2b5/2R3K1 w','c1c2','take'],
 hold2:['6k1/8/8/8/8/3p4/2b5/2R3K1 w','c1c2','hold','d3c2'],
 defend2:['6k1/5ppp/8/8/8/8/5PPP/4R1K1 b','h7h6','defend'],
 finish2:['6k1/5ppp/8/8/8/8/5PPP/4R1K1 w','e1e8','mate'],
 // 1.68.0: schwierigere Entscheidungen mit plausibler Ablenkung, je Motiv in beiden Farben.
 // Gedecktes Ziel, aber günstiger Tausch: Turm gegen Dame.
 tradeW:['6k1/1p6/q7/8/8/8/8/R5K1 w','a1a6','take','b7a6'],
 tradeB:['6kr/8/8/8/8/7Q/6P1/6K1 b','h8h3','take','g2h3'],
 // Scheinbar freie Figur, doch der Schlag gibt die Grundreihe frei: Matt.
 tabooW:['3r2k1/5ppp/8/8/8/n7/5PPP/R5K1 w','a1a3','hold','d8d1'],
 tabooB:['r5k1/5ppp/N7/8/8/8/5PPP/3R2K1 b','a8a6','hold','d1d8'],
 // Matt statt Figurengewinn: Die freie Figur in der Ecke lenkt ab.
 mateXW:['6k1/5ppp/8/8/8/8/5PPP/n2R2K1 w','d1d8','mate'],
 mateXB:['N2r2k1/5ppp/8/8/8/8/5PPP/6K1 b','d8d1','mate']
}
// Stufen: 1 freie Figur finden, 2 Deckung prüfen, 3 Abtausch bewerten, 4 Gegenantwort berechnen, 5 vollständige Stellung (Paket B).
// Je Motiv eine Folge von Stufenlisten. Ohne Eintrag gilt die Grundstufe des Motivs.
const STUDY_TIERS={
 take:[['take','takeB','takeC','takeD','takeE','takeF','takeG','takeH'],['tradeW','tradeB']],
 hold:[['hold','holdB','holdC','holdD','holdE','holdF','holdG','holdH'],['tabooW','tabooB']],
 mate:[['mate','mateB','mateC','mateD','mateE','mateF','mateG','mateH'],['mateXW','mateXB']]
}
const STUDY_META={tradeW:{lvl:3,trade:1},tradeB:{lvl:3,trade:1},tabooW:{lvl:4,taboo:1},tabooB:{lvl:4,taboo:1},mateXW:{lvl:3,lure:'d1a1'},mateXB:{lvl:3,lure:'d8a8'}}
function studyLevel(id){const m=STUDY_META[id];if(m)return m.lvl;const g=STUDY_BANK[id]?.[2];return g==='hold'?2:1}
const STUDY_SET={intro:['take','hold','mate'],later:['holdB','mateB','takeB'],hoe1:['hold','finish']}
// Trainerprüfungen: mindestens zwei Varianten mit stabiler ID. Ein neuer Versuch nimmt die nächste Variante.
const STUDY_EXAM={
 erna:[['erna-1',['save']],['erna-2',['saveB']]],
 theo:[['theo-1',['promote2']],['theo-2',['promote2B']]],
 fridolin:[['fridolin-1',['holdB','takeB']],['fridolin-2',['hold2','take2']]],
 irina:[['irina-1',['defend','finish']],['irina-2',['defend2','finish2']]]
}
// Zweite Irina-Aufgabe: ausdrücklich als Vergleich angekündigt.
const STUDY_CMP={finish:'learn.compare.f7',finish2:'learn.compare.back'}
const STUDY_LABEL={finish2:'learn.mate.any'}
function studyVariant(kind){
 const list=STUDY_EXAM[kind],seen=(HJ.s.exVar||={}),i=list.findIndex(v=>v[0]===seen[kind])
 const v=list[(i+1)%list.length];seen[kind]=v[0];return v
}
// Vergleichsstellung in der anderen Farbe. Nur als freiwillige Zusatzaufgabe nach der Grundrunde.
const STUDY_MIRROR={}
for(const goal of ['take','hold','mate'])for(const [w,b] of [['','B'],['C','D'],['F','E'],['H','G']]){
 STUDY_MIRROR[goal+w]=goal+b
 STUDY_MIRROR[goal+b]=goal+w
}
for(const [a,b] of [['tradeW','tradeB'],['tabooW','tabooB'],['mateXW','mateXB']]){STUDY_MIRROR[a]=b;STUDY_MIRROR[b]=a}
let STUDY
function studyStart(kind,entry,review){
 HJ.train=null;hjBackHide()
 const v=!entry&&STUDY_EXAM[kind]?studyVariant(kind):null
 const base=review?[review]:entry?[kind]:kind==='open'?openRound():kind==='due'||kind==='free'?studyRoundIds():[...(v?v[1]:STUDY_SET[kind])]
 if(kind==='later'||(kind==='intro'&&HJ.s.study?.intro<hjToday()))for(let i=0;i<base.length;i++)base[i]=studyFresh(base[i])
 if(['intro','later','due','free'].includes(kind))(HJ.s.study||={}).side=STUDY_BANK[base[0]][0].slice(-1)
 STUDY={kind,entry,variant:v?v[0]:null,base,ids:base,extra:[],res:[],phase:'base',i:0,retry:false}
 setView('study');window.scrollTo(0,0)
}
function studyLoad(){
 const s=STUDY,id=s.ids[s.i], [fen,mv,goal,reply]=s.entry?[s.entry.fen,s.entry.line,id]:OPEN[id]?[OPEN[id].pre,'a1a1','open']:STUDY_BANK[id]
 const line=Array.isArray(mv)?mv:null,move=line?line[0]:mv
 // help, tried und shown gelten nur für diese Stellung. Die Prüfungsrunde steht getrennt in s.res.
 Object.assign(s,{id,move,line,goal,reply,step:0,g:OPEN[id]?openBoard(id):new Chess(s.entry?fen:fen+' - - 0 1'),theme:OPEN[id]?.theme||null,wrong:false,helped:false,why:null,help:false,tried:false,shown:false,misses:0,tip:0,note:'',err:null,follow:false,g0:null,alt:false,show:false,done:false,actual:null})
 s.position=thinkFen(s.g.fen())
 if(!s.entry){
  const log=HJ.s.study||={}
  if(STUDY_MIRROR[id]){
   const last=log.last||={}
   last[id]=hjToday()
  }
  s.firstView=!studySeen(log,s.position)
  if(s.firstView){
   const seen=log.seen||={}
   seen[s.position]=hjToday()
  }
  if(s.firstView||STUDY_MIRROR[id])hjSave()
 }
 s.plan=goal==='open'?{tips:[],sol:''}:studyPlan()
 s.explain=!s.entry&&!thinkState(goal).off
 flip=s.g.turn()==='b';sel=null;hintSq=null;draw()
}
const studyMove=u=>u.slice(0,2)+' → '+u.slice(2,4)
const STUDY_SQ=[...'abcdefgh'].flatMap(f=>[1,2,3,4,5,6,7,8].map(r=>f+r))
// Greift die Figur auf sq das Feld to an? skip gilt als leer (die ziehende Figur).
function studyHits(g,sq,to,skip){
 const p=g.get(sq);if(!p||sq===to)return false
 const f=c=>c.charCodeAt(0)-97,dx=f(to)-f(sq),dy=+to[1]-+sq[1],ax=Math.abs(dx),ay=Math.abs(dy)
 if(p.type==='k')return Math.max(ax,ay)===1
 if(p.type==='n')return ax*ay===2
 if(p.type==='p')return ax===1&&dy===(p.color==='w'?1:-1)
 const line=!dx||!dy,diag=ax===ay
 if(!(p.type==='q'&&(line||diag)||p.type==='r'&&line||p.type==='b'&&diag))return false
 for(let i=1;i<Math.max(ax,ay);i++){const q=String.fromCharCode(97+f(sq)+Math.sign(dx)*i)+(+sq[1]+Math.sign(dy)*i);if(q!==skip&&g.get(q))return false}
 return true
}
function studyBetween(a,b){
 const f=c=>c.charCodeAt(0)-97,dx=f(b)-f(a),dy=+b[1]-+a[1],n=Math.max(Math.abs(dx),Math.abs(dy))
 if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return[]
 return Array.from({length:Math.max(0,n-1)},(_,i)=>String.fromCharCode(97+f(a)+Math.sign(dx)*(i+1))+(+a[1]+Math.sign(dy)*(i+1)))
}
function studyFind(g,test){return STUDY_SQ.filter(sq=>{const p=g.get(sq);return p&&test(p,sq)})}
// Gestufte Hinweise. Jede Aussage wird aus der aktuellen Stellung abgeleitet.
function studyPlan(){
 const s=STUDY,g=s.g,from=s.move.slice(0,2),to=s.move.slice(2,4),p=g.get(from)
 if(!p||['take','hold'].includes(s.goal))return{tips:[],sol:''}
 const me=p.color,foe=me==='w'?'b':'w',m=studyMove(s.move)
 const tryTip=T({q:'learn.tip.try.q',r:'learn.tip.try.r',p:'learn.tip.try.p'}[p.type]||'learn.tip.try',{sq:from})
 if(s.entry||s.line&&s.step)return{tips:[tryTip],sol:T('learn.sol.next',{m})}
 if(s.goal==='mate'){
  const prot=studyFind(g,(q,sq)=>q.color===me&&sq!==from&&studyHits(g,sq,to,from))[0],pt=prot&&g.get(prot).type
  const k=studyFind(g,(q)=>q.type==='k'&&q.color===foe)[0],own=k&&STUDY_SQ.some(x=>studyHits(g,k,x)&&g.get(x)?.color===foe)
  const cover=pt==='k'||pt==='b'?T('learn.tip.cover.'+pt,{sq:prot}):prot?T('learn.tip.cover',{sq:to}):own?T('learn.tip.block'):''
  return{tips:[T('learn.tip.flight.'+foe),...(cover?[cover]:[]),tryTip],sol:p.type==='q'&&(pt==='k'||pt==='b')?T('learn.sol.mate.'+pt+'.'+foe,{to}):T('learn.sol.mate',{m})}
 }
 if(s.goal==='save'){
  const att=studyFind(g,(q,sq)=>q.color===foe&&studyHits(g,sq,from))[0]
  return{tips:[T('learn.tip.attacker',{sq:from}),...(att?[T('learn.tip.reach',{sq:att})]:[]),tryTip],sol:att?T('learn.sol.save',{m,sq:att}):T('learn.sol.next',{m})}
 }
 if(s.goal==='promote'){const fin=s.line?s.line[s.line.length-1]:s.move;return{tips:[T('learn.tip.promo'),T('learn.tip.king',{sq:fin.slice(2,4)}),tryTip],sol:T('learn.sol.promote',{m:studyMove(fin)})}}
 if(s.goal==='defend'){
  // Die Drohung ist ein Matt in einem Zug. Der Musterzug verstellt den Weg oder schafft ein Fluchtfeld.
  const t=new Chess(g.fen()),u=t.fen().split(' ');u[1]=foe;u[3]='-';t.load(u.join(' '))
  const hit=t.moves({verbose:true}).find(x=>{const b=new Chess(t.fen());b.move(x.san);return b.in_checkmate()})
  if(hit&&studyBetween(hit.from,hit.to).join()===to)
   return{tips:[T('learn.tip.threat',{sq:hit.from}),T('learn.tip.between',{a:hit.from,b:hit.to}),tryTip],sol:T('learn.sol.defend',{m,sq:hit.to})}
  if(hit&&p.type==='p')
   return{tips:[T('learn.tip.threat',{sq:hit.from}),T('learn.tip.luft'),tryTip],sol:T('learn.sol.luft',{m})}
  return{tips:[tryTip],sol:T('learn.sol.next',{m})}
 }
 return{tips:[tryTip],sol:T('learn.sol.next',{m})}
}
// Nur die gerade geprüfte Entscheidung erklären. Die Stellung bleibt bis zur eigenen Lösung unverändert.
function studyMistake(s,u,choice){
 const n=++s.misses,t=(choice?s.move:u).slice(2,4)
 const x=u==='pass'?null:errExplain(s.g,u)
 s.err=x?.line||null
 if(choice){
  // Hinweise nur zum tatsächlich möglichen Gegenzug: Rückschlag, Matt oder keiner.
  const a=new Chess(s.g.fen());mvUci(a,s.move)
  const val={p:1,n:3,b:3,r:5,q:9,k:99},rec=a.moves({verbose:true}).filter(m=>m.to===t).sort((x,y)=>val[x.piece]-val[y.piece])[0]
  const mate=a.moves({verbose:true}).find(m=>{const c=new Chess(a.fen());c.move(m.san);return c.in_checkmate()})
  const r=mate||rec;s.err=r?[s.move,r.from+r.to+(r.promotion||'')]:null
  if(STUDY_META[s.id]?.trade)return n===1?T('why.count'):T('why.trade',{d:rec.from})
  if(mate)return n===1?T('think.q5'):T('why.mate',{m:studyMove(mate.from+mate.to)})
  if(n===1)return T('why.reply',{t})
  if(rec)return n===2&&rec.piece==='p'?T('why.pawn',{t}):T('err.cover.'+rec.piece,{d:rec.from,t})
  return T('err.free',{t})
 }else if(x){
  return n===1?T('why.attack',{t}):x.text
 }else if(!s.entry&&s.plan.tips.length>1){
  // Die letzte Stufe (ziehende Figur) bleibt dem ausdrücklich angeforderten Tipp vorbehalten.
  return s.plan.tips[Math.min(n-1,s.plan.tips.length-2)]
 }
 return T('learn.wrong')
}
function studySuccess(s){
 const m=studyMove(s.actual||s.move)
 if(s.alt)return m+' · '+T('err.altmate')
 if(s.goal==='hold')return studyMove(s.move)+' · '+studyMove(s.reply)+' · '+T(STUDY_META[s.id]?.taboo?'learn.taboo':'learn.hold')
 if(s.goal==='take')return STUDY_META[s.id]?.trade?m+' · '+studyMove(s.reply)+' · '+T('learn.trade'):m+' · '+T('learn.take')
 if(s.entry)return m+' · '+(s.goal==='game'?trRaw('Matt!'):T('learn.'+s.goal))
 if(s.goal==='save'||s.goal==='defend'){
  if(s.actual===s.move)return s.plan.sol
  return T(s.goal==='save'?'why.safe':'why.defend',{m})
 }
 if(s.goal==='promote')return T('learn.sol.promote',{m})
 if(s.goal==='mate')return s.explain||s.help?s.plan.sol:m+' · '+trRaw('Matt!')
 return m+' · '+T('learn.'+s.goal)
}
function studyCoach(){
 const id=exDef(STUDY.kind)?.by||(STUDY.kind==='hoe1'?'fridolin':null)
 return id?exCo(id):coach()
}
function studyCard(){
 const s=STUDY,choice=['take','hold'].includes(s.goal),extra=s.phase==='extra',plan=s.plan
 // Ab zwei Spalten stehen Mentor, Frage, Hilfe, Aktion und Rückmeldung rechts als eine Gruppe.
 let co=$('studyco');if(!co){co=document.createElement('div');co.id='studyco';co.className='studyCo';$('olabel').parentElement.insertBefore(co,$('olabel').parentElement.firstChild)}
 {const c=studyCoach();co.innerHTML=`<span class="studyAv" aria-hidden="true"></span><b>${esc(c.n)}</b>`;hjAvEl(co.firstChild,c.id)
 const mood=s.shown||s.tip&&!s.done?'nachdenklich':s.done?s.help?'stolz':'begeistert':s.help?'besorgt':''
 if(mood)co.firstChild.style.backgroundImage='url('+HJ_IMG+'p-'+c.id+'-'+mood+'.jpg),'+co.firstChild.style.backgroundImage
 }
 if(s.goal==='open'){$('oprogtx').textContent=(s.i+1)+' / '+s.ids.length;$('otrack').replaceChildren();$('onum').textContent='';$('oside').textContent=trRaw(flip?'Schwarz':'Weiß');return openCard(s)}
 const exam=exDef(s.kind),practice=exam&&(s.help||s.res.some(r=>r.help))
 $('otitle').textContent=exam?T(practice?'exam.practice':'exam.title'):s.entry?T('learn.'+s.kind):s.kind==='hoe1'?T('learn.examples'):s.kind==='review'?T('train.repeat'):T('learn.title')
 $('oprogtx').textContent=(extra?T('learn.extra')+' · ':'')+(s.i+1)+' / '+s.ids.length
 $('otrack').replaceChildren();$('onum').textContent=''
 $('olabel').textContent=s.done?(s.shown?T('learn.shown'):s.help?trRaw('Gelöst – mit Hilfe.'):T('learn.clean')):T(choice?(STUDY_META[s.id]?.trade?'learn.ask.trade':'learn.ask'):STUDY_LABEL[s.id]||'learn.'+s.goal)
 $('oside').textContent=trRaw(flip?'Schwarz':'Weiß')
 const ot=$('otext')
 if(s.follow){ot.textContent=s.err.map(studyMove).join(' · ');extRow('',T('err.back'),'b');$('prepa').classList.add('hide');$('prepa').disabled=$('prepb').disabled=false;return}
 if(s.shown)ot.textContent=plan.sol
 else if(s.done)ot.textContent=studySuccess(s)
 else if(s.note){ot.textContent=s.note;if(s.err){const b=document.createElement('button');b.type='button';b.className='btn studyFollow';b.textContent=T('err.follow');b.onclick=studyFollow;const p=document.createElement('p');p.append(b);ot.append(p)}}
 else if(s.kind==='irina'&&STUDY_CMP[s.id])ot.textContent=T(STUDY_CMP[s.id])
 else{ot.innerHTML=thinkHTML(s.g,studyCoach().id);const u=document.createElement('small');if(!exam){u.textContent=T('learn.unrated');ot.append(u)}}
 if(exam&&!(s.i>0&&STUDY_CMP[s.id]&&!s.note&&!s.done)){
  const info=document.createElement('p');info.className='hint'
  info.textContent=T(practice?'exam.again':'exam.rule')
  if(practice||!s.done)ot.append(info)
 }
 if(s.done&&s.shown&&!s.entry){
  const p=document.createElement('p');p.className='hint';p.textContent=T('skill.round');ot.append(p)
  extRow('',T('skill.retry'),'b');$('prepa').classList.add('hide');return
 }
 const offer=studyOffer()
 if(offer){const q=document.createElement('p');q.className='studyOffer';q.textContent=T('learn.extra.'+offer);$('otext').append(q)}
 const last=s.i+1===s.ids.length
 if(!s.done){
  if(choice){extRow(T('learn.pass'),T({n:'skill.knight',q:'skill.queen'}[s.g.get(s.move.slice(2,4))?.type]||'skill.bishop'),'none')}
  else{extRow(trRaw('Tipp'),T('learn.showsol'),'none');$('prepa').classList.toggle('hide',s.tip>=plan.tips.length);$('prepb').classList.toggle('hide',!s.tip)}
 }else if(offer){extRow(T('learn.extra.go'),T('train.back'),'a')}
 else{extRow('',last?(exDef(s.kind)?(s.retry?T('learn.test'):exCo(s.kind).n):s.kind==='hoe1'?trRaw('Reise'):T('train.back')):T('train.next'),'b');$('prepa').classList.add('hide')}
 $('prepa').disabled=$('prepb').disabled=false
}
// Nach der Grundrunde: Farbe der angebotenen Vergleichsstellung, sonst ''.
function studyOffer(){
 const s=STUDY
 if(!s.done||s.phase!=='base'||s.i+1!==s.base.length||!s.extra.length)return''
 return STUDY_BANK[s.extra[0]][0].split(' ')[1]
}
function studyTap(n){
 if(STUDY.done||STUDY.follow)return
 const pick=extSel(n)
 if(pick)studyAnswer(pick.u)
}
function studyTip(){
 const s=STUDY,plan=s.plan
 if(s.done||s.follow||s.tip>=plan.tips.length)return
 // Der erste Tipp beendet den selbstständigen Versuch. Kein Brettzug, keine Wertung.
 s.help=true;if(!s.entry)thinkOn()
 // Eine bereits sichtbare Leitfrage nicht unmittelbar als Tipp wiederholen.
 while(s.tip+1<plan.tips.length&&s.note===plan.tips[s.tip])s.tip++
 s.err=null;s.note=plan.tips[s.tip++]
 hintSq=s.tip===plan.tips.length?s.move.slice(0,2):null
 draw()
}
function studyShow(){
 const s=STUDY
 if(s.done)return
 s.help=s.shown=true;s.actual=s.move;hintSq=null;sel=null
 for(const u of s.line?s.line.slice(s.step):[s.move])mvUci(s.g,u)
 studyFinish()
}
function studyAnswer(u){
 const s=STUDY
 if(s.goal==='open')return openAnswer(u)
 if(s.done)return
 sel=null
 const choice=['take','hold'].includes(s.goal)
 // Bei der Ja-Nein-Frage zählen nur der angebotene Schlag und „Nicht schlagen“.
 if(choice&&u!=='pass'&&u!==s.move){
  const t=s.g.get(s.move.slice(2,4))?.type
  s.err=null;s.note=T(t==='b'?'learn.decide.b':t==='q'?'learn.decide.q':'learn.decide.n');draw();return
 }
 s.tried=true;s.err=null
 const final=!s.line||s.step+1>=s.line.length,ok=final?studyOk(u):u===s.move
 if(!ok){
  // Erst die übersehene Wirkung benennen, dann einen neuen Versuch zulassen.
  if(!s.help&&!s.entry){thinkCount(false);hjSave()}
  s.help=true;hintSq=null
  s.note=studyMistake(s,u,choice)
  draw();return
 }
 hintSq=null;s.actual=u
 if(u!=='pass'){mvUci(s.g,u);s.alt=s.goal==='mate'&&u!==s.move}
 if(!final){
  mvUci(s.g,s.line[s.step+1]);s.step+=2;s.move=s.line[s.step];s.actual=null;s.tip=0;s.misses=0;s.note='';s.plan=studyPlan();draw();return
 }
 studyFinish()
}
// Zielprüfung der letzten Entscheidung. Alle erlaubten Antworten zählen, nicht nur der Musterzug.
function studyOk(u){
 const s=STUDY
 if(s.goal==='hold')return u==='pass'
 if(u==='pass')return false
 const a=new Chess(s.g.fen()),m=mvUci(a,u)
 if(!m)return false
 if(s.goal==='mate')return a.in_checkmate()
 if(s.goal==='save')return m.from===s.move.slice(0,2)&&!a.moves({verbose:true}).some(x=>x.to===m.to)
 if(s.goal==='defend'){
  // Geprüfte Alternativen dieser beiden Stellungen. Dg5 und Dh4 verlieren die Dame.
  const allowed={defend:['g7g6','d8e7','d8f6','g8h6','d7d5','e8e7'],defend2:['f7f5','f7f6','g7g5','g7g6','g8f8','h7h5','h7h6']}
  return !!allowed[s.id]?.includes(u)&&!a.moves().some(x=>x.endsWith('#'))
 }
 return u===s.move
}
function studyFollow(){
 // Nur legale Züge aus der Bibliothek, keine Wertung. Danach zurück zur Ausgangsstellung.
 const s=STUDY,g=new Chess(s.g.fen())
 if(!s.err||!s.err.every(u=>mvUci(g,u)))return
 s.g0=s.g;s.g=g;s.follow=true;sel=null;draw()
}
function studyFinish(){
 const s=STUDY
 if(s.done)return
 s.done=true;hintSq=null
 if(s.goal==='open'){
  const log=HJ.s.study||={},r=(log.mixed||={})[s.id]||={},today=hjToday()
  // Späterer Erfolg getrennt von der ersten Entscheidung; ohne Hilfe nur, wenn auch kein Fehlversuch vorlag.
  r.solved=today;if(!s.help&&!s.wrong)r.solo=today
  s.res[s.i]={id:s.id,help:s.help||s.wrong,shown:false,tried:true}
  if(s.i+1===s.base.length)studyRound(log,today)
  hjSave();draw();return
 }
 // Eine Vorführung beendet nur die Anzeige. Erst die eigene richtige Antwort schließt ab.
 if(s.shown){draw();return}
 try{if(!s.entry&&!s.help)thinkCount(true,s.goal,s.position)}catch(e){stErr(e)}
 if(s.entry){
  if(!s.help&&s.kind==='retry'&&HJ.s.study?.retry?.id===s.entry.id){delete HJ.s.study.retry;hjSave()}
  draw();return
 }
 const log=HJ.s.study||={},today=hjToday()
 if(s.help&&s.tried&&STUDY_MIRROR[s.id]&&s.phase==='base')(log.review||={})[s.goal]={id:s.id,day:today}
 if(!s.tried){hjSave();draw();return}
 if(s.phase==='extra'){(log.extra||={})[s.id]||=today;hjSave();draw();return}
 const practised=log.practised||={}
 practised[s.goal]=today
 if(s.phase==='base')studySchedule(s,log,today)
 s.res[s.i]={id:s.id,help:s.help,shown:s.shown,tried:s.tried}
 if(!s.help){
  const first=(log.clean||={})
  if(s.firstView&&log.seen?.[s.position]===today&&Object.keys(first).some(k=>STUDY_BANK[k]?.[2]===s.goal&&studyPosition(k)!==s.position&&first[k]<today)){
   const repeated=log.repeated||={},transfer=log.transfer||={}
   repeated[s.goal]=today
   transfer[s.goal]=today
  }
  first[s.id]||=today
  if(log.review?.[s.goal]&&(s.kind==='review'||log.review[s.goal].id===s.id||s.firstView&&log.review[s.goal].day<today))delete log.review[s.goal]
 }else if(['intro','later'].includes(s.kind)){
  const other=STUDY_MIRROR[s.id]
  if(other&&!s.base.includes(other)&&!s.extra.includes(other))s.extra.push(other)
 }
 if(s.i+1===s.base.length)studyRound(log,today)
 hjSave();draw()
}
// Abschluss der Grundrunde: Prüfungsregel, Reiseschritt und genau eine Übung pro Runde und Tag.
function studyRound(log,today){
 const s=STUDY,active=s.base.every((_,i)=>s.res[i]?.tried),solo=active&&s.res.every(r=>!r.help)
 if(exDef(s.kind)){
  s.retry=!solo
  if(solo&&exReady(s.kind)){exState()[s.kind]='ok';hjToast(exCo(s.kind).n+' · '+T('learn.clean'))}
 }else if(!active)return
 else if(s.kind==='hoe1'){
  const a=hjActive()
  if(a?.k==='hoe1'){log.examples=today;hjDone(a,20)}
 }else if(s.kind!=='review')log[s.kind]||=today
 if(!active||s.kind==='review')return
 const unit=log.unit||={}
 if(unit[s.kind]===today)return
 unit[s.kind]=today
 trainingRecord();hjTick();tdEvent('study',{set:s.kind})
}
function studyA(){
 const s=STUDY
 if(s.follow)return
 if(!s.done)return s.goal==='open'?openHelp():['take','hold'].includes(s.goal)?studyAnswer('pass'):studyTip()
 if(studyOffer()){s.phase='extra';s.ids=s.extra;s.i=0;return studyLoad()}
}
function studyNext(){
 const s=STUDY
 if(s.follow){s.g=s.g0;s.g0=null;s.follow=false;draw();return}
 if(!s.done)return s.goal==='open'?undefined:['take','hold'].includes(s.goal)?studyAnswer(s.move):studyShow()
 if(s.shown&&!s.entry){
  studyLoad();s.help=true;draw();return
 }
 if(studyOffer())return goTab('train')
 if(s.i+1<s.ids.length){s.i++;return studyLoad()}
 if(exDef(s.kind)){
  if(s.retry)return studyStart(s.kind)
  goTab('train');return openCoaches()
 }
 goTab(s.kind==='hoe1'?'held':'train')
}
function studySet(){
 // Fällige Motive zuerst, sonst eine freiwillige Runde. Die Tageszahl entscheidet nichts mehr.
 const log=HJ.s.study
 if(!log?.intro)return'intro'
 return studyDue().length?'due':'free'
}
function studySummary(){
 const log=HJ.s.study
 if(!log?.intro)return T('learn.unrated')
 const names=['take','hold','mate']
 const n=names.filter(goal=>Object.keys(log.clean||{}).some(k=>STUDY_BANK[k]?.[2]===goal)).length
 return T('learn.clean')+' '+n+'/3 · '+T('learn.later')+' '+names.filter(k=>log.repeated?.[k]).length+'/3'
}

// Ein konkreter Spielzug, keine Aussage über die allgemeine Spielstärke.
function studyGame(g,my){
 const log=HJ.s.study
 if(!log||!Object.keys(log.clean||{}).some(k=>STUDY_BANK[k]?.[2]==='mate')||!g.in_checkmate())return
 const moves=g.history({verbose:true}),last=moves.pop()
 if(last?.color!==my||last.piece!=='q')return
 const copy=new Chess(g.header().FEN||START_FEN)
 for(const m of moves)if(!copy.move(m))return
 const fen=copy.fen()
 if(copy.move(last)&&copy.fen()===g.fen())log.game={fen,line:[last.from+last.to],day:hjToday()}
}
function studyRemember(p){
 if(!p.id||!p.moves||!p.fen||p.moves.length>1024)return
 const g=new Chess(p.fen),line=p.moves.trim().split(/\s+/)
 if(!mvUci(g,line.shift())||!line.length||line.length%2!==1)return
 const fen=g.fen()
 if(line.every(u=>mvUci(g,u)))(HJ.s.study||={}).retry={fen,line,id:p.id}
}
function studyPosition(id){return STUDY_BANK[id]?.[0]+' - -'}
function studySeen(log,pos){
 if(log.seen?.[pos])return true
 // Ältere Spielstände kennen nur abgeschlossene Serien und einzelne Ergebnisse.
 return Object.keys(STUDY_BANK).some(id=>studyPosition(id)===pos&&(
  log.clean?.[id]||log.extra?.[id]||log.intro&&STUDY_SET.intro.includes(id)||log.later&&STUDY_SET.later.includes(id)))
}
function studyFresh(id){
 const log=HJ.s.study||{},goal=STUDY_BANK[id][2]
 const side=STUDY_BANK[id][0].slice(-1)
 const pool=Object.keys(STUDY_MIRROR).filter(k=>STUDY_BANK[k][2]===goal&&STUDY_BANK[k][0].endsWith(side)&&studyLevel(k)<=2)
 if(!studySeen(log,studyPosition(id)))return id
 return pool.find(k=>!studySeen(log,studyPosition(k)))||pool.sort((a,b)=>
  (log.last?.[a]||'').localeCompare(log.last?.[b]||''))[0]||id
}
function studyExtras(extras){
 for(const [goal,r] of Object.entries(HJ.s.study?.review||{})){
  if(!STUDY_MIRROR[r.id])continue
  const next=studyFresh(STUDY_MIRROR[r.id])
  const id=r.day<hjToday()&&!studySeen(HJ.s.study,studyPosition(next))?next:r.id
  extras.push({ic:'rep',t:T('skill.'+goal),s:T('learn.unrated'),go:()=>studyStart('review',null,id)})
 }
 for(const kind of ['retry','game']){
  const entry=HJ.s.study?.[kind]
  if(!entry)continue
  extras.push({ic:'rep',t:T('learn.'+kind),s:[entry.day,T('learn.unrated')].filter(Boolean).join(' · '),
   go:()=>studyStart(kind,entry)})
 }
}

// Die Mentorzeile gehört nur zur Lernprobe.
{const e0=extEnter;extEnter=function(m){const r=e0.apply(this,arguments);if(m!=='study')$('studyco')?.remove();return r}}

// Profilaussagen bleiben auf die drei tatsächlich geprüften Motive beschränkt.
function studyProfile(){
 const log=HJ.s?.study
 if(!log)return ''
 const rows=[]
 for(const goal of ['take','hold','mate']){
  const clean=Object.keys(log.clean||{}).some(k=>STUDY_BANK[k]?.[2]===goal)
  if(!clean&&!log.practised?.[goal])continue
  const label=log.transfer?.[goal]?'skill.transfer':clean?'learn.clean':'skill.practice'
  rows.push(`<p><b>${esc(T('skill.'+goal))}</b> · ${esc(T(label))}</p>`)
 }
 if(log.game)rows.push(`<p>${esc(T('skill.used'))} · ${esc(log.game.day)}</p><button class="btn" type="button" id="studyGameReplay">${esc(T('learn.game'))}</button>`)
 return rows.length?`<details class="tbox"><summary>${esc(T('learn.title'))}</summary>${rows.join('')}</details>`:''
}
/* Denkroutine (1.63.0): eine passende Leitfrage je Stellung, Mentoren mit eigenem Schwerpunkt, Fehler zuerst erklären.
   Nur für Übungen und Partien gegen Bots. Keine Zugberatung in Live- oder Freundespartien. */
const THINK_FADE=5,THINK_VAL={p:1,n:3,b:3,r:5,q:9,k:99}
// Der alte globale Zähler bleibt Lesebestand. Je Motiv höchstens fünf verschiedene Stellungen.
function thinkKey(){
 if(mode==='study'&&STUDY)return STUDY.goal
 if(mode==='endg')return 'end-'+ENDG[EG.i].id
 if(mode==='tactic')return 'tac-'+String(TC.own?.t||TC.focus||TC.p?.themes||'mixed').split(' ')[0]
 return 'game'
}
function thinkState(key=thinkKey()){
 const all=HJ.s?.guidance
 return all?.[key]||{positions:[],off:false}
}
function thinkFen(fen){return fen.split(' ').slice(0,4).join(' ')}
function thinkCount(solo,key=thinkKey(),fen){
 if(!HJ.s||key==='game')return
 const all=HJ.s.guidance||={}
 if(solo&&!fen)return
 const t=all[key]||={positions:[],off:false}
 // Ein Ergebnis pro Aufgabe. Zwei Fehler in den letzten drei aktivieren die Frage erneut.
 t.recent=[...(t.recent||[]),solo].slice(-3)
 if(!solo){
  if(t.recent.filter(ok=>!ok).length>=2)thinkRestore(t)
  return
 }
 const pos=thinkFen(fen)
 if(!t.off&&!t.positions.includes(pos))t.positions.push(pos)
 t.off=t.positions.length>=THINK_FADE
}
function thinkRestore(t){
 t.off=false
 t.positions=t.positions.slice(-3)
 t.recent=[]
}
function thinkOn(){thinkRestore(thinkState());hjSave()}
function thinkTurn(g,c){const f=g.fen().split(' ');f[1]=c;f[3]='-';const t=new Chess();return t.load(f.join(' '))?t:null}
function thinkDefended(g,sq){const p=g.get(sq);return!!p&&STUDY_SQ.some(x=>x!==sq&&g.get(x)?.color===p.color&&studyHits(g,x,sq))}
// Situation: Schach und Drohungen zuerst, dann ungedeckte Ziele, gedeckte Schläge, letzter Zug, Kandidaten.
// Auch beim Auswählen eines Feldes wird neu gezeichnet. Nur die letzte Stellung zwischenspeichern.
let thinkLast
function thinkPick(g){
 const key=thinkFen(g.fen())+'|'+!!g.history().length
 if(thinkLast?.key!==key)thinkLast={key,value:thinkQuestion(g)}
 return thinkLast.value
}
function thinkQuestion(g){
 const me=g.turn(),foe=me==='w'?'b':'w'
 if(g.in_check())return 2
 const opp=thinkTurn(g,foe)
 if(g.moves().some(m=>m.endsWith('#')))return 6
 if(opp&&opp.moves().some(m=>m.endsWith('#')))return 7
 if(opp&&opp.moves({verbose:true}).some(m=>m.captured&&m.captured!=='k'&&(!thinkDefended(g,m.to)||THINK_VAL[m.piece]<THINK_VAL[m.captured])))return 2
 const caps=g.moves({verbose:true}).filter(m=>m.captured)
 if(caps.some(m=>!thinkDefended(g,m.to)))return 3
 if(caps.length)return 5
 if(g.history().length)return 1
 return 4
}
function thinkText(g,mentor){
 const k=thinkPick(g)
 // Abwehr hat Vorrang, auch vor dem Schwerpunkt des Mentors.
 if(k===2||k===6||k===7||!mentor)return T('think.q'+k)
 const all=g.moves({verbose:true}),caps=all.filter(m=>m.captured)
 if(mentor==='gustav'&&g.history().length)return T('think.gustav')
 if(mentor==='erna'&&caps.length){const t=caps[0].piece;return T(t==='r'?'think.erna.r':t==='q'?'think.erna.q':'think.erna')}
 if(mentor==='theo')return T(all.filter(m=>m.captured||/[+#]/.test(m.san)).length>=2?'think.theo2':'think.theo')
 if(mentor==='fridolin')return T('think.fridolin')
 if(mentor==='irina')return T(caps.length?'think.irina.x':'think.irina')
 return T('think.q'+k)
}
function thinkHTML(g,mentor){
 if(thinkState().off)return`<span class="thinkQ"><button type="button" class="btn thinkShow" data-think>${esc(T('think.show'))}</button></span>`
 return`<span class="thinkQ">${esc(thinkText(g,mentor))}</span>`
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-think]');if(!b)return;e.preventDefault();thinkOn();draw()})
// Übersehene Wirkung eines Zugs, nur mit legalen Antworten aus der Bibliothek.
function errExplain(g,u){
 const a=new Chess(g.fen()),m=mvUci(a,u)
 if(!m||a.in_checkmate())return null
 const rep=a.moves({verbose:true}).filter(x=>x.to===m.to).sort((x,y)=>THINK_VAL[x.piece]-THINK_VAL[y.piece])[0]
 if(!rep)return null
 return{text:T((m.captured?'err.cover.':'err.att.')+rep.piece,{d:rep.from,t:m.to}),line:[m.from+m.to+(m.promotion||''),rep.from+rep.to+(rep.promotion||'')]}
}
/* Wiederholung nach Lernbedarf (1.68.0). Je Motiv: nächster lokaler Übungstag, Stufe, letztes bewertetes Ergebnis.
   Lerntage 1, 2, 4, 8, 15, 30: Abstände 1, 2, 4, 7, 15 Tage, gerechnet ab dem tatsächlichen Übungstag.
   Hilfe oder Fehler: am Folgetag wieder. Höchstens ein Ergebnis je Motiv und Tag, Zusatzrunden zählen nicht. */
const STUDY_GAPS=[1,2,4,7,15],STUDY_GOALS=['take','hold','mate'],STUDY_UP=3
// Lokale Kalendertage. new Date(y,m,d+n) bleibt bei Zeitumstellung und Monatswechsel richtig.
function studyAddDay(day,n){
 const [y,m,d]=day.split('-').map(Number),t=new Date(y,m-1,d+n)
 return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')
}
// Alte Spielstände ohne Termine: alle drei Motive heute fällig, Grundstufe, ohne rückwirkende Nachweise.
function studySchedAll(){
 const log=HJ.s.study
 if(!log?.intro)return null
 if(!log.sched){log.sched={};for(const g of STUDY_GOALS)log.sched[g]={next:hjToday(),step:0,lvl:0,last:null,day:null};hjSave()}
 return log.sched
}
function studyDue(){
 const S=studySchedAll(),today=hjToday()
 if(!S)return[]
 return STUDY_GOALS.filter(g=>!S[g]||S[g].next<=today).sort((a,b)=>(S[a]?.next||'').localeCompare(S[b]?.next||''))
}
// Ein Ergebnis je Aufgabe: help (Fehler, Tipp, Vorführung) oder clean (erster bewertbarer Versuch richtig, ohne Hilfe).
function studySchedule(s,log,today){
 if(s.entry||!STUDY_GOALS.includes(s.goal)||exDef(s.kind)||s.kind==='hoe1')return
 const S=log.sched||={},e=S[s.goal]||={next:today,step:0,lvl:0,last:null,day:null}
 if(e.day===today)return
 const res=s.help||s.shown?'help':'clean',due=!e.next||e.next<=today||s.kind==='intro'
 if(res==='help'){e.step=0;e.next=studyAddDay(today,1);e.last=res;e.day=today;return}
 // Eine freiwillige richtige Lösung verschiebt keinen Termin.
 if(!due)return
 e.step=Math.min(e.step+1,STUDY_GAPS.length)
 e.next=studyAddDay(today,STUDY_GAPS[e.step-1])
 if(e.step>=STUDY_UP&&e.lvl<STUDY_TIERS[s.goal].length-1&&studyLevel(s.id)>=studyLevel(STUDY_TIERS[s.goal][e.lvl][0])){e.lvl++}
 e.last=res;e.day=today
}
// Drei Aufgaben, je Motiv eine. Unbekannte Stellungen der aktuellen Stufe bevorzugen (Transfer), sonst
// unbekannte der unteren Stufen, sonst die am längsten nicht gesehene bekannte (Wiederholung).
function studyRoundIds(){
 const log=HJ.s.study||{},S=studySchedAll()||{},side=log.side==='w'?'b':'w'
 log.side=side
 return STUDY_GOALS.map(g=>studyPick(g,S[g]?.lvl||0,side,log))
}
function studyPick(goal,lvl,side,log){
 const tiers=STUDY_TIERS[goal],ok=id=>STUDY_BANK[id][0].endsWith(' '+side)&&studyValid(id)
 const fresh=id=>!studySeen(log,studyPosition(id))
 for(let t=Math.min(lvl,tiers.length-1);t>=0;t--){const f=tiers[t].filter(id=>ok(id)&&fresh(id));if(f.length)return f[0]}
 const known=tiers[Math.min(lvl,tiers.length-1)].filter(ok)
 return known.sort((a,b)=>(log.last?.[a]||'').localeCompare(log.last?.[b]||''))[0]||tiers[0][0]
}
// Unklare Stellungen werden nicht gewertet: legale Stellung, Zugrecht, Musterzug, Antwort und Ziel müssen stimmen.
const STUDY_OK={}
function studyValid(id){
 if(id in STUDY_OK)return STUDY_OK[id]
 return STUDY_OK[id]=(()=>{try{return!!studyInfo(id).valid}catch(e){return false}})()
}
// Alles, was eine Aufgabe ausmacht, aus der Stellung abgeleitet.
function studyInfo(id){
 const [fen,mv,goal,reply]=STUDY_BANK[id],meta=STUDY_META[id]||{},line=Array.isArray(mv)?mv:[mv]
 const g=new Chess(fen+' - - 0 1'),side=fen.slice(-1),info={id,goal,side,lvl:studyLevel(id),move:line[0],valid:false}
 if(g.turn()!==side||g.in_check()||g.in_checkmate())return info
 const a=new Chess(g.fen()),m=mvUci(a,line[0]);if(!m)return info
 const legal=g.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||''))
 const mateIn1=b=>b.moves({verbose:true}).find(x=>{const c=new Chess(b.fen());c.move(x.san);return c.in_checkmate()})
 const val={p:1,n:3,b:3,r:5,q:9}
 if(goal==='take'||goal==='hold'){
  const rec=a.moves({verbose:true}).filter(x=>x.to===m.to).sort((x,y)=>val[x.piece]-val[y.piece])[0],threat=mateIn1(a)
  const gain=val[m.captured]-(rec?val[m.piece]:0)
  // Legale Gegenantwort: Matt, Rückschlag oder sonst der erste legale Zug (ohne Wertung).
  const any=a.moves({verbose:true})[0]
  info.reply=threat?threat.from+threat.to:rec?rec.from+rec.to:any?any.from+any.to:null
  info.alts=[goal==='take'?line[0]:'pass'];info.wrong=goal==='take'?'pass':line[0]
  info.why=meta.trade?'learn.trade':meta.taboo?'learn.taboo':'learn.'+goal
  // Schlagen ist richtig, wenn kein Matt droht und der Tausch nichts kostet.
  info.valid=!!m.captured&&(goal==='take')===(!threat&&gain>0)&&(!reply||info.reply===reply)&&!!info.reply
 }else if(goal==='mate'){
  info.alts=legal.filter(u=>{const c=new Chess(g.fen());mvUci(c,u);return c.in_checkmate()})
  info.wrong=meta.lure||legal.find(u=>!info.alts.includes(u)&&/x|\+/.test(new Chess(g.fen()).move({from:u.slice(0,2),to:u.slice(2,4),promotion:'q'})?.san||''))||null
  info.why='learn.sol.mate';info.reply=null
  info.valid=info.alts.includes(line[0])&&(!meta.lure||legal.includes(meta.lure)&&!info.alts.includes(meta.lure))
 }else{info.alts=[line[0]];info.valid=true}
 return info
}
/* Offene Aufgaben (1.69.0): „Du bist am Zug. Was würdest du spielen?“ Vor dem ersten Zug verrät nichts das Motiv.
   Bewertung nur, wo sie sich an der Stellung prüfen lässt (Matt, Material, Sicherheit). Sonst eine Erklärung ohne Fehlwertung.
   Erste eigene Entscheidung, Hilfe und späterer Erfolg werden getrennt gespeichert (HJ.s.study.mixed). */
const OPEN_VAL={p:1,n:3,b:3,r:5,q:9,k:0}
// Weiß am Zug. Die schwarze Fassung entsteht durch Spiegeln (gleiche Stellung, vertauschte Farben).
const OPEN_SRC=[
 {id:'o-mate',theme:'mate',fen:'6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1'},
 {id:'o-defend',theme:'defend',fen:'3r2k1/5ppp/n7/8/8/8/5PPP/R5K1 w - - 0 1'},
 {id:'o-save',theme:'save',fen:'6k1/3p1ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1',moves:['d7d5']},
 {id:'o-win',theme:'win',fen:'6k1/3b1ppp/p7/1n6/8/8/1Q3PPP/3R2K1 w - - 0 1'},
 {id:'o-trade',theme:'exchange',fen:'3q1rk1/5ppp/8/8/8/8/5PPP/3Q1RK1 w - - 0 1'},
 // Strategische Aufgaben: nur geprüfte, gleichwertige Züge gelten als gut, andere sichere Züge bleiben ohne Wertung.
 {id:'o-develop',theme:'develop',moves:['e2e4','e7e5','g1f3','b8c6'],good:['f1c4','f1b5','b1c3','d2d4']},
 {id:'o-castle',theme:'castle',moves:['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','d2d3','g8f6'],good:['e1g1']}
]
const OPEN_THEMES=OPEN_SRC.map(x=>x.theme)
function openMirrorFen(fen){
 const [b,t,c,e,h,n]=fen.split(' ')
 const sw=x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase()
 const board=b.split('/').reverse().map(r=>[...r].map(x=>/[a-z]/i.test(x)?sw(x):x).join('')).join('/')
 const cas=c==='-'?'-':[...c].map(sw).sort((x,y)=>'KQkq'.indexOf(x)-'KQkq'.indexOf(y)).join('')
 return [board,t==='w'?'b':'w',cas,e==='-'?'-':e[0]+(9-+e[1]),h||0,n||1].join(' ')
}
const openMirrorUci=u=>u.slice(0,1)+(9-+u[1])+u.slice(2,3)+(9-+u[3])+u.slice(4)
const OPEN={}
for(const x of OPEN_SRC){
 const g=new Chess(x.fen||START_FEN),moves=x.moves||[]
 for(const u of moves.slice(0,-1))mvUci(g,u)
 const pre=g.fen(),last=moves[moves.length-1]||null
 OPEN[x.id+'-w']={id:x.id+'-w',theme:x.theme,pre,last,good:x.good||null}
 OPEN[x.id+'-b']={id:x.id+'-b',theme:x.theme,pre:openMirrorFen(pre),last:last&&openMirrorUci(last),good:x.good?x.good.map(openMirrorUci):null}
}
function openBoard(id){const o=OPEN[id],g=new Chess(o.pre);if(o.last)mvUci(g,o.last);return g}
function openMate(g){return g.moves({verbose:true}).find(x=>{const c=new Chess(g.fen());c.move(x.san);return c.in_checkmate()})}
// Größter Materialverlust durch einen legalen gegnerischen Schlag, mit eigenem Rückschlag verrechnet.
function openWorst(a){
 let loss=0,line=null
 for(const x of a.moves({verbose:true}).filter(x=>x.captured)){
  const b=new Chess(a.fen());b.move(x.san)
  const back=b.moves({verbose:true}).some(y=>y.to===x.to),gain=OPEN_VAL[x.captured]-(back?OPEN_VAL[x.piece]:0)
  if(gain>loss){loss=gain;line=x.from+x.to}
 }
 return{loss,line}
}
// good | bad | unclear, mit Grund und einer legalen Gegenantwort.
function openJudge(g,o,u){
 const a=new Chess(g.fen()),m=mvUci(a,u)
 if(!m)return null
 if(a.in_checkmate())return{r:'good',why:'mate'}
 const mt=openMate(a)
 if(mt)return{r:'bad',why:'mate',reply:mt.from+mt.to}
 const w=openWorst(a),net=(m.captured?OPEN_VAL[m.captured]:0)-w.loss
 const any=a.moves({verbose:true}).sort((x,y)=>(y.captured?1:0)-(x.captured?1:0))[0],reply=w.line||(any?any.from+any.to:null)
 if(o.theme==='mate')return{r:'bad',why:'miss',reply}
 if(w.loss>0&&net<0)return{r:'bad',why:'loss',reply:w.line}
 if(o.good)return o.good.includes(u)?{r:'good',why:o.theme,reply}:{r:'unclear',reply}
 if(o.theme==='defend'||o.theme==='save')return{r:'good',why:o.theme,reply}
 if(o.theme==='win')return net>0?{r:'good',why:'win',reply}:{r:'unclear',reply}
 if(o.theme==='exchange')return m.captured&&net>=0?{r:'good',why:'exchange',reply}:{r:'unclear',reply}
 return{r:'unclear',reply}
}
function openMoves(g){return g.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||''))}
function openSplit(g,o){
 const out={good:[],bad:[],unclear:[]}
 for(const u of openMoves(g))out[openJudge(g,o,u).r].push(u)
 // Verlockende Fehler zuerst: Schläge und Schachgebote.
 const lure=u=>{const c=new Chess(g.fen()),m=mvUci(c,u);return m&&(m.captured||c.in_check())?0:1}
 out.bad.sort((x,y)=>lure(x)-lure(y))
 return out
}
// Drei Aufgaben mit gemischten Themen, Farben im Wechsel. Kein Thema im Titel.
function openRound(){
 const log=HJ.s.study||={},n=log.mixedN||0
 log.mixedN=n+1
 return[0,1,2].map(k=>OPEN_SRC[(n*3+k)%OPEN_SRC.length].id+'-'+((n+k)%2?'b':'w'))
}
function openAnswer(u){
 const s=STUDY,o=OPEN[s.id]
 if(s.done||s.follow)return
 sel=null
 const j=openJudge(s.g,o,u)
 if(!j)return
 const log=HJ.s.study||={},r=(log.mixed||={})[s.id]||={}
 // Erste eigene Entscheidung, unabhängig von späteren Versuchen.
 if(!r.first){r.first=j.r;r.day=hjToday();r.help=!!s.help;hjSave()}
 s.tried=true
 if(j.r==='good'){mvUci(s.g,u);s.actual=u;s.why=j.why;s.err=j.reply?[j.reply]:null;studyFinish();return}
 if(j.r==='bad'){s.wrong=true;s.misses++;s.note=T('open.bad.'+j.why,{m:j.reply?studyMove(j.reply):''});s.err=j.reply&&j.why!=='miss'?[u,j.reply]:null}
 else{s.note=T('open.unclear');s.err=null}
 hintSq=null;draw()
}
// Methodische Hilfe nur auf Wunsch. Jeder Mentor auf seine Art, die Bewertung bleibt dieselbe.
function openHelp(){
 const s=STUDY,o=OPEN[s.id]
 if(s.done||s.follow||s.helped)return
 s.help=s.helped=true
 const id=studyCoach().id,sp=openSplit(s.g,o),good=sp.good[0],m=studyMove
 if(id==='erna'){s.note=T('help.erna',{m:m(good)});hintSq=good.slice(0,2)}
 else if(id==='theo'){const pair=[good,sp.bad[0]||sp.good[1]||sp.unclear[0]].filter(Boolean).sort();s.note=T('help.theo',{a:m(pair[0]),b:m(pair[1]||pair[0])})}
 else if(id==='fridolin')s.note=T('help.fridolin',{a:m(sp.bad[0]||good)})
 else if(id==='gustav'&&s.g.history().length){const h=s.g.history({verbose:true}).pop();s.note=T('help.gustav',{m:m(h.from+h.to)})}
 else if(id==='irina')s.note=T('help.irina')
 else s.note=thinkText(s.g,'')
 s.err=null;draw()
}
function openCard(s){
 const ot=$('otext'),last=s.i+1===s.ids.length,solo=!s.help&&!s.wrong
 $('otitle').textContent=T('open.title')
 $('olabel').textContent=s.done?(solo?T('learn.clean'):trRaw('Gelöst – mit Hilfe.')):T('open.ask')
 const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='btn studyFollow';b.textContent=t;b.onclick=f;const p=document.createElement('p');p.append(b);ot.append(p)}
 if(s.follow){ot.textContent=s.err.map(studyMove).join(' · ');extRow('',T('err.back'),'b');$('prepa').classList.add('hide');$('prepa').disabled=$('prepb').disabled=false;return}
 if(s.done){
  ot.textContent=T('open.good.'+s.why,{m:studyMove(s.actual)})
  if(s.err)btn(T('open.reply'),studyFollow)
  extRow('',last?T('train.back'):T('train.next'),'b');$('prepa').classList.add('hide')
 }else{
  ot.textContent=s.note||''
  if(s.note&&s.err)btn(T('err.follow'),studyFollow)
  extRow(T('open.help'),'','none');$('prepb').classList.add('hide');$('prepa').classList.toggle('hide',!!s.helped)
 }
 $('prepa').disabled=$('prepb').disabled=false
}
if(window.__NC?.tournament){
 const tile=$('tournament');
 const destination=new URL(window.__NC.tournament,location.origin);
 destination.searchParams.set('lang',LANG);
 tile.href=destination.href;
 tile.querySelector('.oav').innerHTML=icon('trophy');
 tile.classList.remove('hide');
}
{const b=document.getElementById('zshare');if(b&&window.__SERVER){b.classList.remove('hide');b.onclick=()=>{try{soShareOpen()}catch(e){stErr(e)}}}}
function setView(v){try{zenOff()}catch(e){stErr(e)}return setView0(v)}
function setView0(v){
 JourneyAtlas.unmount();
 if(view==='game'&&v!=='game'){
  if(Z.busy||P.busy){Z.mode='plain';Z.busy=false;P.busy=false;Z.check=null;P.turn=null}
  ZV=null
 }
 if(view==='mini'&&v!=='mini'){
  MGS.rid++
  mode='learn'
  $('mgOpponent').replaceChildren()
 }
 OTRAIN=null;
 try{if(view=='spiel'&&v!='spiel')spSave()}catch(e){stErr(e)}
 view=v;ls.set('ot-view',v==='mini'?'held':v==='study'?'training':v);if(v=='auto'||v=='man')ls.set('ot-openmode',v);
 const tab=tabOf(v);if(LVIEWS.includes(v)){ls.set('ot-lsub',v=='auto'||v=='man'?'open':v);ls.set('ot-tarea','lernen')}if(UVIEWS.includes(v)){ls.set('ot-usub',v);ls.set('ot-tarea','ueben')}
 const gm=v=='game',sp=v=='spiel',hv=v=='held',td=v=='heute'||v=='training',tv=v=='coach'||hv||td;$('tview').classList.toggle('hide',v!='coach');if(v=='coach')try{pvApply()}catch(e){stErr(e)}$('hview').classList.toggle('hide',!hv);$('today').classList.toggle('hide',!td);
 $('sw').querySelectorAll('button').forEach(b=>{const on=b.dataset.v==tab;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});subSel();
 infoBlocks(v);closeTrainer();$('preprow').classList.add('hide');PR.drill=null;$('prepa').disabled=false;$('prepb').disabled=false;
 document.body.classList.toggle('spielv',sp||['study','taktik','endspiel','mini'].includes(v));
 $('autobox').classList.add('hide');$('manbox').classList.toggle('hide',v!='man');
 if(v=='man'){$('rep').value='custom';const pk=ls.get('ot-pick','');W=Math.max(0,DATA.findIndex(d=>d.lines.includes(line)));if(pk&&BOOT){const[k,n]=pk.split('|');const wi=DATA.findIndex(d=>d.key==k);if(wi>=0){const l=DATA[wi].lines.find(x=>x.name==n);if(l){W=wi;line=l}}}$('manbox').dataset.init=1}
 else if(v=='auto'&&$('rep').value=='custom')$('rep').value='0';
 $('gmain').classList.toggle('hide',!gm);$('zen').classList.toggle('hide',!gm);if(!gm){Z.open=false;sheet(null)}document.querySelector('.note').classList.toggle('hide',v!='auto'&&v!='man');$('grid').classList.toggle('hide',gm||tv);$('head').classList.toggle('game',gm);$('info').classList.toggle('hide',gm||tv);
 trainingBar(v)
 syncTopAction()
 if(tv){if(mode=='game')mode='learn';reqId++;thinking=false;busy=false;document.querySelector('.note').classList.add('hide');BOOT=false;if(hv)hjOpen();else if(td){window.scrollTo(0,0);if(HJ.s&&$('today').childElementCount)tdRender();if(v==='heute'||!$('trainingFree'))tdOpen()}else tvOpen();return}
 if(gm){mode='game';reqId++;thinking=false;busy=false;game=null;sel=null;hintSq=errSq=null;prevKey=null;
  ['colrow','drillrow','playrow','promo','confirm'].forEach(id=>$(id).classList.add('hide'));$('nav').classList.remove('hide');
  msg('');trace('');flip=GV.my=='b';BOOT=false;gRender();draw();return}
 if(mode=='game'){mode='learn';prevKey=null}
 if(v==='mini'){BOOT=false;return}
 if(sp){loadCust();loadBots();loadOppResults();BOOT=false;if(SP.startMoves&&SP.startMoves.length){oTab('spiel','list');renderChars();setMode('play',true);return}spSelEnter('list');return}
 if(v=='gegner'){oTab('gegner','list');$('botmake').classList.toggle('hide',!window.__SERVER);$('botmakeoff').classList.toggle('hide',!!window.__SERVER);loadCust();BOOT=false;openPrep(ls.get('ot-gegner',SP.c));loadBots();return}
 if(v==='study'){BOOT=false;extEnter('study');studyLoad();return}
 if(v=='taktik'){BOOT=false;tacOpen();return}
 if(v=='endspiel'){BOOT=false;endOpen();return}
 if(v=='auto'){const r=REP[+$('rep').value||0];W=r.w;line=r.line;side=r.side}
 allB=false;info();renderWhite();renderBlack();if(v=='man')pickOpen(BOOT?!ls.get('ot-pick',''):true);repLabel();BOOT=false;setMode(['drill','learn'].includes(mode)?mode:'learn',true);
}
$('sw').querySelectorAll('button').forEach(b=>b.onclick=()=>goTab(b.dataset.v));
document.addEventListener('keydown',e=>{if(view==='training'||view==='heute'||mode=='tactic'||Z.open||$('nav').classList.contains('hide')||e.target.tagName=='TEXTAREA'||e.target.tagName=='INPUT'||e.target.tagName=='SELECT')return;if(e.key=='ArrowRight'){$('bn').click();e.preventDefault()}if(e.key=='ArrowLeft'){$('bp').click();e.preventDefault()}});

{const sel=$('zlang');sel.innerHTML=L10N.langs.map(l=>`<option value="${l}"${l==LANG?' selected':''}>${esc(L10N.names[l]||l)}</option>`).join('');sel.onclick=e=>e.stopPropagation();sel.onchange=()=>{ls.set('ot-lang',sel.value);location.reload()}}
document.documentElement.lang=LANG;applyT();
(async()=>{if(!window.__SERVER||typeof api!='function')return;try{const o=await api('/api/l10n');const j=JSON.stringify(o||{});if(j!=ls.get('ot-l10o','{}')){ls.set('ot-l10o',j);L10O=o||{};applyT();try{coMenu()}catch(e){stErr(e)}if(view=='coach')tvRender()}}catch(e){stErr(e)}})();
gInit();
if(window.__SERVER)srvInit();
{const s0=ls.get('ot-rep','0');if(REP[+s0])$('rep').value=s0}
if(window.__NC){const zn=$('znav');if(zn&&!$('zflip2')){const b=document.createElement('button');b.className='zarr';b.id='zflip2';b.setAttribute('aria-label',T('menu.flip'));b.title=T('menu.flip');b.innerHTML='<svg class="ic" viewBox="0 0 24 24"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>';b.onclick=()=>$('zflip').click();zn.appendChild(b)}}
/* Beim Öffnen immer „Heute“ – außer ein Link führt woandershin */
setView(/(match|go)=/.test(location.hash)&&['man','game','spiel','gegner','taktik','endspiel','coach','held'].includes(ls.get('ot-view','auto'))?ls.get('ot-view','auto'):'heute');
{const m=/match=(\d+)/.exec(location.hash);if(m)setTimeout(()=>mtOpen(+m[1]),300)}
{const m=/go=([a-z]+)/.exec(location.hash);if(m)setTimeout(()=>{try{const g=m[1];
 if(g=='imp'){goPartien()}
 else if(['sync','exp'].includes(g)){if(view!='game')setView('game');setTimeout(()=>$(g=='sync'?'zsync':'zexp').click(),200)}
 else if(g=='expo')$('zexpo').click();
 else if(g=='reset'){try{stgResetAsk()}catch(e){stErr(e)}}
 else if(g=='inbox'){goTab('trainer');setTimeout(async()=>{await soLoad();soInbox()},600)}
 else if(g=='daily'){(async()=>{await soLoad();soDaily()})()}
 else if(g=='log'){if(view!='game')setView('game');setTimeout(()=>sheet('zlogsheet'),200)}
 history.replaceState(null,'',location.pathname+location.search)}catch(e){stErr(e)}},400)}
/* ================= Brett-Layout ab 700 px (Designentscheidung 09) =================
   Unter 700 px bleibt alles wie bisher. 700–959: eine Spalte, Brettkante aus verfügbarer Höhe.
   Ab 960 (wenn Brett ≥ 384 und rechts ≥ 344 passen): links Brett und Zugnavigation, rechts im Seitenbereich #bside
   Zugrecht/Aufgabe (#ocard), Aktionen, Wertung und Spielzeilen, darunter #info. Dieselben Knoten werden verschoben,
   nie kopiert. Gemessen wird nur bei Ansichts-, Modus-, Größen- oder Sprachwechsel – nicht beim Zug oder Uhrtick. */
const BL={ids:['ocard','preprow','colrow','drillrow','corow','playrow','promo','msg','stat','trace'],mode:'',raf:0};
function blActive(){const g=$('grid');return!!g&&!g.classList.contains('hide')&&!document.body.classList.contains('spsel')&&!!document.querySelector('.bwrap .bbox')}
function blWide(){return window.matchMedia&&matchMedia('(min-width:700px)').matches}
function blTwoFits(){const m=document.querySelector('main');if(!m)return false;const cs=getComputedStyle(m),w=Math.min(1088,window.innerWidth-48);return window.matchMedia('(min-width:960px)').matches&&w-24-344>=384}
function blPlace(two,on){const nav=$('nav');if(!nav)return;const bw=nav.parentElement,act=document.activeElement;let side=$('bside');
 if(two){if(!side){side=document.createElement('div');side.id='bside';side.className='bside'}if(side.parentElement!==$('grid'))$('grid').insertBefore(side,$('info'));
  BL.ids.forEach(id=>{const e=$(id);if(e&&e.parentElement!==side)side.appendChild(e)})}
 else{let ref=nav;BL.ids.forEach(id=>{const e=$(id);if(!e)return;if(e.parentElement!==bw||e.previousElementSibling!==ref)ref.after(e);ref=e})}
 // Wertung nach den Aktionen (ab 700 px); auf dem Handy bleibt sie wie bisher in der Karte. Vor dem Entfernen von #bside umhängen.
 const tr=$('tacrate'),pr=$('preprow'),oc=$('ocard');if(tr&&pr&&oc){if(on){if(tr.previousElementSibling!==pr)pr.after(tr)}else if(tr.parentElement!==oc)oc.appendChild(tr)}
 if(!two&&side)side.remove()
 if(act&&act!==document.body&&document.activeElement!==act&&act.isConnected)try{act.focus({preventScroll:true})}catch(e){stErr(e)}}
function blMeasure(two){const box=document.querySelector('.bwrap .bbox');if(!box)return;
 const m=document.querySelector('main'),H=(window.visualViewport&&window.visualViewport.height)||window.innerHeight;
 const inner=Math.min(1088,window.innerWidth-48);
 const W=two?inner-24-344:Math.min(inner,(m?m.clientWidth:window.innerWidth)-32);
 const Y=box.getBoundingClientRect().top+window.scrollY;
 // U: notwendige Elemente unter dem Brett im linken Stapel (zwei Spalten: nur Zugnavigation)
 let U=0;for(let e=box.nextElementSibling;e;e=e.nextElementSibling){if(!e.getClientRects().length)continue;const cs=getComputedStyle(e);U+=e.offsetHeight+parseFloat(cs.marginTop||0)+parseFloat(cs.marginBottom||0)+8}
 if(!two){const zh=document.querySelector('#ocard>.zhead');if(zh&&zh.getClientRects().length)U=Math.max(0,U-zh.offsetHeight)}
 let k=8*Math.floor(Math.min(640,W,H-Y-U-24)/8);
 if(k<384)k=Math.min(384,8*Math.floor(W/8));
 document.body.style.setProperty('--bk',k+'px')}
function blLayout(){BL.raf=0;try{bzLayout()}catch(e){stErr(e,'Analyse-Layout')}
 const on=blActive()&&blWide(),two=on&&blTwoFits(),mode=on?(two?'2':'1'):'';
 document.body.classList.toggle('brett1',mode==='1');document.body.classList.toggle('brett2',mode==='2');
 if(mode!==BL.mode){blPlace(mode==='2',!!mode);BL.mode=mode}
 if(!on){document.body.style.removeProperty('--bk');return}
 blMeasure(two);
 try{const b=$('board');if(b&&b.__cg)b.__cg.redrawAll()}catch(e){stErr(e)}
 try{syncTopAction()}catch(e){stErr(e)}}
/* Analysebrett #zboard (Partieanalyse, Fehler-Puzzle) ab 700 px: 700–959 eine Spalte mit Aufgabe über dem Brett,
   ab 960 Erklärung (.zcard) und Aktionen (.zfoot) rechts neben dem Brett, die Detailstatistik (#gmain) darunter.
   Nur CSS-Raster (body.zen1/zen2), keine verschobenen Knoten: #zen-Selektoren bleiben gültig. */
const BZ={mode:''};
function bzActive(){const z=$('zen');return!!z&&!z.classList.contains('hide')&&z.classList.contains('inline')&&!!z.getClientRects().length}
function bzLayout(){const on=bzActive()&&blWide(),two=on&&blTwoFits(),mode=on?(two?'2':'1'):'';
 document.body.classList.toggle('zen1',mode==='1');document.body.classList.toggle('zen2',mode==='2');
 BZ.mode=mode
 if(!on){document.body.style.removeProperty('--zk');return}
 const box=$('zen').querySelector('.zbbox'),H=(window.visualViewport&&window.visualViewport.height)||window.innerHeight,inner=Math.min(1088,window.innerWidth-48);
 const W=two?inner-24-344:Math.min(inner,window.innerWidth-32),Y=box.getBoundingClientRect().top+window.scrollY;
 // U: sichtbare Elemente unter dem Brett (Zugnavigation, in einer Spalte zusätzlich Aufgabe und Aktionen)
 let U=0;const below=[$('znav')].concat(two?[]:[$('zen').querySelector('.zfoot')]);for(const e of below){if(e&&e.getClientRects().length)U+=e.offsetHeight+12}
 let k=8*Math.floor(Math.min(640,W,H-Y-U-24)/8);if(k<384)k=Math.min(384,8*Math.floor(W/8));
 document.body.style.setProperty('--zk',k+'px');try{const b=$('zboard');if(b&&b.__cg)b.__cg.redrawAll()}catch(e){stErr(e)}}
function blQueue(){if(BL.raf)return;BL.raf=requestAnimationFrame(()=>{try{blLayout()}catch(e){stErr(e,'Brett-Layout')}})}
window.addEventListener('resize',blQueue);
try{window.visualViewport&&window.visualViewport.addEventListener('resize',blQueue)}catch(e){stErr(e)}
{const v0=setView0;setView0=function(){const r=v0.apply(this,arguments);blQueue();return r}}
{const s0=setMode;setMode=function(){const r=s0.apply(this,arguments);blQueue();return r}}
{const e0=extEnter;extEnter=function(){const r=e0.apply(this,arguments);blQueue();return r}}
try{new MutationObserver(blQueue).observe($('zen'),{attributes:true,attributeFilter:['class']})}catch(e){stErr(e)}
// Neue Aufgabe oder Lösung ändert die Höhe der Karte über dem Brett: in einer Spalte neu messen (kein Uhrtick, kein Zug ohne Textwechsel).
try{let h0=0;new ResizeObserver(()=>{const c=document.querySelector('#zen .zcard');if(!c||!document.body.classList.contains('zen1'))return;const h=c.offsetHeight;if(Math.abs(h-h0)>4){h0=h;blQueue()}}).observe(document.querySelector('#zen .zcard'))}catch(e){stErr(e)}
blQueue();

