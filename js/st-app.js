(()=>{var ze=["white","black"];var L=["a","b","c","d","e","f","g","h"],j=["1","2","3","4","5","6","7","8"];var Le=[...j].reverse(),re=Array.prototype.concat(...L.map(e=>j.map(o=>e+o))),P=e=>re[8*e[0]+e[1]],p=e=>[e.charCodeAt(0)-97,e.charCodeAt(1)-49];var ne=re.map(p);function $e(e){let o,r=()=>(o===void 0&&(o=e()),o);return r.clear=()=>{o=void 0},r}var Ie=()=>{let e;return{start(){e=performance.now()},cancel(){e=void 0},stop(){if(!e)return 0;let o=performance.now()-e;return e=void 0,o}}},te=e=>e==="white"?"black":"white",z=(e,o)=>{let r=e[0]-o[0],n=e[1]-o[1];return r*r+n*n},Z=(e,o)=>e.role===o.role&&e.color===o.color,H=e=>(o,r)=>[(r?o[0]:7-o[0])*e.width/8,(r?7-o[1]:o[1])*e.height/8],S=(e,o)=>{e.style.transform=`translate(${o[0]}px,${o[1]}px)`},ve=(e,o,r=1)=>{e.style.transform=`translate(${o[0]}px,${o[1]}px) scale(${r})`},G=(e,o)=>{e.style.visibility=o?"visible":"hidden"},N=e=>{var o;if(e.clientX||e.clientX===0)return[e.clientX,e.clientY];if(!((o=e.targetTouches)===null||o===void 0)&&o[0])return[e.targetTouches[0].clientX,e.targetTouches[0].clientY]},ie=e=>e.button===2,M=(e,o)=>{let r=document.createElement(e);return o&&(r.className=o),r};function ce(e,o,r){let n=p(e);return o||(n[0]=7-n[0],n[1]=7-n[1]),[r.left+r.width*n[0]/8+r.width/16,r.top+r.height*(7-n[1])/8+r.height/16]}var $=(e,o)=>Math.abs(e-o),Io=e=>(o,r,n,t)=>$(o,n)<2&&(e==="white"?t===r+1||r<=1&&t===r+2&&o===n:t===r-1||r>=6&&t===r-2&&o===n),be=(e,o,r,n)=>{let t=$(e,r),i=$(o,n);return t===1&&i===2||t===2&&i===1},je=(e,o,r,n)=>$(e,r)===$(o,n),Fe=(e,o,r,n)=>e===r||o===n,we=(e,o,r,n)=>je(e,o,r,n)||Fe(e,o,r,n),jo=(e,o,r)=>(n,t,i,c)=>$(n,i)<2&&$(t,c)<2||r&&t===c&&t===(e==="white"?0:7)&&(n===4&&(i===2&&o.includes(0)||i===6&&o.includes(7))||o.includes(i));function Fo(e,o){let r=o==="white"?"1":"8",n=[];for(let[t,i]of e)t[1]===r&&i.color===o&&i.role==="rook"&&n.push(p(t)[0]);return n}function ye(e,o,r){let n=e.get(o);if(!n)return[];let t=p(o),i=n.role,c=i==="pawn"?Io(n.color):i==="knight"?be:i==="bishop"?je:i==="rook"?Fe:i==="queen"?we:jo(n.color,Fo(e,n.color),r);return ne.filter(a=>(t[0]!==a[0]||t[1]!==a[1])&&c(t[0],t[1],a[0],a[1])).map(P)}function x(e,...o){e&&setTimeout(()=>e(...o),1)}function Ve(e){e.orientation=te(e.orientation),e.animation.current=e.draggable.current=e.selected=void 0}function Ze(e,o){for(let[r,n]of o)n?e.pieces.set(r,n):e.pieces.delete(r)}function Ge(e,o){if(e.check=void 0,o===!0&&(o=e.turnColor),o)for(let[r,n]of e.pieces)n.role==="king"&&n.color===o&&(e.check=r)}function Vo(e,o,r,n){q(e),e.premovable.current=[o,r],x(e.premovable.events.set,o,r,n)}function A(e){e.premovable.current&&(e.premovable.current=void 0,x(e.premovable.events.unset))}function Zo(e,o,r){A(e),e.predroppable.current={role:o,key:r},x(e.predroppable.events.set,o,r)}function q(e){let o=e.predroppable;o.current&&(o.current=void 0,x(o.events.unset))}function Go(e,o,r){if(!e.autoCastle)return!1;let n=e.pieces.get(o);if(!n||n.role!=="king")return!1;let t=p(o),i=p(r);if(t[1]!==0&&t[1]!==7||t[1]!==i[1])return!1;t[0]===4&&!e.pieces.has(r)&&(i[0]===6?r=P([7,i[1]]):i[0]===2&&(r=P([0,i[1]])));let c=e.pieces.get(r);return!c||c.color!==n.color||c.role!=="rook"?!1:(e.pieces.delete(o),e.pieces.delete(r),t[0]<i[0]?(e.pieces.set(P([6,i[1]]),n),e.pieces.set(P([5,i[1]]),c)):(e.pieces.set(P([2,i[1]]),n),e.pieces.set(P([3,i[1]]),c)),!0)}function Pe(e,o,r){let n=e.pieces.get(o),t=e.pieces.get(r);if(o===r||!n)return!1;let i=t&&t.color!==n.color?t:void 0;return r===e.selected&&k(e),x(e.events.move,o,r,i),Go(e,o,r)||(e.pieces.set(r,n),e.pieces.delete(o)),e.lastMove=[o,r],e.check=void 0,x(e.events.change),i||!0}function le(e,o,r,n){if(e.pieces.has(r))if(n)e.pieces.delete(r);else return!1;return x(e.events.dropNewPiece,o,r),e.pieces.set(r,o),e.lastMove=[r],e.check=void 0,x(e.events.change),e.movable.dests=void 0,e.turnColor=te(e.turnColor),!0}function Ue(e,o,r){let n=Pe(e,o,r);return n&&(e.movable.dests=void 0,e.turnColor=te(e.turnColor),e.animation.current=void 0),n}function ke(e,o,r){if(se(e,o,r)){let n=Ue(e,o,r);if(n){let t=e.hold.stop();k(e);let i={premove:!1,ctrlKey:e.stats.ctrlKey,holdTime:t};return n!==!0&&(i.captured=n),x(e.movable.events.after,o,r,i),!0}}else if(Xo(e,o,r))return Vo(e,o,r,{ctrlKey:e.stats.ctrlKey}),k(e),!0;return k(e),!1}function ae(e,o,r,n){let t=e.pieces.get(o);t&&(Uo(e,o,r)||n)?(e.pieces.delete(o),le(e,t,r,n),x(e.movable.events.afterNewPiece,t.role,r,{premove:!1,predrop:!1})):t&&Yo(e,o,r)?Zo(e,t.role,r):(A(e),q(e)),e.pieces.delete(o),k(e)}function X(e,o,r){if(x(e.events.select,o),e.selected){if(e.selected===o&&!e.draggable.enabled){k(e),e.hold.cancel();return}else if((e.selectable.enabled||r)&&e.selected!==o&&ke(e,e.selected,o)){e.stats.dragged=!1;return}}(e.selectable.enabled||e.draggable.enabled)&&(Xe(e,o)||Ce(e,o))&&(xe(e,o),e.hold.start())}function xe(e,o){e.selected=o,Ce(e,o)?e.premovable.customDests||(e.premovable.dests=ye(e.pieces,o,e.premovable.castle)):e.premovable.dests=void 0}function k(e){e.selected=void 0,e.premovable.dests=void 0,e.hold.cancel()}function Xe(e,o){let r=e.pieces.get(o);return!!r&&(e.movable.color==="both"||e.movable.color===r.color&&e.turnColor===r.color)}var se=(e,o,r)=>{var n,t;return o!==r&&Xe(e,o)&&(e.movable.free||!!(!((t=(n=e.movable.dests)===null||n===void 0?void 0:n.get(o))===null||t===void 0)&&t.includes(r)))};function Uo(e,o,r){let n=e.pieces.get(o);return!!n&&(o===r||!e.pieces.has(r))&&(e.movable.color==="both"||e.movable.color===n.color&&e.turnColor===n.color)}function Ce(e,o){let r=e.pieces.get(o);return!!r&&e.premovable.enabled&&e.movable.color===r.color&&e.turnColor!==r.color}function Xo(e,o,r){var n,t;let i=(t=(n=e.premovable.customDests)===null||n===void 0?void 0:n.get(o))!==null&&t!==void 0?t:ye(e.pieces,o,e.premovable.castle);return o!==r&&Ce(e,o)&&i.includes(r)}function Yo(e,o,r){let n=e.pieces.get(o),t=e.pieces.get(r);return!!n&&(!t||t.color!==e.movable.color)&&e.predroppable.enabled&&(n.role!=="pawn"||r[1]!=="1"&&r[1]!=="8")&&e.movable.color===n.color&&e.turnColor!==n.color}function Ye(e,o){let r=e.pieces.get(o);return!!r&&e.draggable.enabled&&(e.movable.color==="both"||e.movable.color===r.color&&(e.turnColor===r.color||e.premovable.enabled))}function Qe(e){let o=e.premovable.current;if(!o)return!1;let r=o[0],n=o[1],t=!1;if(se(e,r,n)){let i=Ue(e,r,n);if(i){let c={premove:!0};i!==!0&&(c.captured=i),x(e.movable.events.after,r,n,c),t=!0}}return A(e),t}function Je(e,o){let r=e.predroppable.current,n=!1;if(!r)return!1;if(o(r)){let t={role:r.role,color:e.movable.color};le(e,t,r.key)&&(x(e.movable.events.afterNewPiece,r.role,r.key,{premove:!1,predrop:!0}),n=!0)}return q(e),n}function Y(e){A(e),q(e),k(e)}function Se(e){e.movable.color=e.movable.dests=e.animation.current=void 0,Y(e)}function T(e,o,r){let n=Math.floor(8*(e[0]-r.left)/r.width);o||(n=7-n);let t=7-Math.floor(8*(e[1]-r.top)/r.height);return o||(t=7-t),n>=0&&n<8&&t>=0&&t<8?P([n,t]):void 0}function eo(e,o,r,n){let t=p(e),i=ne.filter(l=>we(t[0],t[1],l[0],l[1])||be(t[0],t[1],l[0],l[1])),a=i.map(l=>ce(P(l),r,n)).map(l=>z(o,l)),[,s]=a.reduce((l,u,d)=>l[0]<u?l:[u,d],[a[0],0]);return P(i[s])}var b=e=>e.orientation==="white";var De="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",Qo={p:"pawn",r:"rook",n:"knight",b:"bishop",q:"queen",k:"king"},Jo={pawn:"p",rook:"r",knight:"n",bishop:"b",queen:"q",king:"k"};function de(e){e==="start"&&(e=De);let o=new Map,r=7,n=0;for(let t of e)switch(t){case" ":case"[":return o;case"/":if(--r,r<0)return o;n=0;break;case"~":{let i=o.get(P([n-1,r]));i&&(i.promoted=!0);break}default:{let i=t.charCodeAt(0);if(i<57)n+=i-48;else{let c=t.toLowerCase();o.set(P([n,r]),{role:Qo[c],color:t===c?"black":"white"}),++n}}}return o}function oo(e){return Le.map(o=>L.map(r=>{let n=e.get(r+o);if(n){let t=Jo[n.role];return n.color==="white"&&(t=t.toUpperCase()),n.promoted&&(t+="~"),t}else return"1"}).join("")).join("/").replace(/1{2,}/g,o=>o.length.toString())}function Ae(e,o){o.animation&&(qe(e.animation,o.animation),(e.animation.duration||0)<70&&(e.animation.enabled=!1))}function ue(e,o){var r,n,t;if(!((r=o.movable)===null||r===void 0)&&r.dests&&(e.movable.dests=void 0),!((n=o.drawable)===null||n===void 0)&&n.autoShapes&&(e.drawable.autoShapes=[]),qe(e,o),o.fen&&(e.pieces=de(o.fen),e.drawable.shapes=((t=o.drawable)===null||t===void 0?void 0:t.shapes)||[]),"check"in o&&Ge(e,o.check||!1),"lastMove"in o&&!o.lastMove?e.lastMove=void 0:o.lastMove&&(e.lastMove=o.lastMove),e.selected&&xe(e,e.selected),Ae(e,o),!e.movable.rookCastle&&e.movable.dests){let i=e.movable.color==="white"?"1":"8",c="e"+i,a=e.movable.dests.get(c),s=e.pieces.get(c);if(!a||!s||s.role!=="king")return;e.movable.dests.set(c,a.filter(l=>!(l==="a"+i&&a.includes("c"+i))&&!(l==="h"+i&&a.includes("g"+i))))}}function qe(e,o){for(let r in o)r==="__proto__"||r==="constructor"||!Object.prototype.hasOwnProperty.call(o,r)||(Object.prototype.hasOwnProperty.call(e,r)&&ro(e[r])&&ro(o[r])?qe(e[r],o[r]):e[r]=o[r])}function ro(e){if(typeof e!="object"||e===null)return!1;let o=Object.getPrototypeOf(e);return o===Object.prototype||o===null}var W=(e,o)=>o.animation.enabled?nr(e,o):R(e,o);function R(e,o){let r=e(o);return o.dom.redraw(),r}var Te=(e,o)=>({key:e,pos:p(e),piece:o}),or=(e,o)=>o.sort((r,n)=>z(e.pos,r.pos)-z(e.pos,n.pos))[0];function rr(e,o){let r=new Map,n=[],t=new Map,i=[],c=[],a=new Map,s,l,u;for(let[d,g]of e)a.set(d,Te(d,g));for(let d of re)s=o.pieces.get(d),l=a.get(d),s?l?Z(s,l.piece)||(i.push(l),c.push(Te(d,s))):c.push(Te(d,s)):l&&i.push(l);for(let d of c)l=or(d,i.filter(g=>Z(d.piece,g.piece))),l&&(u=[l.pos[0]-d.pos[0],l.pos[1]-d.pos[1]],r.set(d.key,u.concat(u)),n.push(l.key));for(let d of i)n.includes(d.key)||t.set(d.key,d.piece);return{anims:r,fadings:t}}function no(e,o){let r=e.animation.current;if(r===void 0){e.dom.destroyed||e.dom.redrawNow();return}let n=1-(o-r.start)*r.frequency;if(n<=0)e.animation.current=void 0,e.dom.redrawNow();else{let t=tr(n);for(let i of r.plan.anims.values())i[2]=i[0]*t,i[3]=i[1]*t;e.dom.redrawNow(!0),requestAnimationFrame((i=performance.now())=>no(e,i))}}function nr(e,o){let r=new Map(o.pieces),n=e(o),t=rr(r,o);if(t.anims.size||t.fadings.size){let i=o.animation.current&&o.animation.current.start;o.animation.current={start:performance.now(),frequency:1/o.animation.duration,plan:t},i||no(o,performance.now())}else o.dom.redraw();return n}var tr=e=>e<.5?4*e*e*e:(e-1)*(2*e-2)*(2*e-2)+1;var ir=["green","red","blue","yellow"];function to(e,o){if(o.touches&&o.touches.length>1)return;o.stopPropagation(),o.preventDefault(),o.ctrlKey?k(e):Y(e);let r=N(o),n=T(r,b(e),e.dom.bounds());n&&(e.drawable.current={orig:n,pos:r,brush:cr(o),snapToValidMove:e.drawable.defaultSnapToValidMove},io(e))}function io(e){requestAnimationFrame(()=>{let o=e.drawable.current;if(o){let r=T(o.pos,b(e),e.dom.bounds());r||(o.snapToValidMove=!1);let n=o.snapToValidMove?eo(o.orig,o.pos,b(e),e.dom.bounds()):r;n!==o.mouseSq&&(o.mouseSq=n,o.dest=n!==o.orig?n:void 0,e.dom.redrawNow()),io(e)}})}function co(e,o){e.drawable.current&&(e.drawable.current.pos=N(o))}function lo(e){let o=e.drawable.current;o&&(o.mouseSq&&lr(e.drawable,o),Ke(e))}function Ke(e){e.drawable.current&&(e.drawable.current=void 0,e.dom.redraw())}function ao(e){e.drawable.shapes.length&&(e.drawable.shapes=[],e.dom.redraw(),so(e.drawable))}function cr(e){var o;let r=(e.shiftKey||e.ctrlKey)&&ie(e),n=e.altKey||e.metaKey||((o=e.getModifierState)===null||o===void 0?void 0:o.call(e,"AltGraph"));return ir[(r?1:0)+(n?2:0)]}function lr(e,o){let r=t=>t.orig===o.orig&&t.dest===o.dest,n=e.shapes.find(r);n&&(e.shapes=e.shapes.filter(t=>!r(t))),(!n||n.brush!==o.brush)&&e.shapes.push({orig:o.orig,dest:o.dest,brush:o.brush}),so(e)}function so(e){e.onChange&&e.onChange(e.shapes)}function uo(e,o){if(!(e.trustAllEvents||o.isTrusted)||o.buttons!==void 0&&o.buttons>1||o.touches&&o.touches.length>1)return;let r=e.dom.bounds(),n=N(o),t=T(n,b(e),r);if(!t)return;let i=e.pieces.get(t),c=e.selected;if(!c&&e.drawable.enabled&&(e.drawable.eraseOnClick||!i||i.color!==e.turnColor)&&ao(e),o.cancelable!==!1&&(!o.touches||e.blockTouchScroll||i||c||sr(e,n)))o.preventDefault();else if(o.touches)return;let a=!!e.premovable.current,s=!!e.predroppable.current;e.stats.ctrlKey=o.ctrlKey,e.selected&&se(e,e.selected,t)?W(d=>X(d,t),e):X(e,t);let l=e.selected===t,u=go(e,t);if(i&&u&&l&&Ye(e,t)){e.draggable.current={orig:t,piece:i,origPos:n,pos:n,started:e.draggable.autoDistance&&e.stats.dragged,element:u,previouslySelected:c,originTarget:o.target,keyHasChanged:!1},u.cgDragging=!0,u.classList.add("dragging");let d=e.dom.elements.ghost;d&&(d.className=`ghost ${i.color} ${i.role}`,S(d,H(r)(p(t),b(e))),G(d,!0)),Oe(e)}else a&&A(e),s&&q(e);e.dom.redraw()}function sr(e,o){let r=b(e),n=e.dom.bounds(),t=Math.pow(n.width/8,2);for(let i of e.pieces.keys()){let c=ce(i,r,n);if(z(c,o)<=t)return!0}return!1}function fo(e,o,r,n){e.pieces.set("a0",o),e.dom.redraw();let i=N(r);e.draggable.current={orig:"a0",piece:o,origPos:i,pos:i,started:!0,element:()=>go(e,"a0"),originTarget:r.target,newPiece:!0,force:!!n,keyHasChanged:!1},Oe(e)}function Oe(e){requestAnimationFrame(()=>{var o;let r=e.draggable.current;if(!r)return;!((o=e.animation.current)===null||o===void 0)&&o.plan.anims.has(r.orig)&&(e.animation.current=void 0);let n=e.pieces.get(r.orig);if(!n||!Z(n,r.piece))I(e);else if(!r.started&&z(r.pos,r.origPos)>=Math.pow(e.draggable.distance,2)&&(r.started=!0),r.started){if(typeof r.element=="function"){let i=r.element();if(!i)return;i.cgDragging=!0,i.classList.add("dragging"),r.element=i}let t=e.dom.bounds();S(r.element,[r.pos[0]-t.left-t.width/16,r.pos[1]-t.top-t.height/16]),r.keyHasChanged||(r.keyHasChanged=r.orig!==T(r.pos,b(e),t))}Oe(e)})}function po(e,o){e.draggable.current&&(!o.touches||o.touches.length<2)&&(e.draggable.current.pos=N(o))}function mo(e,o){let r=e.draggable.current;if(!r)return;if(o.type==="touchend"&&o.cancelable!==!1&&o.preventDefault(),o.type==="touchend"&&r.originTarget!==o.target&&!r.newPiece){e.draggable.current=void 0;return}A(e),q(e);let n=N(o)||r.pos,t=T(n,b(e),e.dom.bounds());t&&r.started&&r.orig!==t?r.newPiece?ae(e,r.orig,t,r.force):(e.stats.ctrlKey=o.ctrlKey,ke(e,r.orig,t)&&(e.stats.dragged=!0)):r.newPiece?e.pieces.delete(r.orig):e.draggable.deleteOnDropOff&&!t&&(e.pieces.delete(r.orig),x(e.events.change)),(r.orig===r.previouslySelected||r.keyHasChanged)&&(r.orig===t||!t)?k(e):e.selectable.enabled||k(e),ho(e),e.draggable.current=void 0,e.dom.redraw()}function I(e){let o=e.draggable.current;o&&(o.newPiece&&e.pieces.delete(o.orig),e.draggable.current=void 0,k(e),ho(e),e.dom.redraw())}function ho(e){let o=e.dom.elements;o.ghost&&G(o.ghost,!1)}function go(e,o){let r=e.dom.elements.board.firstChild;for(;r;){if(r.cgKey===o&&r.tagName==="PIECE")return r;r=r.nextSibling}}function bo(e,o){e.exploding={stage:1,keys:o},e.dom.redraw(),setTimeout(()=>{vo(e,2),setTimeout(()=>vo(e,void 0),120)},120)}function vo(e,o){e.exploding&&(o?e.exploding.stage=o:e.exploding=void 0,e.dom.redraw())}function wo(e,o){function r(){Ve(e),o()}return{set(n){n.orientation&&n.orientation!==e.orientation&&r(),Ae(e,n),(n.fen?W:R)(t=>ue(t,n),e)},state:e,getFen:()=>oo(e.pieces),toggleOrientation:r,setPieces(n){W(t=>Ze(t,n),e)},selectSquare(n,t){n?W(i=>X(i,n,t),e):e.selected&&(k(e),e.dom.redraw())},move(n,t){W(i=>Pe(i,n,t),e)},newPiece(n,t){W(i=>le(i,n,t),e)},playPremove(){if(e.premovable.current){if(W(Qe,e))return!0;e.dom.redraw()}return!1},playPredrop(n){if(e.predroppable.current){let t=Je(e,n);return e.dom.redraw(),t}return!1},cancelPremove(){R(A,e)},cancelPredrop(){R(q,e)},cancelMove(){R(n=>{Y(n),I(n)},e)},stop(){R(n=>{Se(n),I(n)},e)},explode(n){bo(e,n)},setAutoShapes(n){R(t=>t.drawable.autoShapes=n,e)},setShapes(n){R(t=>t.drawable.shapes=n,e)},getKeyAtDomPos(n){return T(n,b(e),e.dom.bounds())},redrawAll:o,dragNewPiece(n,t,i){fo(e,n,t,i)},destroy(){Se(e),e.dom.unbind&&e.dom.unbind(),e.dom.destroyed=!0}}}function yo(){return{pieces:de(De),orientation:"white",turnColor:"white",coordinates:!0,coordinatesOnSquares:!1,ranksPosition:"right",autoCastle:!0,viewOnly:!1,disableContextMenu:!1,addPieceZIndex:!1,blockTouchScroll:!1,pieceKey:!1,trustAllEvents:!1,highlight:{lastMove:!0,check:!0},animation:{enabled:!0,duration:200},movable:{free:!0,color:"both",showDests:!0,events:{},rookCastle:!0},premovable:{enabled:!0,showDests:!0,castle:!0,events:{}},predroppable:{enabled:!1,events:{}},draggable:{enabled:!0,distance:3,autoDistance:!0,showGhost:!0,deleteOnDropOff:!1},dropmode:{active:!1},selectable:{enabled:!0},stats:{dragged:!("ontouchstart"in window)},events:{},drawable:{enabled:!0,visible:!0,defaultSnapToValidMove:!0,eraseOnClick:!0,shapes:[],autoShapes:[],brushes:{green:{key:"g",color:"#15781B",opacity:1,lineWidth:10},red:{key:"r",color:"#882020",opacity:1,lineWidth:10},blue:{key:"b",color:"#003088",opacity:1,lineWidth:10},yellow:{key:"y",color:"#e68f00",opacity:1,lineWidth:10},paleBlue:{key:"pb",color:"#003088",opacity:.4,lineWidth:15},paleGreen:{key:"pg",color:"#15781B",opacity:.4,lineWidth:15},paleRed:{key:"pr",color:"#882020",opacity:.4,lineWidth:15},paleGrey:{key:"pgr",color:"#4a4a4a",opacity:.35,lineWidth:15},purple:{key:"purple",color:"#68217a",opacity:.65,lineWidth:10},pink:{key:"pink",color:"#ee2080",opacity:.5,lineWidth:10},white:{key:"white",color:"white",opacity:1,lineWidth:10}},prevSvgHash:""},hold:Ie()}}var Po={hilitePrimary:{key:"hilitePrimary",color:"#3291ff",opacity:1,lineWidth:1},hiliteWhite:{key:"hiliteWhite",color:"#ffffff",opacity:1,lineWidth:1}};function Co(){let e=w("defs"),o=y(w("filter"),{id:"cg-filter-blur"});return o.appendChild(y(w("feGaussianBlur"),{stdDeviation:"0.019"})),e.appendChild(o),e}function So(e,o,r){var n;let t=e.drawable,i=t.current,c=i&&i.mouseSq?i:void 0,a=new Map,s=e.dom.bounds(),l=t.autoShapes.filter(m=>!m.piece);for(let m of t.shapes.concat(l).concat(c?[c]:[])){if(!m.dest)continue;let h=(n=a.get(m.dest))!==null&&n!==void 0?n:new Set,f=me(pe(p(m.orig),e.orientation),s),K=me(pe(p(m.dest),e.orientation),s);h.add(Ee(f,K)),a.set(m.dest,h)}let u=t.shapes.concat(l).map(m=>({shape:m,current:!1,hash:ko(m,_e(m.dest,a),!1,s)}));c&&u.push({shape:c,current:!0,hash:ko(c,_e(c.dest,a),!0,s)});let d=u.map(m=>m.hash).join(";");if(d===e.drawable.prevSvgHash)return;e.drawable.prevSvgHash=d;let g=o.querySelector("defs");ur(t,u,g),fr(u,o.querySelector("g"),r.querySelector("g"),m=>hr(e,m,t.brushes,a,s))}function ur(e,o,r){var n;let t=new Map,i;for(let s of o.filter(l=>l.shape.dest&&l.shape.brush))i=Mo(e.brushes[s.shape.brush],s.shape.modifiers),!((n=s.shape.modifiers)===null||n===void 0)&&n.hilite&&t.set(fe(i).key,fe(i)),t.set(i.key,i);let c=new Set,a=r.firstElementChild;for(;a;)c.add(a.getAttribute("cgKey")),a=a.nextElementSibling;for(let[s,l]of t.entries())c.has(s)||r.appendChild(br(l))}function fr(e,o,r,n){let t=new Map;for(let i of e)t.set(i.hash,!1);for(let i of[o,r]){let c=[],a=i.firstElementChild,s;for(;a;)s=a.getAttribute("cgHash"),t.has(s)?t.set(s,!0):c.push(a),a=a.nextElementSibling;for(let l of c)i.removeChild(l)}for(let i of e.filter(c=>!t.get(c.hash)))for(let c of n(i))c.isCustom?r.appendChild(c.el):o.appendChild(c.el)}function ko({orig:e,dest:o,brush:r,piece:n,modifiers:t,customSvg:i,label:c},a,s,l){var u,d;return[l.width,l.height,s,e,o,r,a&&"-",n&&pr(n),t&&mr(t),i&&`custom-${xo(i.html)},${(d=(u=i.center)===null||u===void 0?void 0:u[0])!==null&&d!==void 0?d:"o"}`,c&&`label-${xo(c.text)}`].filter(g=>g).join(",")}function pr(e){return[e.color,e.role,e.scale].filter(o=>o).join(",")}function mr(e){return[e.lineWidth,e.hilite&&"*"].filter(o=>o).join(",")}function xo(e){let o=0;for(let r=0;r<e.length;r++)o=(o<<5)-o+e.charCodeAt(r)>>>0;return o.toString()}function hr(e,{shape:o,current:r,hash:n},t,i,c){var a,s;let l=me(pe(p(o.orig),e.orientation),c),u=o.dest?me(pe(p(o.dest),e.orientation),c):l,d=o.brush&&Mo(t[o.brush],o.modifiers),g=i.get(o.dest),m=[];if(d){let h=y(w("g"),{cgHash:n});m.push({el:h}),l[0]!==u[0]||l[1]!==u[1]?h.appendChild(vr(o,d,l,u,r,_e(o.dest,i))):h.appendChild(gr(t[o.brush],l,r,c))}if(o.label){let h=o.label;(a=h.fill)!==null&&a!==void 0||(h.fill=o.brush&&t[o.brush].color);let f=o.brush?void 0:"tr";m.push({el:wr(h,n,l,u,g,f),isCustom:!0})}if(o.customSvg){let h=(s=o.customSvg.center)!==null&&s!==void 0?s:"orig",[f,K]=h==="label"?Ao(l,u,g).map(C=>C-.5):h==="dest"?u:l,D=y(w("g"),{transform:`translate(${f},${K})`,cgHash:n});D.innerHTML=`<svg width="1" height="1" viewBox="0 0 100 100">${o.customSvg.html}</svg>`,m.push({el:D,isCustom:!0})}return m}function gr(e,o,r,n){let t=yr(),i=(n.width+n.height)/(4*Math.max(n.width,n.height));return y(w("circle"),{stroke:e.color,"stroke-width":t[r?0:1],fill:"none",opacity:Do(e,r),cx:o[0],cy:o[1],r:i-t[1]/2})}function fe(e){return["#ffffff","#fff","white"].includes(e.color)?Po.hilitePrimary:Po.hiliteWhite}function vr(e,o,r,n,t,i){var c;function a(u){var d;let g=kr(i&&!t),m=n[0]-r[0],h=n[1]-r[1],f=Math.atan2(h,m),K=Math.cos(f)*g,D=Math.sin(f)*g;return y(w("line"),{stroke:u?fe(o).color:o.color,"stroke-width":Pr(o,t)+(u?.04:0),"stroke-linecap":"round","marker-end":`url(#arrowhead-${u?fe(o).key:o.key})`,opacity:!((d=e.modifiers)===null||d===void 0)&&d.hilite?1:Do(o,t),x1:r[0],y1:r[1],x2:n[0]-K,y2:n[1]-D})}if(!(!((c=e.modifiers)===null||c===void 0)&&c.hilite))return a(!1);let s=w("g"),l=y(w("g"),{filter:"url(#cg-filter-blur)"});return l.appendChild(xr(r,n)),l.appendChild(a(!0)),s.appendChild(l),s.appendChild(a(!1)),s}function br(e){let o=y(w("marker"),{id:"arrowhead-"+e.key,orient:"auto",overflow:"visible",markerWidth:4,markerHeight:4,refX:e.key.startsWith("hilite")?1.86:2.05,refY:2});return o.appendChild(y(w("path"),{d:"M0,0 V4 L3,2 Z",fill:e.color})),o.setAttribute("cgKey",e.key),o}function wr(e,o,r,n,t,i){var c;let s=.4*.75**e.text.length,l=Ao(r,n,t),u=i==="tr"?.4:0,d=y(w("g"),{transform:`translate(${l[0]+u},${l[1]-u})`,cgHash:o});d.appendChild(y(w("circle"),{r:.4/2,"fill-opacity":i?1:.8,"stroke-opacity":i?1:.7,"stroke-width":.03,fill:(c=e.fill)!==null&&c!==void 0?c:"#666",stroke:"white"}));let g=y(w("text"),{"font-size":s,"font-family":"Noto Sans","text-anchor":"middle",fill:"white",y:.13*.75**e.text.length});return g.innerHTML=e.text,d.appendChild(g),d}function pe(e,o){return o==="white"?e:[7-e[0],7-e[1]]}function _e(e,o){return(e&&o.has(e)&&o.get(e).size>1)===!0}function w(e){return document.createElementNS("http://www.w3.org/2000/svg",e)}function y(e,o){for(let r in o)Object.prototype.hasOwnProperty.call(o,r)&&e.setAttribute(r,o[r]);return e}function Mo(e,o){return o?{color:e.color,opacity:Math.round(e.opacity*10)/10,lineWidth:Math.round(o.lineWidth||e.lineWidth),key:[e.key,o.lineWidth].filter(r=>r).join("")}:e}function yr(){return[3/64,4/64]}function Pr(e,o){return(e.lineWidth||10)*(o?.85:1)/64}function Do(e,o){return(e.opacity||1)*(o?.9:1)}function kr(e){return(e?20:10)/64}function me(e,o){let r=Math.min(1,o.width/o.height),n=Math.min(1,o.height/o.width);return[(e[0]-3.5)*r,(3.5-e[1])*n]}function xr(e,o){let r={from:[Math.floor(Math.min(e[0],o[0])),Math.floor(Math.min(e[1],o[1]))],to:[Math.ceil(Math.max(e[0],o[0])),Math.ceil(Math.max(e[1],o[1]))]};return y(w("rect"),{x:r.from[0],y:r.from[1],width:r.to[0]-r.from[0],height:r.to[1]-r.from[1],fill:"none",stroke:"none"})}function Ee(e,o,r=!0){let n=Math.atan2(o[1]-e[1],o[0]-e[0])+Math.PI;return r?(Math.round(n*8/Math.PI)+16)%16:n}function Cr(e,o){return Math.sqrt([e[0]-o[0],e[1]-o[1]].reduce((r,n)=>r+n*n,0))}function Ao(e,o,r){let n=Cr(e,o),t=Ee(e,o,!1);if(r&&(n-=33/64,r.size>1)){n-=10/64;let i=Ee(e,o);(r.has((i+1)%16)||r.has((i+15)%16))&&i&1&&(n-=.4)}return[e[0]-Math.cos(t)*n,e[1]-Math.sin(t)*n].map(i=>i+.5)}function qo(e,o){e.innerHTML="",e.classList.add("cg-wrap");for(let s of ze)e.classList.toggle("orientation-"+s,o.orientation===s);e.classList.toggle("manipulable",!o.viewOnly);let r=M("cg-container");e.appendChild(r);let n=M("cg-board");r.appendChild(n);let t,i,c;if(o.drawable.visible&&(t=y(w("svg"),{class:"cg-shapes",viewBox:"-4 -4 8 8",preserveAspectRatio:"xMidYMid slice"}),t.appendChild(Co()),t.appendChild(w("g")),i=y(w("svg"),{class:"cg-custom-svgs",viewBox:"-3.5 -3.5 8 8",preserveAspectRatio:"xMidYMid slice"}),i.appendChild(w("g")),c=M("cg-auto-pieces"),r.appendChild(t),r.appendChild(i),r.appendChild(c)),o.coordinates){let s=o.orientation==="black"?" black":"",l=o.ranksPosition==="left"?" left":"";if(o.coordinatesOnSquares){let u=o.orientation==="white"?d=>d+1:d=>8-d;L.forEach((d,g)=>r.appendChild(Ne(j.map(m=>d+m),"squares rank"+u(g)+s+l)))}else r.appendChild(Ne(j,"ranks"+s+l)),r.appendChild(Ne(L,"files"+s))}let a;return o.draggable.enabled&&o.draggable.showGhost&&(a=M("piece","ghost"),G(a,!1),r.appendChild(a)),{board:n,container:r,wrap:e,ghost:a,svg:t,customSvg:i,autoPieces:c}}function Ne(e,o){let r=M("coords",o),n;for(let t of e)n=M("coord"),n.textContent=t,r.appendChild(n);return r}function To(e,o){if(!e.dropmode.active)return;A(e),q(e);let r=e.dropmode.piece;if(r){e.pieces.set("a0",r);let n=N(o),t=n&&T(n,b(e),e.dom.bounds());t&&ae(e,"a0",t)}e.dom.redraw()}function Oo(e,o){let r=e.dom.elements.board;if("ResizeObserver"in window&&new ResizeObserver(o).observe(e.dom.elements.wrap),(e.disableContextMenu||e.drawable.enabled)&&r.addEventListener("contextmenu",t=>t.preventDefault()),e.viewOnly)return;let n=Mr(e);r.addEventListener("touchstart",n,{passive:!1}),r.addEventListener("mousedown",n,{passive:!1})}function _o(e,o){let r=[];if("ResizeObserver"in window||r.push(Q(document.body,"chessground.resize",o)),!e.viewOnly){let n=Ko(e,po,co),t=Ko(e,mo,lo);for(let c of["touchmove","mousemove"])r.push(Q(document,c,n));for(let c of["touchend","mouseup"])r.push(Q(document,c,t));let i=()=>e.dom.bounds.clear();r.push(Q(document,"scroll",i,{capture:!0,passive:!0})),r.push(Q(window,"resize",i,{passive:!0}))}return()=>r.forEach(n=>n())}function Q(e,o,r,n){return e.addEventListener(o,r,n),()=>e.removeEventListener(o,r,n)}var Mr=e=>o=>{e.draggable.current?I(e):e.drawable.current?Ke(e):o.shiftKey||ie(o)?e.drawable.enabled&&to(e,o):e.viewOnly||(e.dropmode.active?To(e,o):uo(e,o))},Ko=(e,o,r)=>n=>{e.drawable.current?e.drawable.enabled&&r(e,n):e.viewOnly||o(e,n)};function No(e){let o=b(e),r=H(e.dom.bounds()),n=e.dom.elements.board,t=e.pieces,i=e.animation.current,c=i?i.plan.anims:new Map,a=i?i.plan.fadings:new Map,s=e.draggable.current,l=Ar(e),u=new Set,d=new Set,g=new Map,m=new Map,h,f,K,D,C,F,he,O,ge,ee;for(f=n.firstChild;f;){if(h=f.cgKey,Ro(f))if(K=t.get(h),C=c.get(h),F=a.get(h),D=f.cgPiece,f.cgDragging&&(!s||s.orig!==h)&&(f.classList.remove("dragging"),S(f,r(p(h),o)),f.cgDragging=!1),!F&&f.cgFading&&(f.cgFading=!1,f.classList.remove("fading")),K){if(C&&f.cgAnimating&&D===J(K)){let v=p(h);v[0]+=C[2],v[1]+=C[3],f.classList.add("anim"),S(f,r(v,o))}else f.cgAnimating&&(f.cgAnimating=!1,f.classList.remove("anim"),S(f,r(p(h),o)),e.addPieceZIndex&&(f.style.zIndex=We(p(h),o)));D===J(K)&&(!F||!f.cgFading)?u.add(h):F&&D===J(F)?(f.classList.add("fading"),f.cgFading=!0):Re(g,D,f)}else Re(g,D,f);else if(Bo(f)){let v=f.className;l.get(h)===v?d.add(h):Re(m,v,f)}f=f.nextSibling}for(let[v,V]of l)if(!d.has(v)){ge=m.get(V),ee=ge&&ge.pop();let _=r(p(v),o);if(ee)ee.cgKey=v,S(ee,_);else{let E=M("square",V);E.cgKey=v,S(E,_),n.insertBefore(E,n.firstChild)}}for(let[v,V]of t)if(C=c.get(v),!u.has(v))if(he=g.get(J(V)),O=he&&he.pop(),O){O.cgKey=v,O.cgFading&&(O.classList.remove("fading"),O.cgFading=!1);let _=p(v);e.addPieceZIndex&&(O.style.zIndex=We(_,o)),C&&(O.cgAnimating=!0,O.classList.add("anim"),_[0]+=C[2],_[1]+=C[3]),S(O,r(_,o))}else{let _=J(V),E=M("piece",_),oe=p(v);E.cgPiece=_,E.cgKey=v,C&&(E.cgAnimating=!0,oe[0]+=C[2],oe[1]+=C[3]),S(E,r(oe,o)),e.addPieceZIndex&&(E.style.zIndex=We(oe,o)),n.appendChild(E)}for(let v of g.values())Eo(e,v);for(let v of m.values())Eo(e,v)}function Wo(e){let o=b(e),r=H(e.dom.bounds()),n=e.dom.elements.board.firstChild;for(;n;)(Ro(n)&&!n.cgAnimating||Bo(n))&&S(n,r(p(n.cgKey),o)),n=n.nextSibling}function Be(e){var o,r;let n=e.dom.elements.wrap.getBoundingClientRect(),t=e.dom.elements.container,i=n.height/n.width,c=Math.floor(n.width*window.devicePixelRatio/8)*8/window.devicePixelRatio,a=c*i;t.style.width=c+"px",t.style.height=a+"px",e.dom.bounds.clear(),(o=e.addDimensionsCssVarsTo)===null||o===void 0||o.style.setProperty("---cg-width",c+"px"),(r=e.addDimensionsCssVarsTo)===null||r===void 0||r.style.setProperty("---cg-height",a+"px")}var Ro=e=>e.tagName==="PIECE",Bo=e=>e.tagName==="SQUARE";function Eo(e,o){for(let r of o)e.dom.elements.board.removeChild(r)}function We(e,o){let n=e[1];return`${o?10-n:3+n}`}var J=e=>`${e.color} ${e.role}`;function Ar(e){var o,r,n;let t=new Map;if(e.lastMove&&e.highlight.lastMove)for(let a of e.lastMove)B(t,a,"last-move");if(e.check&&e.highlight.check&&B(t,e.check,"check"),e.selected&&(B(t,e.selected,"selected"),e.movable.showDests)){let a=(o=e.movable.dests)===null||o===void 0?void 0:o.get(e.selected);if(a)for(let l of a)B(t,l,"move-dest"+(e.pieces.has(l)?" oc":""));let s=(n=(r=e.premovable.customDests)===null||r===void 0?void 0:r.get(e.selected))!==null&&n!==void 0?n:e.premovable.dests;if(s)for(let l of s)B(t,l,"premove-dest"+(e.pieces.has(l)?" oc":""))}let i=e.premovable.current;if(i)for(let a of i)B(t,a,"current-premove");else e.predroppable.current&&B(t,e.predroppable.current.key,"current-premove");let c=e.exploding;if(c)for(let a of c.keys)B(t,a,"exploding"+c.stage);return e.highlight.custom&&e.highlight.custom.forEach((a,s)=>{B(t,s,a)}),t}function B(e,o,r){let n=e.get(o);n?e.set(o,`${n} ${r}`):e.set(o,r)}function Re(e,o,r){let n=e.get(o);n?n.push(r):e.set(o,[r])}function zo(e,o,r){let n=new Map,t=[];for(let a of e)n.set(a.hash,!1);let i=o.firstElementChild,c;for(;i;)c=i.getAttribute("cgHash"),n.has(c)?n.set(c,!0):t.push(i),i=i.nextElementSibling;for(let a of t)o.removeChild(a);for(let a of e)n.get(a.hash)||o.appendChild(r(a))}function Ho(e,o){let n=e.drawable.autoShapes.filter(t=>t.piece).map(t=>({shape:t,hash:Tr(t),current:!1}));zo(n,o,t=>qr(e,t,e.dom.bounds()))}function Lo(e){var o;let r=b(e),n=H(e.dom.bounds()),t=(o=e.dom.elements.autoPieces)===null||o===void 0?void 0:o.firstChild;for(;t;)ve(t,n(p(t.cgKey),r),t.cgScale),t=t.nextSibling}function qr(e,{shape:o,hash:r},n){var t,i,c;let a=o.orig,s=(t=o.piece)===null||t===void 0?void 0:t.role,l=(i=o.piece)===null||i===void 0?void 0:i.color,u=(c=o.piece)===null||c===void 0?void 0:c.scale,d=M("piece",`${s} ${l}`);return d.setAttribute("cgHash",r),d.cgKey=a,d.cgScale=u,ve(d,H(n)(p(a),b(e)),u),d}var Tr=e=>{var o,r,n;return[e.orig,(o=e.piece)===null||o===void 0?void 0:o.role,(r=e.piece)===null||r===void 0?void 0:r.color,(n=e.piece)===null||n===void 0?void 0:n.scale].join(",")};function $o(e,o){let r=yo();ue(r,o||{});function n(){let t="dom"in r?r.dom.unbind:void 0,i=qo(e,r),c=$e(()=>i.board.getBoundingClientRect()),a=u=>{No(l),i.autoPieces&&Ho(l,i.autoPieces),!u&&i.svg&&So(l,i.svg,i.customSvg)},s=()=>{Be(l),Wo(l),i.autoPieces&&Lo(l)},l=r;return l.dom={elements:i,bounds:c,redraw:Or(a),redrawNow:a,unbind:t},l.drawable.prevSvgHash="",Be(l),a(!1),Oo(l,s),t||(l.dom.unbind=_o(l,s)),l.events.insert&&l.events.insert(i),l}return wo(n(),n)}function Or(e){let o=!1;return()=>{o||(o=!0,requestAnimationFrame(()=>{e(),o=!1}))}}window.Chessground=$o;})();

;

"use strict";
/* Fehler nicht mehr still verschlucken: gesammelt (gleiche Meldung nur einmal, mit Zähler),
   in der Konsole und im Protokoll (⋯ → Protokoll) sichtbar */
const STERR=[];function stErr(e,w){try{const m=String((e&&(e.message||e.reason))||e||'?').slice(0,200),o=STERR.find(x=>x.m==m);if(o){o.n++;return}
 STERR.push({m,w:w||'',at:String((e&&e.stack)||'').split('\n').slice(1,2).join('').trim().slice(0,160),n:1});if(STERR.length>60)STERR.shift();
 console.debug('[Schachtrainer]',w||'',e);if(typeof log=='function'&&typeof $=='function'&&$('zlogsheet'))log('Fehler',(w?w+': ':'')+m)}catch(x){}}
window.addEventListener('error',e=>stErr(e.error||e.message,'Unerwartet'));window.addEventListener('unhandledrejection',e=>stErr(e.reason,'Promise'));
const DATA=[{"key": "e4", "label": "1.e4", "name": "Königsbauernspiel", "pct": 45, "desc": "Weiß besetzt das Zentrum und öffnet Wege für Dame und Läufer.", "lines": [{"name": "Sizilianisch (Najdorf)", "first": "c5", "pct": 38, "desc": "Schwarz kämpft asymmetrisch um d4 – scharf und beliebt.", "san": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5", "Nb3", "Be6", "f3", "Be7", "Qd2", "O-O", "O-O-O", "Nbd7"], "uci": ["e2e4", "c7c5", "g1f3", "d7d6", "d2d4", "c5d4", "f3d4", "g8f6", "b1c3", "a7a6", "c1e3", "e7e5", "d4b3", "c8e6", "f2f3", "f8e7", "d1d2", "e8g8", "e1c1", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/8/3pP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/3p1n2/8/3NP3/8/PPP2PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/3p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R", "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R", "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N1B3/PPP2PPP/R2QKB1R", "rnbqkb1r/1p3ppp/p2p1n2/4p3/3NP3/2N1B3/PPP2PPP/R2QKB1R", "rnbqkb1r/1p3ppp/p2p1n2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R", "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R", "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1BP2/PPP3PP/R2QKB1R", "rn1qk2r/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPP3PP/R2QKB1R", "rn1qk2r/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R", "rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R", "rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R", "r2q1rk1/1p1nbppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R"], "strat": "Schwarz tauscht seinen c-Bauern gegen den weißen d-Bauern: Er bekommt die halboffene c-Linie und eine Bauernmehrheit im Zentrum, Weiß Entwicklungsvorsprung und Raum. Oft rochieren beide auf verschiedenen Seiten – dann gewinnt, wer schneller angreift.", "w": "Schnell entwickeln, nach langer Rochade mit f3, g4–g5 und h4 stürmen. Das Feld d5 ist der Schlüssel – dort gehört ein Springer hin.", "b": "…a6 verhindert Sb5/Lb5 und bereitet …b5 vor. Gegenspiel über die c-Linie und …b5–b4. Das Loch auf d5 nie einem weißen Springer überlassen.", "ch": {"intro": "Sizilianisch ist ein Kampf der Ungleichgewichte: Schwarz tauscht seinen c-Bauern gegen den weißen d-Bauern und bekommt dafür ein starkes Zentrum und die halboffene c-Linie. Weiß bekommt Entwicklungsvorsprung und Angriffschancen. In dieser Linie (Englischer Angriff) rochieren beide auf verschiedenen Seiten – dann gewinnt, wer zuerst angreift.", "m": ["Weiß besetzt das Zentrum.", "Schwarz kontrolliert d4 von der Seite – aber NICHT spiegelbildlich. Damit entsteht von Anfang an eine unausgeglichene Stellung, die beiden Seiten Gewinnchancen gibt.", "Entwicklung und Vorbereitung von d4: Wenn Weiß d4 spielt, kann der Springer auf d4 zurückschlagen.", "Schwarz kontrolliert e5 (Weiß kann nicht e5 vorstoßen) und öffnet den Läufer c8. Außerdem kann der Springer später nach f6, ohne von e5 vertrieben zu werden.", "Weiß öffnet das Zentrum: Offene Linien helfen der Seite mit besserer Entwicklung – und das ist Weiß.", "Der Kern von Sizilianisch: Schwarz tauscht einen Flügelbauern (c) gegen einen Zentrumsbauern (d). Ergebnis: Schwarz hat zwei Zentrumsbauern (d6, e7), Weiß nur noch einen (e4).", "Weiß schlägt zurück. Der Springer steht stark in der Mitte.", "Entwicklung mit Angriff auf e4 – Weiß muss den Bauern decken.", "Weiß deckt e4 und entwickelt gleichzeitig. Jetzt steht Weiß schon mit vier Zentrumsfiguren da.", "Der berühmte Najdorf-Zug. Er nimmt Springer und Läufer das Feld b5 weg, bereitet …b5 (Gegenangriff am Damenflügel) vor und hält offen, ob später …e5 oder …e6 kommt.", "Englischer Angriff: Der Läufer deckt d4. Der Plan heißt f3, Dd2, lange Rochade und dann mit g4–g5 die Bauern auf den schwarzen König stürmen.", "Schwarz vertreibt den Springer mit Tempo und gewinnt Raum. Der Preis: Das Feld d5 wird zum Loch und der Bauer d6 rückständig. Das ist der Grundkonflikt dieser Variante.", "Der Springer zieht zurück. Auf b3 ist er sicher und kontrolliert c5 und d4. (Auf f5 würde er einfach geschlagen.)", "Schwarz entwickelt den Läufer genau dorthin, wo er das Loch d5 bewacht. Merke: Wer d5 kontrolliert, kontrolliert diese Variante.", "Ein vielseitiger Zug: stützt e4, verhindert …Sg4 (Angriff auf den Läufer e3) und bereitet den Bauernsturm g4 vor.", "Entwicklung und Vorbereitung der Rochade.", "Die Dame verbindet die Figuren, bereitet die lange Rochade vor und kann später mit Lh6 Druck machen.", "Der schwarze König geht in Sicherheit – auf den Königsflügel.", "Lange Rochade: Der Turm kommt sofort auf die d-Linie gegen den schwachen Bauern d6. Gleichzeitig sind die Bauern am Königsflügel frei für den Sturm g4–g5–h4.", "Der Springer deckt e5, kann nach b6 und c4 weiter und macht Platz für …b5 und …Tc8. Jetzt beginnt das Rennen: Weiß stürmt am Königsflügel, Schwarz am Damenflügel."], "merk": ["Schwarz tauscht Flügel- gegen Zentrumsbauer – das ist die Idee.", "Das Feld d5 ist der Schlüssel für beide Seiten.", "Verschiedene Rochaden = Rennen: Weiß g4–g5, Schwarz …b5–b4.", "…a6 ist der Najdorf-Zug: nimmt b5 weg und bereitet …b5 vor."]}, "vs": ["Offenes Sizilianisch (Englischer Angriff)", "Sizilianisch (Najdorf)"], "nm": ["<b>Sizilianisch:</b> Italienische Spieler um 1600 (Giulio Polerio, Gioachino Greco) beschrieben 1…c5 als Erste. Der Name verweist auf Italien bzw. Sizilien und setzte sich später allgemein durch.", "<b>Offenes Sizilianisch:</b> „Offen“, weil Weiß mit d4 das Zentrum öffnet. Spielt Weiß ohne d4, heißt es „geschlossenes Sizilianisch“.", "<b>Najdorf:</b> Benannt nach Miguel Najdorf (1910–1997), einem polnisch-argentinischen Großmeister, der 5…a6 bekannt machte.", "<b>Englischer Angriff:</b> Der Aufbau Le3, f3, Dd2, lange Rochade wurde in den 1980ern vor allem von englischen Großmeistern populär gemacht."], "ann": [[["k", "d5"], ["k", "f5"]], [["a", "c5d4"]], [["a", "f3d4"]], [["a", "d6e5"], ["k", "e5"]], [["a", "d4c5"]], [["k", "d6"], ["k", "e7"], ["k", "e4"]], [["k", "d4"]], [["a", "f6e4"]], [["p", "c3e4"]], [["a", "a6b5"], ["l", "b7b5"]], [["p", "e3d4"], ["l", "f2f3"], ["l", "d1d2"]], [["a", "e5d4"], ["k", "d5"], ["k", "d6"]], [["a", "b3c5"], ["a", "b3d4"]], [["a", "e6d5"], ["k", "d5"]], [["p", "f3e4"], ["a", "f3g4"], ["l", "g2g4"]], [["l", "e8g8"]], [["l", "e1c1"], ["l", "e3h6"]], [["k", "g8"]], [["l", "d1d6"], ["l", "g2g4"], ["l", "h2h4"]], [["p", "d7e5"], ["l", "d7b6"], ["l", "b7b5"]]]}, {"name": "Spanisch (Ruy Lopez)", "first": "e5", "pct": 26, "desc": "Läufer b5 setzt den Springer c6 unter Druck – Klassiker Nr. 1.", "san": ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O", "h3", "Na5", "Bc2", "c5"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5a4", "g8f6", "e1g1", "f8e7", "f1e1", "b7b5", "a4b3", "d7d6", "c2c3", "e8g8", "h2h3", "c6a5", "b3c2", "c7c5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R", "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1", "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1", "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2ppbppp/p1n2n2/1p2p3/B3P3/5N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2ppbppp/p1n2n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1", "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1", "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1", "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1", "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1", "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1", "r1bq1rk1/4bppp/p2p1n2/npp1p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1"], "strat": "Weiß greift mit Lb5 den Verteidiger von e5 an und baut langsam Druck auf (c3, h3, d4). Langer Manövrierkampf – die Schule des Positionsspiels.", "w": "Läufer nach …a6/…b5 nach b3 und später c2 retten. Plan: c3 + d4, Springer b1–d2–f1–g3. Falle: Läufer b3 kann nach …c5–c4 gefangen werden (»Arche Noah«).", "b": "Erst …a6 und …b5, dann rochieren. e5 unbedingt halten. Gegenspiel am Damenflügel mit …Sa5 und …c5.", "ch": {"intro": "Spanisch ist die älteste große Eröffnung (über 500 Jahre) und die Schule des Positionsspiels. Weiß greift nicht e5 direkt an, sondern dessen Verteidiger, den Springer c6. Schwarz verteidigt sich, indem er den Läufer mit Bauernzügen zurückdrängt und dadurch Raum am Damenflügel gewinnt.", "m": ["Weiß besetzt das Zentrum.", "Schwarz hält dagegen und kontrolliert d4 und f4.", "Entwicklung mit Angriff auf e5.", "Schwarz deckt e5 mit Entwicklung.", "Der Spanisch-Zug: Der Läufer greift den Verteidiger von e5 an. Sofortiges Lxc6 und Sxe5 gewinnt aber noch keinen Bauern (…Dd4 holt ihn zurück) – die Drohung wird erst echt, wenn e4 gedeckt ist.", "Morphy-Verteidigung: Schwarz stellt dem Läufer sofort die Frage. Tauschen oder zurückziehen?", "Weiß zieht zurück und hält den Druck auf c6 aufrecht. Der Läufer bleibt auf der Diagonale.", "Entwicklung mit Angriff auf e4.", "Weiß rochiert einfach. Nimmt Schwarz auf e4, holt Weiß den Bauern mit Te1 zurück – der Bauer ist also indirekt gedeckt.", "Geschlossene Variante: Schwarz entwickelt ruhig und bereitet die Rochade vor.", "Der Turm deckt e4. JETZT droht wirklich Lxc6 nebst Sxe5 – Schwarz muss reagieren.", "Schwarz beseitigt die Drohung, indem er den Läufer vertreibt. Bonus: Raumgewinn am Damenflügel.", "Der Läufer geht auf die Diagonale a2–g8 und zielt auf f7.", "Schwarz deckt e5 dauerhaft und öffnet den Läufer c8. Jetzt ist die Drohung auf e5 endgültig weg.", "Weiß bereitet d4 vor und schafft für den Läufer das Rückzugsfeld c2.", "König in Sicherheit.", "Ein kleiner, aber wichtiger Zug: Weiß verhindert …Lg4, das den Springer f3 fesseln und damit den Druck auf d4 schwächen würde.", "Schwarz greift den Läufer an und will den wertvollen Spanisch-Läufer abtauschen. Gleichzeitig wird der Weg für den c-Bauern frei.", "Weiß rettet den Läufer nach c2. Von dort zielt er auf den schwarzen Königsflügel (h7).", "Tschigorin-Variante: Schwarz gewinnt Raum am Damenflügel und erhöht den Druck auf d4. Weiß spielt im Zentrum und am Königsflügel, Schwarz am Damenflügel."], "merk": ["Spanisch greift den Verteidiger von e5 an, nicht e5 selbst.", "Die Drohung Lxc6 + Sxe5 ist erst echt, wenn e4 gedeckt ist (nach Te1).", "Schwarz verteidigt sich mit …a6, …b5, …d6 und gewinnt dabei Raum.", "h3 verhindert …Lg4 – typisches Vorbeugen."]}, "vs": ["Spanisch (Ruy Lopez)", "Morphy-Verteidigung (3…a6)"], "nm": ["<b>Spanisch:</b> Benannt nach dem spanischen Priester Ruy López de Segura, der die Eröffnung 1561 in seinem Schachbuch beschrieb. International heißt sie deshalb „Ruy Lopez“.", "<b>Morphy-Verteidigung:</b> Der Zug 3…a6 ist nach Paul Morphy (1837–1884) benannt, dem amerikanischen Schachgenie des 19. Jahrhunderts.", "<b>Tschigorin-Variante:</b> Der Aufbau mit …Sa5 und …c5 am Ende dieser Linie trägt den Namen des russischen Meisters Michail Tschigorin."], "ann": [[["k", "d5"], ["k", "f5"]], [["a", "e5d4"], ["a", "e5f4"]], [["a", "f3e5"]], [["p", "c6e5"]], [["a", "b5c6"], ["k", "e5"]], [["a", "a6b5"]], [["a", "a4c6"]], [["a", "f6e4"]], [["l", "f1e1"]], [["l", "e8g8"]], [["p", "e1e4"], ["l", "a4c6"], ["l", "f3e5"]], [["a", "b5a4"]], [["a", "b3f7"]], [["p", "d6e5"], ["l", "c8g4"]], [["l", "d2d4"], ["l", "b3c2"]], [["k", "g8"]], [["a", "h3g4"], ["k", "g4"]], [["a", "a5b3"], ["l", "c7c5"]], [["l", "c2h7"]], [["a", "c5d4"], ["l", "b5b4"]]]}, {"name": "Italienisch (Giuoco Piano)", "first": "e5", "pct": 0, "desc": "Läufer c4 zielt auf f7 – ruhiger, logischer Aufbau.", "san": ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6", "O-O", "O-O", "Re1", "a6", "Bb3", "Ba7", "Nbd2"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d3", "d7d6", "e1g1", "e8g8", "f1e1", "a7a6", "c4b3", "c5a7", "b1d2"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R", "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R", "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R", "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R", "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R", "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1", "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP1N1PPP/R1BQR1K1"], "strat": "Beide Läufer zielen auf die schwachen Punkte f7/f2. Weiß bereitet mit c3 und d3 in Ruhe d4 vor – ruhiges, logisches Aufbauspiel.", "w": "c3 + d3, später d4. Läufer über b3 nach c2 in Sicherheit. Springer b1–d2–f1–g3 zum Königsflügel.", "b": "Läufer c5 vor dem Vorstoß d4 rechtzeitig nach a7 zurückziehen. …a6 schafft ein Rückzugsfeld, …h6 verhindert Lg5.", "ch": {"intro": "Italienisch ist die natürlichste Eröffnung überhaupt: Jeder Zug folgt den Grundprinzipien. Weiß baut erst ein sicheres Fundament (c3, d3, Rochade, Te1) und bereitet dann in Ruhe den Vorstoß d4 vor. Ideal, um zu verstehen, WARUM man Figuren wohin stellt.", "m": ["Weiß besetzt das Zentrum und öffnet gleichzeitig zwei Diagonalen: für die Dame (d1–h5) und den Läufer f1 (f1–a6).", "Schwarz hält spiegelbildlich dagegen. Der Bauer e5 kontrolliert die wichtigen Felder d4 und f4.", "Entwicklung mit Tempo: Der Springer greift sofort e5 an. Schwarz muss reagieren, statt eigene Pläne zu verfolgen.", "Schwarz deckt e5 mit einem Entwicklungszug statt mit einem Bauernzug – zwei Fliegen mit einer Klappe. Zusätzlich kontrolliert der Springer d4.", "Der Läufer kommt auf seine aktivste Diagonale und zielt auf f7 – den schwächsten Punkt bei Schwarz, weil ihn nur der König deckt. Nebeneffekt: Die kurze Rochade ist jetzt möglich.", "Schwarz antwortet spiegelbildlich: Der Läufer zielt auf f2 und verstärkt die Kontrolle über d4.", "Der Schlüsselzug von Italienisch: c3 bereitet d4 vor. Wenn Weiß später d4 spielt, kann er nach einem Abtausch mit dem c-Bauern zurückschlagen und hat zwei Bauern im Zentrum.", "Entwicklung mit Angriff: Der Springer greift e4 an. Weiß muss jetzt e4 decken.", "Weiß deckt e4 ruhig mit d3 (»Giuoco Pianissimo« – das ganz ruhige Spiel). Statt sofort mit d4 zu kämpfen, baut er erst fertig auf. Der d-Bauer öffnet außerdem den Läufer c1.", "Schwarz stützt e5 dauerhaft und öffnet den Läufer c8. Jetzt steht das schwarze Zentrum bombenfest.", "König in Sicherheit, Turm Richtung Mitte. Faustregel: Vor dem Kampf im Zentrum immer erst rochieren.", "Schwarz macht dasselbe – beide Könige sind sicher.", "Der Turm geht auf die e-Linie: Er stützt e4 und den späteren Vorstoß d4. Außerdem wird f1 frei – dort läuft später der Springer b1 durch (d2–f1–g3).", "Ein wichtiger Vorbeugezug: Schwarz schafft das Rückzugsfeld a7 für den Läufer c5. Ohne a6 könnte Weiß den Läufer mit b4 oder d4 vertreiben und Tempo gewinnen.", "Auch Weiß zieht seinen Läufer vorsorglich zurück. Auf b3 ist er sicher vor …d5 und …Sa5, zielt aber weiter auf f7.", "Der Läufer geht aus der Schusslinie von d4 und b4, bleibt aber auf seiner Diagonale Richtung f2. Sehr typisch: Läufer auf b3 gegen Läufer auf a7.", "Der Damenspringer kann nicht nach c3 (da steht der Bauer). Also geht er über d2 nach f1 und g3 – Richtung schwarzer König. Jetzt ist der Aufbau komplett, und Weiß kann d4 vorbereiten."], "merk": ["Erst Fundament (c3, d3, Rochade, Te1), dann d4.", "Läufer rechtzeitig zurückziehen (Lb3 / …La7), bevor sie mit Tempo vertrieben werden.", "Springer b1 geht über d2–f1–g3, weil c3 besetzt ist.", "f7 und f2 sind die wunden Punkte – immer im Blick behalten."]}, "vs": ["Italienisch (Giuoco Piano)", "Klassische Antwort (3…Lc5)"], "nm": ["<b>Italienisch:</b> Italienische Meister des 16. und 17. Jahrhunderts – vor allem Gioachino Greco – haben diese Eröffnung als Erste ausführlich untersucht und aufgeschrieben.", "<b>Giuoco Piano</b> ist Italienisch für „ruhiges Spiel“. Die besonders ruhige Form mit d3 (wie hier) heißt <b>Giuoco Pianissimo</b> – „ganz ruhiges Spiel“.", "<b>Schwarz:</b> Die Antwort 3…Lc5 hat keinen eigenen Namen. Sie ist einfach die klassische Antwort innerhalb der Italienischen Partie. Der Sammelbegriff für alle Partien nach 1.e4 e5 lautet „Offene Spiele“."], "ann": [[["l", "d1h5"], ["l", "f1a6"], ["k", "d5"], ["k", "f5"]], [["a", "e5d4"], ["a", "e5f4"]], [["a", "f3e5"]], [["p", "c6e5"], ["a", "c6d4"]], [["a", "c4f7"], ["k", "f7"]], [["a", "c5f2"], ["a", "c5d4"], ["k", "f2"]], [["l", "d2d4"], ["a", "c3d4"]], [["a", "f6e4"]], [["p", "d3e4"], ["l", "c1g5"]], [["p", "d6e5"], ["l", "c8g4"]], [["l", "f1e1"]], [["l", "f8e8"]], [["p", "e1e4"], ["l", "b1d2"], ["l", "d2f1"], ["l", "f1g3"]], [["l", "c5a7"], ["k", "a7"]], [["a", "b3f7"]], [["a", "a7f2"]], [["l", "d2f1"], ["l", "f1g3"], ["l", "d3d4"]]]}, {"name": "Vierspringerspiel", "first": "e5", "pct": 0, "desc": "Beide entwickeln erst alle Springer – ideal zum Lernen.", "san": ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6", "Bb5", "Bb4", "O-O", "O-O", "d3", "d6", "Bg5", "Bxc3", "bxc3", "Qe7"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "b1c3", "g8f6", "f1b5", "f8b4", "e1g1", "e8g8", "d2d3", "d7d6", "c1g5", "b4c3", "b2c3", "d8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/2N2N2/PPPP1PPP/R1BQK2R", "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQK2R", "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1", "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1", "r1bq1rk1/pppp1ppp/2n2n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/1b2P3/2NP1N2/PPP2PPP/R2Q1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/4P3/2bP1N2/PPP2PPP/R2Q1RK1", "r1bq1rk1/ppp2ppp/2np1n2/1B2p1B1/4P3/2PP1N2/P1P2PPP/R2Q1RK1", "r1b2rk1/ppp1qppp/2np1n2/1B2p1B1/4P3/2PP1N2/P1P2PPP/R2Q1RK1"], "strat": "Beide entwickeln zuerst alle vier Springer, dann die Läufer – die Grundprinzipien in Reinform. Solide und symmetrisch.", "w": "Nach Lb5 Druck auf c6 und damit auf e5. Mit Lg5 fesseln und Sd5 vorbereiten. Doppelbauer nach …Lxc3 bxc3 ist okay – dafür Läuferpaar.", "b": "Die Symmetrie nicht blind fortsetzen: Nach Lg5 drohen Sd5 und Druck auf f6. Rechtzeitig …Lxc3 und …De7 spielen."}, {"name": "Schottisch", "first": "e5", "pct": 0, "desc": "Weiß öffnet sofort mit d4 das Zentrum.", "san": ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6"], "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "d2d4", "e5d4", "f3d4", "g8f6", "d4c6", "b7c6", "e4e5", "d8e7", "d1e2", "f6d5", "c2c4", "c8a6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/pppp1ppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/pppp1ppp/2N2n2/8/4P3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/p1pp1ppp/2p2n2/8/4P3/8/PPP2PPP/RNBQKB1R", "r1bqkb1r/p1pp1ppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R", "r1b1kb1r/p1ppqppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R", "r1b1kb1r/p1ppqppp/2p2n2/4P3/8/8/PPP1QPPP/RNB1KB1R", "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R", "r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R", "r3kb1r/p1ppqppp/b1p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R"], "strat": "Weiß öffnet mit d4 sofort das Zentrum und bekommt freies Figurenspiel statt langer Manöver.", "w": "Nach Sxc6 bxc6 mit e5 den Springer vertreiben, mit c4 den Bauern d5 angreifen.", "b": "Der Doppelbauer c6 bringt die halboffene b-Linie und das Läuferpaar. …De7 fesselt den Bauern e5."}, {"name": "Russisch (Petrow)", "first": "e5", "pct": 0, "desc": "Schwarz greift e4 sofort spiegelbildlich an – sehr solide.", "san": ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5", "Bd3", "Nc6", "O-O", "Be7", "c4", "Nb4"], "uci": ["e2e4", "e7e5", "g1f3", "g8f6", "f3e5", "d7d6", "e5f3", "f6e4", "d2d4", "d6d5", "f1d3", "b8c6", "e1g1", "f8e7", "c2c4", "c6b4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/pppp1ppp/5n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p4/8/4n3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p4/8/3Pn3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n5/3p4/3Pn3/3B1N2/PPP2PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n5/3p4/2PPn3/3B1N2/PP3PPP/RNBQ1RK1", "r1bqk2r/ppp1bppp/8/3p4/1nPPn3/3B1N2/PP3PPP/RNBQ1RK1"], "strat": "Schwarz greift e4 spiegelbildlich an. Sehr solide und remisträchtig – Lieblingswaffe von Spielern, die nicht verlieren wollen.", "w": "Raum mit c4 gewinnen, Druck auf der e-Linie. Den Springer e4 vertreiben.", "b": "Wichtig: Nach Sxe5 NICHT sofort …Sxe4 (dann gewinnt De2), sondern erst …d6 und Sf3 abwarten."}, {"name": "Philidor", "first": "e5", "pct": 0, "desc": "Schwarz stützt e5 mit d6 – fest, aber passiv.", "san": ["e4", "e5", "Nf3", "d6", "d4", "Nf6", "Nc3", "Nbd7", "Bc4", "Be7", "O-O", "O-O"], "uci": ["e2e4", "e7e5", "g1f3", "d7d6", "d2d4", "g8f6", "b1c3", "b8d7", "f1c4", "f8e7", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/3p1n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQK2R", "r1bqk2r/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQK2R", "r1bqk2r/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQ1RK1", "r1bq1rk1/pppnbppp/3p1n2/4p3/2BPP3/2N2N2/PPP2PPP/R1BQ1RK1"], "strat": "Schwarz stützt e5 mit d6 – fest, aber eng. Weiß hat mehr Raum und freiere Figuren.", "w": "Läufer c4 zielt auf f7, Druck auf e5 aufbauen. Raumvorteil erhalten, nicht unnötig tauschen.", "b": "Feste Kette halten, Spiel mit …c6, …b5 und …Te8. Vorsicht vor Lxf7+ Taktiken."}, {"name": "Königsgambit", "first": "e5", "pct": 0, "desc": "Weiß opfert den f-Bauern für schnellen Angriff.", "san": ["e4", "e5", "f4", "exf4", "Nf3", "g5", "h4", "g4", "Ne5", "Nf6"], "uci": ["e2e4", "e7e5", "f2f4", "e5f4", "g1f3", "g7g5", "h2h4", "g5g4", "f3e5", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/8/4Pp2/8/PPPP2PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/8/4Pp2/5N2/PPPP2PP/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/6p1/4Pp2/5N2/PPPP2PP/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/6p1/4Pp1P/5N2/PPPP2P1/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/8/4PppP/5N2/PPPP2P1/RNBQKB1R", "rnbqkbnr/pppp1p1p/8/4N3/4PppP/8/PPPP2P1/RNBQKB1R", "rnbqkb1r/pppp1p1p/5n2/4N3/4PppP/8/PPPP2P1/RNBQKB1R"], "strat": "Weiß opfert den f-Bauern, um die f-Linie zu öffnen und das Zentrum zu beherrschen. Romantisches Angriffsschach.", "w": "Schnell entwickeln, mit h4 die schwarze Bauernkette sprengen, Angriff auf f7.", "b": "Mehrbauer mit …g5 halten oder für Entwicklung zurückgeben. Der eigene König steht luftig – rechtzeitig sichern."}, {"name": "Wiener Partie", "first": "e5", "pct": 0, "desc": "Erst Sc3, dann f4 – ein vorbereitetes Königsgambit.", "san": ["e4", "e5", "Nc3", "Nf6", "f4", "d5", "fxe5", "Nxe4", "Nf3", "Be7"], "uci": ["e2e4", "e7e5", "b1c3", "g8f6", "f2f4", "d7d5", "f4e5", "f6e4", "g1f3", "f8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pp3/4PP2/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pP3/4P3/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3pP3/4n3/2N5/PPPP2PP/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R", "rnbqk2r/ppp1bppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R"], "strat": "Sc3 deckt e4, dann folgt f4 – ein vorbereitetes Königsgambit.", "w": "Nach …d5 fxe5 Raum gewinnen, die f-Linie nutzen.", "b": "Sofortiger Zentrumsschlag …d5 ist die beste Antwort. Springer e4 aktiv halten."}, {"name": "Französisch (Winawer)", "first": "e6", "pct": 13, "desc": "Schwarz baut eine feste Bauernkette e6–d5.", "san": ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7", "Qg4", "O-O"], "uci": ["e2e4", "e7e6", "d2d4", "d7d5", "b1c3", "f8b4", "e4e5", "c7c5", "a2a3", "b4c3", "b2c3", "g8e7", "d1g4", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp2ppp/4p3/3pP3/1b1P4/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/1b1P4/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/1b1P4/P1N5/1PP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/3P4/P1b5/1PP2PPP/R1BQKBNR", "rnbqk1nr/pp3ppp/4p3/2ppP3/3P4/P1P5/2P2PPP/R1BQKBNR", "rnbqk2r/pp2nppp/4p3/2ppP3/3P4/P1P5/2P2PPP/R1BQKBNR", "rnbqk2r/pp2nppp/4p3/2ppP3/3P2Q1/P1P5/2P2PPP/R1B1KBNR", "rnbq1rk1/pp2nppp/4p3/2ppP3/3P2Q1/P1P5/2P2PPP/R1B1KBNR"], "strat": "Geschlossenes Zentrum: Weiß greift am Königsflügel an, Schwarz kontert am Damenflügel mit …c5. Doppelbauer c3 gegen schwarze Felderschwächen.", "w": "Dg4 greift g7 an. Läuferpaar und Raum nutzen, Königsangriff.", "b": "Bauernkette mit …c5 und …f6 von hinten angreifen. Der Läufer c8 ist die Dauersorge. Nicht blind gegen Dg4 rochieren."}, {"name": "Caro-Kann", "first": "c6", "pct": 8, "desc": "Wie Französisch, aber der weißfeldrige Läufer kommt raus.", "san": ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6", "h4", "h6", "Nf3", "Nd7", "h5", "Bh7", "Bd3", "Bxd3", "Qxd3"], "uci": ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "c8f5", "e4g3", "f5g6", "h2h4", "h7h6", "g1f3", "b8d7", "h4h5", "g6h7", "f1d3", "h7d3", "d1d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkbnr/pp2pppp/2p5/8/3Pp3/2N5/PPP2PPP/R1BQKBNR", "rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p5/5b2/3P4/6N1/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p3b1/8/3P4/6N1/PPP2PPP/R1BQKBNR", "rn1qkbnr/pp2pppp/2p3b1/8/3P3P/6N1/PPP2PP1/R1BQKBNR", "rn1qkbnr/pp2ppp1/2p3bp/8/3P3P/6N1/PPP2PP1/R1BQKBNR", "rn1qkbnr/pp2ppp1/2p3bp/8/3P3P/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1nppp1/2p3bp/8/3P3P/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1nppp1/2p3bp/7P/3P4/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1npppb/2p4p/7P/3P4/5NN1/PPP2PP1/R1BQKB1R", "r2qkbnr/pp1npppb/2p4p/7P/3P4/3B1NN1/PPP2PP1/R1BQK2R", "r2qkbnr/pp1nppp1/2p4p/7P/3P4/3b1NN1/PPP2PP1/R1BQK2R", "r2qkbnr/pp1nppp1/2p4p/7P/3P4/3Q1NN1/PPP2PP1/R1B1K2R"], "strat": "Solide Struktur, der Läufer kommt vor …e6 nach f5. Schwarz hat kaum Schwächen, Weiß mehr Raum.", "w": "Mit Sg3 den Läufer jagen, h4–h5 gewinnt Raum. Lange Rochade ist möglich.", "b": "…h6 gegen h5, dann …Sd7, …Sgf6, …e6. Ausgleich über Abtausch suchen."}, {"name": "Pirc", "first": "d6", "pct": 4, "desc": "Schwarz lässt Weiß das Zentrum und fianchettiert.", "san": ["e4", "d6", "d4", "Nf6", "Nc3", "g6", "Be3", "Bg7", "Qd2", "c6", "f3", "b5"], "uci": ["e2e4", "d7d6", "d2d4", "g8f6", "b1c3", "g7g6", "c1e3", "f8g7", "d1d2", "c7c6", "f2f3", "b7b5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p1n2/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "rnbqk2r/pp2ppbp/2pp1np1/8/3PP3/2N1BP2/PPPQ2PP/R3KBNR", "rnbqk2r/p3ppbp/2pp1np1/1p6/3PP3/2N1BP2/PPPQ2PP/R3KBNR"], "strat": "Hypermodern: Schwarz lässt Weiß das Zentrum bauen und greift es später an.", "w": "»150-Angriff«: Le3, Dd2, Lh6 tauscht den Läufer g7, dann h4–h5 gegen den König.", "b": "Gegenspiel am Damenflügel mit …b5. Nicht passiv werden, Zentrumshebel …c5 oder …e5 vorbereiten."}, {"name": "Modern", "first": "g6", "pct": 3, "desc": "Sofortiges Fianchetto, sehr flexibel.", "san": ["e4", "g6", "d4", "Bg7", "Nc3", "d6", "Be3", "a6", "Qd2", "Nd7"], "uci": ["e2e4", "g7g6", "d2d4", "f8g7", "b1c3", "d7d6", "c1e3", "a7a6", "d1d2", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk1nr/1pp1ppbp/p2p2p1/8/3PP3/2N1B3/PPP2PPP/R2QKBNR", "rnbqk1nr/1pp1ppbp/p2p2p1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR", "r1bqk1nr/1ppnppbp/p2p2p1/8/3PP3/2N1B3/PPPQ1PPP/R3KBNR"], "strat": "Wie Pirc, aber der Springer bleibt länger flexibel. Sehr anpassungsfähig.", "w": "Gleicher Plan: Le3, Dd2, Lh6. Raumvorteil ausbauen.", "b": "…a6/…b5 Gegenspiel, später …c5 oder …e5."}, {"name": "Skandinavisch", "first": "d5", "pct": 2, "desc": "Schwarz schlägt sofort auf e4 zurück.", "san": ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "Bf5", "Bc4", "e6", "Bd2", "c6"], "uci": ["e2e4", "d7d5", "e4d5", "d8d5", "b1c3", "d5a5", "d2d4", "g8f6", "g1f3", "c8f5", "f1c4", "e7e6", "c1d2", "c7c6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR", "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR", "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR", "rnb1kbnr/ppp1pppp/8/q7/8/2N5/PPPP1PPP/R1BQKBNR", "rnb1kbnr/ppp1pppp/8/q7/3P4/2N5/PPP2PPP/R1BQKBNR", "rnb1kb1r/ppp1pppp/5n2/q7/3P4/2N5/PPP2PPP/R1BQKBNR", "rnb1kb1r/ppp1pppp/5n2/q7/3P4/2N2N2/PPP2PPP/R1BQKB1R", "rn2kb1r/ppp1pppp/5n2/q4b2/3P4/2N2N2/PPP2PPP/R1BQKB1R", "rn2kb1r/ppp1pppp/5n2/q4b2/2BP4/2N2N2/PPP2PPP/R1BQK2R", "rn2kb1r/ppp2ppp/4pn2/q4b2/2BP4/2N2N2/PPP2PPP/R1BQK2R", "rn2kb1r/ppp2ppp/4pn2/q4b2/2BP4/2N2N2/PPPB1PPP/R2QK2R", "rn2kb1r/pp3ppp/2p1pn2/q4b2/2BP4/2N2N2/PPPB1PPP/R2QK2R"], "strat": "Schwarz löst die Zentrumsspannung sofort. Die Dame kommt früh raus und wird angegriffen.", "w": "Mit Entwicklungszügen Tempo gegen die Dame gewinnen.", "b": "Dame nach a5 (sicher und fesselt), Lf5 vor …e6. Solide Struktur c6/e6."}, {"name": "Aljechin", "first": "Nf6", "pct": 1, "desc": "Der Springer lockt die weißen Bauern nach vorn.", "san": ["e4", "Nf6", "e5", "Nd5", "d4", "d6", "Nf3", "Bg4", "Be2", "e6", "O-O", "Be7", "c4", "Nb6"], "uci": ["e2e4", "g8f6", "e4e5", "f6d5", "d2d4", "d7d6", "g1f3", "c8g4", "f1e2", "e7e6", "e1g1", "f8e7", "c2c4", "d5b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/8/3nP3/8/8/PPPP1PPP/RNBQKBNR", "rnbqkb1r/pppppppp/8/3nP3/3P4/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/8/PPP2PPP/RNBQKBNR", "rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/5N2/PPP2PPP/RNBQKB1R", "rn1qkb1r/ppp1pppp/3p4/3nP3/3P2b1/5N2/PPP2PPP/RNBQKB1R", "rn1qkb1r/ppp1pppp/3p4/3nP3/3P2b1/5N2/PPP1BPPP/RNBQK2R", "rn1qkb1r/ppp2ppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQK2R", "rn1qkb1r/ppp2ppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/3pp3/3nP3/3P2b1/5N2/PPP1BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/3pp3/3nP3/2PP2b1/5N2/PP2BPPP/RNBQ1RK1", "rn1qk2r/ppp1bppp/1n1pp3/4P3/2PP2b1/5N2/PP2BPPP/RNBQ1RK1"], "strat": "Schwarz lockt die weißen Bauern nach vorn und greift das überdehnte Zentrum an.", "w": "Zentrum nicht überdehnen, Raum in Ruhe nutzen.", "b": "Druck auf e5 mit …d6. …Lg4 bindet den Springer f3. Springer b6 aktiv nutzen."}, {"name": "Nimzowitsch-Verteidigung", "first": "Nc6", "pct": 0.5, "desc": "Springer vor dem Bauern – selten, aber spielbar.", "san": ["e4", "Nc6", "Nf3", "d6", "d4", "Nf6", "Nc3", "Bg4"], "uci": ["e2e4", "b8c6", "g1f3", "d7d6", "d2d4", "g8f6", "b1c3", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR", "r1bqkbnr/pppppppp/2n5/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/ppp1pppp/2np4/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "r1bqkbnr/ppp1pppp/2np4/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkb1r/ppp1pppp/2np1n2/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "r1bqkb1r/ppp1pppp/2np1n2/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "r2qkb1r/ppp1pppp/2np1n2/8/3PP1b1/2N2N2/PPP2PPP/R1BQKB1R"], "strat": "Springer vor dem Bauern, Druck auf d4. Selten, aber spielbar.", "w": "Zentrum mit d4 und Sc3 besetzen.", "b": "…Lg4 fesselt den Springer, Druck auf d4."}, {"name": "Owen-Verteidigung", "first": "b6", "pct": 0.3, "desc": "Damenfianchetto gegen e4.", "san": ["e4", "b6", "d4", "Bb7", "Bd3", "e6", "Nf3", "c5", "c3", "Nf6"], "uci": ["e2e4", "b7b6", "d2d4", "c8b7", "f1d3", "e7e6", "g1f3", "c7c5", "c2c3", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/p1pppppp/1p6/8/4P3/8/PPPP1PPP/RNBQKBNR", "rnbqkbnr/p1pppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR", "rn1qkbnr/pbpppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR", "rn1qkbnr/pbpppppp/1p6/8/3PP3/3B4/PPP2PPP/RNBQK1NR", "rn1qkbnr/pbpp1ppp/1p2p3/8/3PP3/3B4/PPP2PPP/RNBQK1NR", "rn1qkbnr/pbpp1ppp/1p2p3/8/3PP3/3B1N2/PPP2PPP/RNBQK2R", "rn1qkbnr/pb1p1ppp/1p2p3/2p5/3PP3/3B1N2/PPP2PPP/RNBQK2R", "rn1qkbnr/pb1p1ppp/1p2p3/2p5/3PP3/2PB1N2/PP3PPP/RNBQK2R", "rn1qkb1r/pb1p1ppp/1p2pn2/2p5/3PP3/2PB1N2/PP3PPP/RNBQK2R"], "strat": "Damenfianchetto: Der Läufer b7 zielt auf e4.", "w": "Ld3 deckt e4, Zentrum halten.", "b": "…e6 und …c5 bauen Druck auf."}]}, {"key": "d4", "label": "1.d4", "name": "Damenbauernspiel", "pct": 39, "desc": "Weiß besetzt das Zentrum mit gedecktem Bauern – meist ruhiger und strategisch.", "lines": [{"name": "Nimzo-Indisch", "first": "Nf6", "pct": 57, "desc": "Läufer b4 fesselt den Springer c3 – Top-Verteidigung.", "san": ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Qc2", "O-O", "a3", "Bxc3+", "Qxc3", "d5", "Nf3", "dxc4", "Qxc4", "b6"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "b1c3", "f8b4", "d1c2", "e8g8", "a2a3", "b4c3", "c2c3", "d7d5", "g1f3", "d5c4", "c3c4", "b7b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/1bPP4/P1N5/1PQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1b5/1PQ1PPPP/R1B1KBNR", "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1Q5/1P2PPPP/R1B1KBNR", "rnbq1rk1/ppp2ppp/4pn2/3p4/2PP4/P1Q5/1P2PPPP/R1B1KBNR", "rnbq1rk1/ppp2ppp/4pn2/3p4/2PP4/P1Q2N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/ppp2ppp/4pn2/8/2pP4/P1Q2N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/ppp2ppp/4pn2/8/2QP4/P4N2/1P2PPPP/R1B1KB1R", "rnbq1rk1/p1p2ppp/1p2pn2/8/2QP4/P4N2/1P2PPPP/R1B1KB1R"], "strat": "Lb4 fesselt den Springer und kontrolliert e4. Schwarz gibt oft das Läuferpaar für einen weißen Doppelbauern.", "w": "Dc2 oder a3 verhindert den Doppelbauern. Läuferpaar ausspielen.", "b": "e4 kontrollieren, schnell rochieren, dann …d5 oder …c5 als Zentrumsschlag."}, {"name": "Damenindisch", "first": "Nf6", "pct": 0, "desc": "Schwarz kontrolliert e4 mit dem Läufer b7/a6.", "san": ["d4", "Nf6", "c4", "e6", "Nf3", "b6", "g3", "Ba6", "b3", "Bb4+", "Bd2", "Be7", "Bg2", "c6", "Bc3", "d5"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "g1f3", "b7b6", "g2g3", "c8a6", "b2b3", "f8b4", "c1d2", "b4e7", "f1g2", "c7c6", "d2c3", "d7d5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R", "rn1qkb1r/p1pp1ppp/bp2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R", "rn1qkb1r/p1pp1ppp/bp2pn2/8/2PP4/1P3NP1/P3PP1P/RNBQKB1R", "rn1qk2r/p1pp1ppp/bp2pn2/8/1bPP4/1P3NP1/P3PP1P/RNBQKB1R", "rn1qk2r/p1pp1ppp/bp2pn2/8/1bPP4/1P3NP1/P2BPP1P/RN1QKB1R", "rn1qk2r/p1ppbppp/bp2pn2/8/2PP4/1P3NP1/P2BPP1P/RN1QKB1R", "rn1qk2r/p1ppbppp/bp2pn2/8/2PP4/1P3NP1/P2BPPBP/RN1QK2R", "rn1qk2r/p2pbppp/bpp1pn2/8/2PP4/1P3NP1/P2BPPBP/RN1QK2R", "rn1qk2r/p2pbppp/bpp1pn2/8/2PP4/1PB2NP1/P3PPBP/RN1QK2R", "rn1qk2r/p3bppp/bpp1pn2/3p4/2PP4/1PB2NP1/P3PPBP/RN1QK2R"], "strat": "Schwarz kontrolliert e4 mit dem Läufer von b7 bzw. a6 aus.", "w": "Fianchetto g3, Druck auf der langen Diagonale.", "b": "…La6 greift c4 an und stört. …d5 kommt später."}, {"name": "Katalanisch", "first": "Nf6", "pct": 0, "desc": "Weiß fianchettiert und drückt auf die lange Diagonale.", "san": ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O", "O-O", "dxc4", "Qc2", "a6", "Qxc4", "b5", "Qc2", "Bb7"], "uci": ["d2d4", "g8f6", "c2c4", "e7e6", "g2g3", "d7d5", "f1g2", "f8e7", "g1f3", "e8g8", "e1g1", "d5c4", "d1c2", "a7a6", "c2c4", "b7b5", "c4c2", "c8b7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/6P1/PP2PP1P/RNBQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PP1P/RNBQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR", "rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/6P1/PP2PPBP/RNBQK1NR", "rnbqk2r/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQK2R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQK2R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PPQ1PPBP/RNB2RK1", "rnbq1rk1/1pp1bppp/p3pn2/8/2pP4/5NP1/PPQ1PPBP/RNB2RK1", "rnbq1rk1/1pp1bppp/p3pn2/8/2QP4/5NP1/PP2PPBP/RNB2RK1", "rnbq1rk1/2p1bppp/p3pn2/1p6/2QP4/5NP1/PP2PPBP/RNB2RK1", "rnbq1rk1/2p1bppp/p3pn2/1p6/3P4/5NP1/PPQ1PPBP/RNB2RK1", "rn1q1rk1/1bp1bppp/p3pn2/1p6/3P4/5NP1/PPQ1PPBP/RNB2RK1"], "strat": "Weiß gibt c4 zeitweise her. Der Läufer g2 drückt auf den Damenflügel.", "w": "Bauer c4 mit Dc2 oder Da4 zurückgewinnen, Druck auf die lange Diagonale.", "b": "Mit …a6/…b5 halten oder mit …c5 ausgleichen."}, {"name": "Königsindisch", "first": "Nf6", "pct": 0, "desc": "Schwarz lässt das Zentrum und kontert mit e5.", "san": ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O", "Be2", "e5", "O-O", "Nc6", "d5", "Ne7"], "uci": ["d2d4", "g8f6", "c2c4", "g7g6", "b1c3", "f8g7", "e2e4", "d7d6", "g1f3", "e8g8", "f1e2", "e7e5", "e1g1", "b8c6", "d4d5", "c6e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp2pbp/2np1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp2pbp/2np1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Schwarz lässt Weiß das Zentrum, sperrt es mit …e5 und greift dann am Königsflügel mit …f5 an. Weiß greift am Damenflügel an.", "w": "Nach d5 Damenflügelangriff mit b4 und c5.", "b": "…Se8 oder …Sd7, dann …f5–f4–g5 Richtung König."}, {"name": "Grünfeld", "first": "Nf6", "pct": 0, "desc": "Schwarz greift das weiße Zentrum mit d5 und Lg7 an.", "san": ["d4", "Nf6", "c4", "g6", "Nc3", "d5", "cxd5", "Nxd5", "e4", "Nxc3", "bxc3", "Bg7", "Bc4", "c5", "Ne2", "Nc6", "Be3", "O-O", "O-O"], "uci": ["d2d4", "g8f6", "c2c4", "g7g6", "b1c3", "d7d5", "c4d5", "f6d5", "e2e4", "d5c3", "b2c3", "f8g7", "f1c4", "c7c5", "g1e2", "b8c6", "c1e3", "e8g8", "e1g1"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/5np1/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/5np1/3P4/3P4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/3n4/3P4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/3n4/3PP3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/8/3PP3/2n5/PP3PPP/R1BQKBNR", "rnbqkb1r/ppp1pp1p/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR", "rnbqk2r/ppp1ppbp/6p1/8/2BPP3/2P5/P4PPP/R1BQK1NR", "rnbqk2r/pp2ppbp/6p1/2p5/2BPP3/2P5/P4PPP/R1BQK1NR", "rnbqk2r/pp2ppbp/6p1/2p5/2BPP3/2P5/P3NPPP/R1BQK2R", "r1bqk2r/pp2ppbp/2n3p1/2p5/2BPP3/2P5/P3NPPP/R1BQK2R", "r1bqk2r/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2QK2R", "r1bq1rk1/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2QK2R", "r1bq1rk1/pp2ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/R2Q1RK1"], "strat": "Schwarz lässt Weiß ein großes Zentrum und greift es mit Lg7, …c5 und …Sc6 an.", "w": "Zentrum stützen (Le3, Se2), d5-Vorstoß vorbereiten.", "b": "Druck auf d4 halten, …Lg4 und …Dc7 helfen."}, {"name": "Benoni", "first": "Nf6", "pct": 0, "desc": "Unausgeglichene Bauernstruktur – scharfes Spiel.", "san": ["d4", "Nf6", "c4", "c5", "d5", "e6", "Nc3", "exd5", "cxd5", "d6", "e4", "g6", "Nf3", "Bg7", "Be2", "O-O", "O-O", "Re8"], "uci": ["d2d4", "g8f6", "c2c4", "c7c5", "d4d5", "e7e6", "b1c3", "e6d5", "c4d5", "d7d6", "e2e4", "g7g6", "g1f3", "f8g7", "f1e2", "e8g8", "e1g1", "f8e8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2p5/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1p1ppp/4pn2/2pP4/2P5/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp1p1ppp/5n2/2pp4/2P5/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp1p1ppp/5n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp3ppp/3p1n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/pp3ppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/pp3p1p/3p1np1/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rnbqkb1r/pp3p1p/3p1np1/2pP4/4P3/2N2N2/PP3PPP/R1BQKB1R", "rnbqk2r/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP3PPP/R1BQKB1R", "rnbqk2r/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQK2R", "rnbq1rk1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1", "rnbqr1k1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Asymmetrie: Weiß hat die Zentrumsmehrheit (e4–e5), Schwarz die Damenflügelmehrheit (…b5).", "w": "Mit e4–e5 durchbrechen, das Feld c4 für den Springer.", "b": "…a6 und …b5 als Gegenspiel, Läufer g7 aktiv halten."}, {"name": "Benko-Gambit (Wolga)", "first": "Nf6", "pct": 0, "desc": "Bauernopfer für Druck auf der a- und b-Linie.", "san": ["d4", "Nf6", "c4", "c5", "d5", "b5", "cxb5", "a6", "bxa6", "Bxa6", "Nc3", "d6", "e4", "Bxf1", "Kxf1", "g6"], "uci": ["d2d4", "g8f6", "c2c4", "c7c5", "d4d5", "b7b5", "c4b5", "a7a6", "b5a6", "c8a6", "b1c3", "d7d6", "e2e4", "a6f1", "e1f1", "g7g6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2p5/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/p2ppppp/5n2/1ppP4/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/p2ppppp/5n2/1PpP4/8/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/3ppppp/p4n2/1PpP4/8/8/PP2PPPP/RNBQKBNR", "rnbqkb1r/3ppppp/P4n2/2pP4/8/8/PP2PPPP/RNBQKBNR", "rn1qkb1r/3ppppp/b4n2/2pP4/8/8/PP2PPPP/RNBQKBNR", "rn1qkb1r/3ppppp/b4n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rn1qkb1r/4pppp/b2p1n2/2pP4/8/2N5/PP2PPPP/R1BQKBNR", "rn1qkb1r/4pppp/b2p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKBNR", "rn1qkb1r/4pppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQKbNR", "rn1qkb1r/4pppp/3p1n2/2pP4/4P3/2N5/PP3PPP/R1BQ1KNR", "rn1qkb1r/4pp1p/3p1np1/2pP4/4P3/2N5/PP3PPP/R1BQ1KNR"], "strat": "Schwarz opfert einen Bauern für langfristigen Druck auf der a- und b-Linie.", "w": "Mehrbauer halten, Damenflügel befestigen.", "b": "Türme auf a8/b8, Dame nach a5 oder b6. Endspiele sind oft angenehm für Schwarz."}, {"name": "London-System", "first": "Nf6", "pct": 0, "desc": "Weiß-System: Lf4, e3, c3 – fast immer gleich.", "san": ["d4", "Nf6", "Bf4", "d5", "e3", "e6", "Nf3", "c5", "c3", "Nc6", "Nbd2", "Bd6", "Bg3", "O-O", "Bd3"], "uci": ["d2d4", "g8f6", "c1f4", "d7d5", "e2e3", "e7e6", "g1f3", "c7c5", "c2c3", "b8c6", "b1d2", "f8d6", "f4g3", "e8g8", "f1d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R", "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R", "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R", "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R", "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R", "r1bqk2r/pp3ppp/2nbpn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R", "r1bqk2r/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R", "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R", "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R"], "strat": "Systemeröffnung: Lf4, e3, c3, Sbd2, Ld3 – fast unabhängig davon, was Schwarz macht.", "w": "Pyramide d4/c3/e3 halten. Später Se5 und Königsangriff.", "b": "…c5 und …Db6 greifen b2 an, …Ld6 tauscht den starken Läufer f4."}, {"name": "Trompowsky", "first": "Nf6", "pct": 0, "desc": "Lg5 sofort – Weiß weicht der Theorie aus.", "san": ["d4", "Nf6", "Bg5", "Ne4", "Bf4", "c5", "f3", "Qa5+", "c3", "Nf6"], "uci": ["d2d4", "g8f6", "c1g5", "f6e4", "g5f4", "c7c5", "f2f3", "d8a5", "c2c3", "e4f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/6B1/3P4/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pppppppp/8/6B1/3Pn3/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pppppppp/8/8/3PnB2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pp1ppppp/8/2p5/3PnB2/8/PPP1PPPP/RN1QKBNR", "rnbqkb1r/pp1ppppp/8/2p5/3PnB2/5P2/PPP1P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/8/q1p5/3PnB2/5P2/PPP1P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/8/q1p5/3PnB2/2P2P2/PP2P1PP/RN1QKBNR", "rnb1kb1r/pp1ppppp/5n2/q1p5/3P1B2/2P2P2/PP2P1PP/RN1QKBNR"], "strat": "Lg5 sofort – Weiß weicht der Theorie aus und droht einen Doppelbauern auf f6.", "w": "Nach …Se4 jagt f3 den Springer.", "b": "…c5 und …Db6 oder …Da5+ als Gegenspiel gegen b2."}, {"name": "Damengambit abgelehnt", "first": "d5", "pct": 27, "desc": "Schwarz hält d5 mit e6 – solide Hauptlinie.", "san": ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O", "Nf3", "h6", "Bh4", "b6"], "uci": ["d2d4", "d7d5", "c2c4", "e7e6", "b1c3", "g8f6", "c1g5", "f8e7", "e2e3", "e8g8", "g1f3", "h7h6", "g5h4", "b7b6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR", "rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1P3/PP3PPP/R2QKBNR", "rnbq1rk1/ppp1bppp/4pn2/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/ppp1bpp1/4pn1p/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R", "rnbq1rk1/p1p1bpp1/1p2pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R"], "strat": "Klassischer Zentrumskampf: Schwarz hält d5, Weiß drückt mit Lg5 und auf der c-Linie.", "w": "Minoritätsangriff b4–b5 in der Abtauschstruktur.", "b": "Befreiung mit …c5 oder …e5. Läufer c8 ist die Problemfigur – oft …b6/…Lb7.", "ch": {"intro": "Das Damengambit ist ein klassischer Zentrumskampf. Weiß bietet den c-Bauern an, um den schwarzen d-Bauern aus dem Zentrum zu locken. Schwarz lehnt ab und hält d5 mit …e6 eisern fest. Der Preis: Der Läufer c8 ist eingesperrt – fast die ganze Variante dreht sich darum, ihn zu befreien.", "m": ["Weiß besetzt das Zentrum. Anders als bei e4 ist der Bauer schon durch die Dame gedeckt – deshalb geht es hier ruhiger und strategischer zu.", "Schwarz hält spiegelbildlich dagegen und verhindert e4.", "Das »Gambit«: Weiß bietet den Flügelbauern gegen den Zentrumsbauern d5. Kein echtes Opfer – Weiß kann den Bauern fast immer zurückgewinnen.", "Schwarz lehnt ab und stützt d5 fest. Nachteil: Der Läufer c8 ist hinter e6 eingesperrt. Merke dir diesen Läufer – er ist das Thema der ganzen Partie.", "Weiß erhöht den Druck auf d5.", "Schwarz deckt d5 ein zweites Mal und entwickelt gleichzeitig.", "Der Läufer fesselt den Springer f6 an die Dame. Damit verteidigt der Springer d5 nur noch eingeschränkt – indirekter Druck auf d5.", "Schwarz hebt die Fesselung auf und bereitet die Rochade vor.", "Weiß deckt d4 und öffnet den Läufer f1. Das weiße Zentrum steht fest.", "König in Sicherheit.", "Entwicklung, Kontrolle über e5.", "Schwarz stellt dem Läufer die Frage: tauschen oder zurückziehen? Gleichzeitig bekommt der König ein Luftloch gegen spätere Grundreihenmatts.", "Weiß hält die Fesselung aufrecht.", "Tartakower-Variante: Schwarz löst sein Hauptproblem. Der Läufer c8 kommt über b7 ins Spiel und zielt auf das Zentrum. Später befreit Schwarz sich oft mit …c5."], "merk": ["Schwarz hält d5 – Weiß versucht, es zu untergraben.", "Das große Thema ist der eingesperrte Läufer c8: …b6 + …Lb7 befreit ihn.", "Befreiungsschläge für Schwarz: …c5 oder …e5.", "Weiß plant oft den Minoritätsangriff b4–b5 am Damenflügel."]}, "vs": ["Damengambit", "Damengambit abgelehnt (Tartakower)"], "nm": ["<b>Gambit</b> kommt vom italienischen „gambetto“ – jemandem ein Bein stellen. Gemeint ist: Man bietet Material an, um etwas anderes zu bekommen (Zeit, Zentrum, Angriff).", "<b>Damengambit:</b> Der angebotene Bauer steht am Damenflügel (c4). Zum Vergleich: Beim Königsgambit steht er am Königsflügel (f4).", "<b>Abgelehnt:</b> Schwarz nimmt den Bauern nicht (2…e6). Nimmt er ihn mit 2…dxc4, heißt es „Damengambit angenommen“.", "<b>Tartakower:</b> Der Aufbau mit …h6 und …b6 ist nach Savielly Tartakower benannt, einem Großmeister der 1920er-Jahre."], "ann": [[["a", "d4e5"], ["a", "d4c5"]], [["a", "d5e4"], ["a", "d5c4"]], [["a", "c4d5"]], [["p", "e6d5"], ["k", "c8"]], [["a", "c3d5"]], [["p", "f6d5"]], [["a", "g5f6"], ["l", "g5d8"]], [["k", "e7"]], [["p", "e3d4"], ["l", "f1d3"]], [["k", "g8"]], [["a", "f3e5"]], [["a", "h6g5"]], [["a", "h4f6"]], [["l", "c8b7"], ["l", "c7c5"]]]}, {"name": "Slawisch", "first": "d5", "pct": 0, "desc": "Schwarz stützt d5 mit c6, der Läufer bleibt frei.", "san": ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "a4", "Bf5", "e3", "e6", "Bxc4", "Bb4", "O-O", "O-O"], "uci": ["d2d4", "d7d5", "c2c4", "c7c6", "g1f3", "g8f6", "b1c3", "d5c4", "a2a4", "c8f5", "e2e3", "e7e6", "f1c4", "f8b4", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "rnbqkb1r/pp2pppp/2p2n2/8/P1pP4/2N2N2/1P2PPPP/R1BQKB1R", "rn1qkb1r/pp2pppp/2p2n2/5b2/P1pP4/2N2N2/1P2PPPP/R1BQKB1R", "rn1qkb1r/pp2pppp/2p2n2/5b2/P1pP4/2N1PN2/1P3PPP/R1BQKB1R", "rn1qkb1r/pp3ppp/2p1pn2/5b2/P1pP4/2N1PN2/1P3PPP/R1BQKB1R", "rn1qkb1r/pp3ppp/2p1pn2/5b2/P1BP4/2N1PN2/1P3PPP/R1BQK2R", "rn1qk2r/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQK2R", "rn1qk2r/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQ1RK1", "rn1q1rk1/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P3PPP/R1BQ1RK1"], "strat": "c6 stützt d5, ohne den Läufer c8 einzusperren.", "w": "a4 verhindert …b5, dann c4 zurückgewinnen.", "b": "…Lf5 vor …e6 spielen. Den Bauern c4 für Entwicklung zurückgeben."}, {"name": "Damengambit angenommen", "first": "d5", "pct": 0, "desc": "Schwarz nimmt c4 und gibt ihn später zurück.", "san": ["d4", "d5", "c4", "dxc4", "Nf3", "Nf6", "e3", "e6", "Bxc4", "c5", "O-O", "a6"], "uci": ["d2d4", "d7d5", "c2c4", "d5c4", "g1f3", "g8f6", "e2e3", "e7e6", "f1c4", "c7c5", "e1g1", "a7a6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/8/2pP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/8/2pP4/5N2/PP2PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/8/2pP4/4PN2/PP3PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/4PN2/PP3PPP/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/8/2BP4/4PN2/PP3PPP/RNBQK2R", "rnbqkb1r/pp3ppp/4pn2/2p5/2BP4/4PN2/PP3PPP/RNBQK2R", "rnbqkb1r/pp3ppp/4pn2/2p5/2BP4/4PN2/PP3PPP/RNBQ1RK1", "rnbqkb1r/1p3ppp/p3pn2/2p5/2BP4/4PN2/PP3PPP/RNBQ1RK1"], "strat": "Schwarz gibt das Zentrum her, gewinnt Zeit und schlägt mit …c5 zurück.", "w": "Bauer zurückgewinnen. Ein isolierter d-Bauer ist möglich – dann aktiv spielen.", "b": "…a6/…b5 für Raum, …c5 als Zentrumsschlag."}, {"name": "Albin-Gegengambit", "first": "d5", "pct": 0, "desc": "Schwarzes Gegenopfer mit e5.", "san": ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6", "g3", "Be6"], "uci": ["d2d4", "d7d5", "c2c4", "e7e5", "d4e5", "d5d4", "g1f3", "b8c6", "g2g3", "c8e6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/3pp3/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/3pP3/2P5/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/4P3/2Pp4/8/PP2PPPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/8/4P3/2Pp4/5N2/PP2PPPP/RNBQKB1R", "r1bqkbnr/ppp2ppp/2n5/4P3/2Pp4/5N2/PP2PPPP/RNBQKB1R", "r1bqkbnr/ppp2ppp/2n5/4P3/2Pp4/5NP1/PP2PP1P/RNBQKB1R", "r2qkbnr/ppp2ppp/2n1b3/4P3/2Pp4/5NP1/PP2PP1P/RNBQKB1R"], "strat": "Schwarzes Gegenopfer: Der Bauer d4 klemmt Weiß ein.", "w": "Bauer halten, g3 und Lg2. Falle: Nach …Lb4+ und …dxe3 droht eine Unterverwandlung zum Springer.", "b": "Aktiv spielen, oft lange Rochade, Druck auf e5."}, {"name": "Tschigorin", "first": "d5", "pct": 0, "desc": "Springer c6 statt Bauernstütze.", "san": ["d4", "d5", "c4", "Nc6", "Nc3", "dxc4", "Nf3", "Nf6", "e4", "Bg4"], "uci": ["d2d4", "d7d5", "c2c4", "b8c6", "b1c3", "d5c4", "g1f3", "g8f6", "e2e4", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "r1bqkbnr/ppp1pppp/2n5/3p4/2PP4/8/PP2PPPP/RNBQKBNR", "r1bqkbnr/ppp1pppp/2n5/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR", "r1bqkbnr/ppp1pppp/2n5/8/2pP4/2N5/PP2PPPP/R1BQKBNR", "r1bqkbnr/ppp1pppp/2n5/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/ppp1pppp/2n2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/ppp1pppp/2n2n2/8/2pPP3/2N2N2/PP3PPP/R1BQKB1R", "r2qkb1r/ppp1pppp/2n2n2/8/2pPP1b1/2N2N2/PP3PPP/R1BQKB1R"], "strat": "Figurenspiel statt Bauernstruktur, Druck auf d4.", "w": "Zentrum mit e4 und d5 ausbauen.", "b": "…Lg4 und …e5 erhöhen den Druck auf d4."}, {"name": "Holländisch (Leningrader)", "first": "f5", "pct": 2, "desc": "Schwarz kontrolliert e4 vom Flügel.", "san": ["d4", "f5", "g3", "Nf6", "Bg2", "g6", "Nf3", "Bg7", "O-O", "O-O", "c4", "d6", "Nc3", "Qe8"], "uci": ["d2d4", "f7f5", "g2g3", "g8f6", "f1g2", "g7g6", "g1f3", "f8g7", "e1g1", "e8g8", "c2c4", "d7d6", "b1c3", "d8e8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/3P4/6P1/PPP1PP1P/RNBQKBNR", "rnbqkb1r/ppppp1pp/5n2/5p2/3P4/6P1/PPP1PP1P/RNBQKBNR", "rnbqkb1r/ppppp1pp/5n2/5p2/3P4/6P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppppp2p/5np1/5p2/3P4/6P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppppp2p/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/3P4/5NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1", "rnb1qrk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Schwarz kontrolliert e4 mit f5 und plant einen Königsangriff, schwächt aber den eigenen Königsflügel.", "w": "Den Hebel e4 vorbereiten, Schwächen auf e6 und g6 nutzen.", "b": "…De8 nach h5, dann …e5 vorbereiten."}, {"name": "Altindisch", "first": "d6", "pct": 3, "desc": "Langsamer Aufbau mit Sbd7 und e5.", "san": ["d4", "d6", "Nf3", "Nf6", "c4", "Nbd7", "Nc3", "e5", "e4", "Be7", "Be2", "O-O", "O-O", "c6"], "uci": ["d2d4", "d7d6", "g1f3", "g8f6", "c2c4", "b8d7", "b1c3", "e7e5", "e2e4", "f8e7", "f1e2", "e8g8", "e1g1", "c7c6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/3p4/8/3P4/5N2/PPP1PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/3p1n2/8/3P4/5N2/PPP1PPPP/RNBQKB1R", "rnbqkb1r/ppp1pppp/3p1n2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "r1bqkb1r/pppnpppp/3p1n2/8/2PP4/5N2/PP2PPPP/RNBQKB1R", "r1bqkb1r/pppnpppp/3p1n2/8/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2PP4/2N2N2/PP2PPPP/R1BQKB1R", "r1bqkb1r/pppn1ppp/3p1n2/4p3/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "r1bqk2r/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP3PPP/R1BQKB1R", "r1bqk2r/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "r1bq1rk1/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R", "r1bq1rk1/pppnbppp/3p1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1", "r1bq1rk1/pp1nbppp/2pp1n2/4p3/2PPP3/2N2N2/PP2BPPP/R1BQ1RK1"], "strat": "Solider Aufbau mit …e5 ohne Fianchetto. Wenig Raum, aber fest.", "w": "Raumvorteil nutzen, Spiel am Damenflügel.", "b": "…c6, …Dc7, Läufer nach e7."}, {"name": "Modern gegen d4", "first": "g6", "pct": 2, "desc": "Fianchetto zuerst, Springer später.", "san": ["d4", "g6", "c4", "Bg7", "Nc3", "d6", "e4", "Nc6", "Be3", "e5", "d5", "Nce7"], "uci": ["d2d4", "g7g6", "c2c4", "f8g7", "b1c3", "d7d6", "e2e4", "b8c6", "c1e3", "e7e5", "d4d5", "c6e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2PP4/8/PP2PPPP/RNBQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/2PP4/2N5/PP2PPPP/R1BQKBNR", "rnbqk1nr/ppp1ppbp/3p2p1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "r1bqk1nr/ppp1ppbp/2np2p1/8/2PPP3/2N5/PP3PPP/R1BQKBNR", "r1bqk1nr/ppp1ppbp/2np2p1/8/2PPP3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp2pbp/2np2p1/4p3/2PPP3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp2pbp/2np2p1/3Pp3/2P1P3/2N1B3/PP3PPP/R2QKBNR", "r1bqk1nr/ppp1npbp/3p2p1/3Pp3/2P1P3/2N1B3/PP3PPP/R2QKBNR"], "strat": "Wie Königsindisch, nur flexibler.", "w": "Großes Zentrum aufbauen.", "b": "Mit …e5 oder …c5 hebeln."}, {"name": "Französisch-Übergang", "first": "e6", "pct": 5, "desc": "1…e6 hält Französisch und Nimzo offen.", "san": ["d4", "e6", "e4", "d5", "Nc3", "Nf6", "Bg5", "Be7", "e5", "Nfd7"], "uci": ["d2d4", "e7e6", "e2e4", "d7d5", "b1c3", "g8f6", "c1g5", "f8e7", "e4e5", "f6d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p2B1/3PP3/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3p2B1/3PP3/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/ppp1bppp/4pn2/3pP1B1/3P4/2N5/PPP2PPP/R2QKBNR", "rnbqk2r/pppnbppp/4p3/3pP1B1/3P4/2N5/PPP2PPP/R2QKBNR"], "strat": "Über 1.d4 e6 2.e4 d5 entsteht Französisch.", "w": "Mit e5 Raum gewinnen, Angriff am Königsflügel.", "b": "…c5 und …f6 als Hebel gegen die Kette."}, {"name": "Altbenoni", "first": "c5", "pct": 1, "desc": "Sofortiges c5 gegen d4.", "san": ["d4", "c5", "d5", "e5", "e4", "d6", "Nc3", "Be7", "Nf3", "Bg4"], "uci": ["d2d4", "c7c5", "d4d5", "e7e5", "e2e4", "d7d6", "b1c3", "f8e7", "g1f3", "c8g4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2pP4/8/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1p1ppp/8/2pPp3/8/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pp1p1ppp/8/2pPp3/4P3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp3ppp/3p4/2pPp3/4P3/8/PPP2PPP/RNBQKBNR", "rnbqkbnr/pp3ppp/3p4/2pPp3/4P3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp2bppp/3p4/2pPp3/4P3/2N5/PPP2PPP/R1BQKBNR", "rnbqk1nr/pp2bppp/3p4/2pPp3/4P3/2N2N2/PPP2PPP/R1BQKB1R", "rn1qk1nr/pp2bppp/3p4/2pPp3/4P1b1/2N2N2/PPP2PPP/R1BQKB1R"], "strat": "…c5 und …e5 sperren das Zentrum – geschlossenes Spiel.", "w": "Raumvorteil nutzen, f4 vorbereiten.", "b": "Hebel …f5, Springer nach d4/f4."}, {"name": "Englund-Gambit", "first": "e5", "pct": 0.3, "desc": "Riskantes Bauernopfer.", "san": ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Qd5", "f6", "exf6", "Nxf6"], "uci": ["d2d4", "e7e5", "d4e5", "b8c6", "g1f3", "d8e7", "d1d5", "f7f6", "e5f6", "g8f6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4P3/8/8/PPP1PPPP/RNBQKBNR", "r1bqkbnr/pppp1ppp/2n5/4P3/8/8/PPP1PPPP/RNBQKBNR", "r1bqkbnr/pppp1ppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R", "r1b1kbnr/ppppqppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R", "r1b1kbnr/ppppqppp/2n5/3QP3/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kbnr/ppppq1pp/2n2p2/3QP3/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kbnr/ppppq1pp/2n2P2/3Q4/8/5N2/PPP1PPPP/RNB1KB1R", "r1b1kb1r/ppppq1pp/2n2n2/3Q4/8/5N2/PPP1PPPP/RNB1KB1R"], "strat": "Riskantes Gambit mit vielen Fallen.", "w": "Falle: Nicht 4.Lf4?, denn …Db4+ gewinnt b2. Ruhig mit Dd5 entwickeln.", "b": "Schnelles Figurenspiel, auf Fallen hoffen."}]}, {"key": "Nf3", "label": "1.Sf3", "name": "Réti-Eröffnung", "pct": 9, "desc": "Flexibel: Weiß legt sich noch nicht fest, oft Zugumstellung.", "lines": [{"name": "Königsindischer Angriff (Sym.)", "first": "Nf6", "pct": 45, "desc": "Beide fianchettieren – ein ruhiges Spiegelsystem.", "san": ["Nf3", "Nf6", "g3", "g6", "Bg2", "Bg7", "O-O", "O-O", "d3", "d6", "e4", "e5"], "uci": ["g1f3", "g8f6", "g2g3", "g7g6", "f1g2", "f8g7", "e1g1", "e8g8", "d2d3", "d7d6", "e2e4", "e7e5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkb1r/pppppppp/5n2/8/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/pppppp1p/5np1/8/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/pppppp1p/5np1/8/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqk2r/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqk2r/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbq1rk1/ppppppbp/5np1/8/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbq1rk1/ppppppbp/5np1/8/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/3p1np1/8/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/3p1np1/8/4P3/3P1NP1/PPP2PBP/RNBQ1RK1", "rnbq1rk1/ppp2pbp/3p1np1/4p3/4P3/3P1NP1/PPP2PBP/RNBQ1RK1"], "strat": "Beide fianchettieren – ruhiges Manövrierspiel.", "w": "e4, Sbd2, später der Hebel f4.", "b": "Symmetrisch bleiben, …Sc6 und …Te8."}, {"name": "Réti-Hauptlinie", "first": "d5", "pct": 30, "desc": "c4 greift d5 von der Seite an.", "san": ["Nf3", "d5", "c4", "e6", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3"], "uci": ["g1f3", "d7d5", "c2c4", "e7e6", "g2g3", "g8f6", "f1g2", "f8e7", "e1g1", "e8g8", "b2b3", "c7c5", "c1b2", "b8c6", "e2e3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P2PNP1/PB1P1PBP/RN1Q1RK1"], "strat": "c4 greift d5 seitlich an, dazu das Damenfianchetto b3/Lb2.", "w": "Das Zentrum aus der Distanz unter Druck setzen.", "b": "Feste Kette d5/e6, dann …c5."}, {"name": "Königsindischer Angriff gg. d5", "first": "d5", "pct": 0, "desc": "Weiß baut Sbd2 und e4 auf.", "san": ["Nf3", "d5", "g3", "Nf6", "Bg2", "c6", "O-O", "Bg4", "d3", "Nbd7", "Nbd2", "e5", "e4"], "uci": ["g1f3", "d7d5", "g2g3", "g8f6", "f1g2", "c7c6", "e1g1", "c8g4", "d2d3", "b8d7", "b1d2", "e7e5", "e2e4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppp1pppp/8/3p4/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPPNPPBP/R1BQ1RK1", "r2qkb1r/pp1n1ppp/2p2n2/3pp3/6b1/3P1NP1/PPPNPPBP/R1BQ1RK1", "r2qkb1r/pp1n1ppp/2p2n2/3pp3/4P1b1/3P1NP1/PPPN1PBP/R1BQ1RK1"], "strat": "Weiß spielt Königsindisch mit vertauschten Farben und einem Tempo mehr.", "w": "e4, später e5 und Königsangriff.", "b": "Zentrum mit …e5, …Lg4 fesselt."}, {"name": "Symmetrisches Englisch", "first": "c5", "pct": 9, "desc": "Spiegelbildlicher Aufbau.", "san": ["Nf3", "c5", "c4", "Nc6", "Nc3", "g6", "g3", "Bg7", "Bg2", "Nf6", "O-O", "O-O", "d4", "cxd4", "Nxd4"], "uci": ["g1f3", "c7c5", "c2c4", "b8c6", "b1c3", "g7g6", "g2g3", "f8g7", "f1g2", "g8f6", "e1g1", "e8g8", "d2d4", "c5d4", "f3d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pp1ppppp/8/2p5/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pp1ppppp/8/2p5/2P5/5N2/PP1PPPPP/RNBQKB1R", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/5N2/PP1PPPPP/RNBQKB1R", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N2N2/PP1PPPPP/R1BQKB1R", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N2N2/PP1PPPPP/R1BQKB1R", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N2NP1/PP1PPP1P/R1BQKB1R", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPP1P/R1BQKB1R", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/8/2Pp4/2N2NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/8/2PN4/2N3P1/PP2PPBP/R1BQ1RK1"], "strat": "Spiegelbildlicher Aufbau, d4 öffnet das Spiel.", "w": "Mit d4 durchbrechen.", "b": "Symmetrie lange halten, später …d5."}, {"name": "Königsfianchetto", "first": "g6", "pct": 5, "desc": "Schwarz stellt den Läufer nach g7.", "san": ["Nf3", "g6", "e4", "Bg7", "d4", "d6", "Nc3", "Nf6", "Be2", "O-O", "O-O"], "uci": ["g1f3", "g7g6", "e2e4", "f8g7", "d2d4", "d7d6", "b1c3", "g8f6", "f1e2", "e8g8", "e1g1"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pppppp1p/6p1/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/pppppp1p/6p1/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqk1nr/ppppppbp/6p1/8/4P3/5N2/PPPP1PPP/RNBQKB1R", "rnbqk1nr/ppppppbp/6p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R", "rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP2PPP/R1BQKB1R", "rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQK2R", "rnbq1rk1/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQK2R", "rnbq1rk1/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQ1RK1"], "strat": "Beide Läufer auf den langen Diagonalen – geht oft in Pirc, Modern oder Englisch über.", "w": "Zentrum besetzen, Raum nutzen.", "b": "Gegenhebel …c5 oder …e5 vorbereiten."}, {"name": "Holländisch-Aufbau", "first": "f5", "pct": 2, "desc": "Leningrader Aufbau gegen Sf3.", "san": ["Nf3", "f5", "g3", "Nf6", "Bg2", "g6", "O-O", "Bg7", "c4", "O-O", "Nc3", "d6", "d4"], "uci": ["g1f3", "f7f5", "g2g3", "g8f6", "f1g2", "g7g6", "e1g1", "f8g7", "c2c4", "e8g8", "b1c3", "d7d6", "d2d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppppp1pp/8/5p2/8/5N2/PPPPPPPP/RNBQKB1R", "rnbqkbnr/ppppp1pp/8/5p2/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/8/5NP1/PPPPPP1P/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/ppppp2p/5np1/5p2/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/ppppp2p/5np1/5p2/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbqk2r/ppppp1bp/5np1/5p2/8/5NP1/PPPPPPBP/RNBQ1RK1", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Leningrader Holländisch gegen einen flexiblen weißen Aufbau.", "w": "d4–d5 und c4 für Raum.", "b": "…De8 und …e5 vorbereiten."}]}, {"key": "c4", "label": "1.c4", "name": "Englische Eröffnung", "pct": 5, "desc": "Weiß kontrolliert d5 vom Flügel – positionell.", "lines": [{"name": "Englisch-Königsindisch", "first": "Nf6", "pct": 40, "desc": "Botwinnik-Aufbau: e4, Sge2, kleine Rochade.", "san": ["c4", "Nf6", "Nc3", "g6", "g3", "Bg7", "Bg2", "O-O", "e4", "d6", "Nge2", "e5", "O-O", "c6", "d3"], "uci": ["c2c4", "g8f6", "b1c3", "g7g6", "g2g3", "f8g7", "f1g2", "e8g8", "e2e4", "d7d6", "g1e2", "e7e5", "e1g1", "c7c6", "d2d3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkb1r/pppppppp/5n2/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppppp1p/5np1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk2r/ppppppbp/5np1/8/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "rnbq1rk1/ppppppbp/5np1/8/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "rnbq1rk1/ppppppbp/5np1/8/2P1P3/2N3P1/PP1P1PBP/R1BQK1NR", "rnbq1rk1/ppp1ppbp/3p1np1/8/2P1P3/2N3P1/PP1P1PBP/R1BQK1NR", "rnbq1rk1/ppp1ppbp/3p1np1/8/2P1P3/2N3P1/PP1PNPBP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQK2R", "rnbq1rk1/ppp2pbp/3p1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQ1RK1", "rnbq1rk1/pp3pbp/2pp1np1/4p3/2P1P3/2N3P1/PP1PNPBP/R1BQ1RK1", "rnbq1rk1/pp3pbp/2pp1np1/4p3/2P1P3/2NP2P1/PP2NPBP/R1BQ1RK1"], "strat": "Botwinnik-Aufbau: Weiß kontrolliert d5 und spielt am Damenflügel.", "w": "b4–b5 als Damenflügelangriff.", "b": "…f5 und Königsangriff wie im Königsindisch."}, {"name": "Umgekehrtes Sizilianisch", "first": "e5", "pct": 20, "desc": "Sizilianisch mit vertauschten Farben.", "san": ["c4", "e5", "Nc3", "Nf6", "g3", "d5", "cxd5", "Nxd5", "Bg2", "Nb6", "Nf3", "Nc6", "O-O", "Be7", "d3", "O-O"], "uci": ["c2c4", "e7e5", "b1c3", "g8f6", "g2g3", "d7d5", "c4d5", "f6d5", "f1g2", "d5b6", "g1f3", "b8c6", "e1g1", "f8e7", "d2d3", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3pp3/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/5n2/3Pp3/8/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3np3/8/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqkb1r/ppp2ppp/8/3np3/8/2N3P1/PP1PPPBP/R1BQK1NR", "rnbqkb1r/ppp2ppp/1n6/4p3/8/2N3P1/PP1PPPBP/R1BQK1NR", "rnbqkb1r/ppp2ppp/1n6/4p3/8/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqkb1r/ppp2ppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqkb1r/ppp2ppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bqk2r/ppp1bppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bqk2r/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1"], "strat": "Weiß spielt Sizilianisch (Drache) mit einem Tempo mehr.", "w": "Druck auf d5 und b7, Damenflügelvorstoß b4–b5.", "b": "Großes Zentrum mit e5, Angriff mit …f5."}, {"name": "Symmetrie-Variante", "first": "c5", "pct": 13, "desc": "Alles spiegelbildlich.", "san": ["c4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "Nf3", "Nf6", "O-O", "O-O", "d3", "d6", "a3", "a6", "Rb1", "Rb8"], "uci": ["c2c4", "c7c5", "b1c3", "b8c6", "g2g3", "g7g6", "f1g2", "f8g7", "g1f3", "g8f6", "e1g1", "e8g8", "d2d3", "d7d6", "a2a3", "a7a6", "a1b1", "a8b8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/8/2p5/2P5/2N5/PP1PPPPP/R1BQKBNR", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N5/PP1PPPPP/R1BQKBNR", "r1bqkbnr/pp1ppppp/2n5/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "r1bqkbnr/pp1ppp1p/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQK2R", "r1bqk2r/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "r1bq1rk1/pp1pppbp/2n2np1/2p5/2P5/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp2ppbp/2np1np1/2p5/2P5/2NP1NP1/PP2PPBP/R1BQ1RK1", "r1bq1rk1/pp2ppbp/2np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/R1BQ1RK1", "r1bq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/R1BQ1RK1", "r1bq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/1RBQ1RK1", "1rbq1rk1/1p2ppbp/p1np1np1/2p5/2P5/P1NP1NP1/1P2PPBP/1RBQ1RK1"], "strat": "Spiegelbild – beide spielen am Damenflügel mit b4 bzw. …b5.", "w": "Tb1, a3, b4.", "b": "Das Gleiche mit …Tb8, …a6, …b5."}, {"name": "Agincourt", "first": "e6", "pct": 10, "desc": "Schwarz baut d5 mit e6 auf.", "san": ["c4", "e6", "Nf3", "d5", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "b3", "c5", "Bb2", "Nc6", "e3"], "uci": ["c2c4", "e7e6", "g1f3", "d7d5", "g2g3", "g8f6", "f1g2", "f8e7", "e1g1", "e8g8", "b2b3", "c7c5", "c1b2", "b8c6", "e2e3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/4p3/8/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/ppp2ppp/4p3/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/P2PPPBP/RNBQ1RK1", "rnbq1rk1/pp2bppp/4pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P3NP1/PB1PPPBP/RN1Q1RK1", "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2P5/1P2PNP1/PB1P1PBP/RN1Q1RK1"], "strat": "Geht oft ins Damengambit oder Réti über.", "w": "Druck auf d5.", "b": "Solide Kette d5/e6."}, {"name": "Königsfianchetto", "first": "g6", "pct": 6, "desc": "Beide Läufer auf den langen Diagonalen.", "san": ["c4", "g6", "Nc3", "Bg7", "g3", "c5", "Bg2", "Nc6", "e3", "e6", "Nge2", "Nge7", "O-O", "O-O"], "uci": ["c2c4", "g7g6", "b1c3", "f8g7", "g2g3", "c7c5", "f1g2", "b8c6", "e2e3", "e7e6", "g1e2", "g8e7", "e1g1", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pppppp1p/6p1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2P5/2N5/PP1PPPPP/R1BQKBNR", "rnbqk1nr/ppppppbp/6p1/8/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk1nr/pp1pppbp/6p1/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR", "rnbqk1nr/pp1pppbp/6p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N3P1/PP1PPPBP/R1BQK1NR", "r1bqk1nr/pp1pppbp/2n3p1/2p5/2P5/2N1P1P1/PP1P1PBP/R1BQK1NR", "r1bqk1nr/pp1p1pbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1P1PBP/R1BQK1NR", "r1bqk1nr/pp1p1pbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQK2R", "r1bqk2r/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQK2R", "r1bqk2r/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQ1RK1", "r1bq1rk1/pp1pnpbp/2n1p1p1/2p5/2P5/2N1P1P1/PP1PNPBP/R1BQ1RK1"], "strat": "Beide Läufer auf den langen Diagonalen – geht oft in Pirc, Modern oder Englisch über.", "w": "Zentrum besetzen, Raum nutzen.", "b": "Gegenhebel …c5 oder …e5 vorbereiten."}, {"name": "Caro/Slawisch-Aufbau", "first": "c6", "pct": 5, "desc": "Solider Aufbau mit c6 und d5.", "san": ["c4", "c6", "Nf3", "d5", "e3", "Nf6", "Nc3", "e6", "b3", "Nbd7", "Bb2", "Bd6"], "uci": ["c2c4", "c7c6", "g1f3", "d7d5", "e2e3", "g8f6", "b1c3", "e7e6", "b2b3", "b8d7", "c1b2", "f8d6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/pp1ppppp/2p5/8/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/pp2pppp/2p5/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkbnr/pp2pppp/2p5/3p4/2P5/4PN2/PP1P1PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2P5/4PN2/PP1P1PPP/RNBQKB1R", "rnbqkb1r/pp2pppp/2p2n2/3p4/2P5/2N1PN2/PP1P1PPP/R1BQKB1R", "rnbqkb1r/pp3ppp/2p1pn2/3p4/2P5/2N1PN2/PP1P1PPP/R1BQKB1R", "rnbqkb1r/pp3ppp/2p1pn2/3p4/2P5/1PN1PN2/P2P1PPP/R1BQKB1R", "r1bqkb1r/pp1n1ppp/2p1pn2/3p4/2P5/1PN1PN2/P2P1PPP/R1BQKB1R", "r1bqkb1r/pp1n1ppp/2p1pn2/3p4/2P5/1PN1PN2/PB1P1PPP/R2QKB1R", "r1bqk2r/pp1n1ppp/2pbpn2/3p4/2P5/1PN1PN2/PB1P1PPP/R2QKB1R"], "strat": "Solider Aufbau mit c6 und d5.", "w": "Damenfianchetto b3/Lb2.", "b": "…dxc4 und …e5 zur Befreiung."}, {"name": "Holländisch-Aufbau", "first": "f5", "pct": 2, "desc": "f5 gegen Englisch.", "san": ["c4", "f5", "Nf3", "Nf6", "g3", "g6", "Bg2", "Bg7", "O-O", "O-O", "Nc3", "d6", "d4"], "uci": ["c2c4", "f7f5", "g1f3", "g8f6", "g2g3", "g7g6", "f1g2", "f8g7", "e1g1", "e8g8", "b1c3", "d7d6", "d2d4"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/2P5/8/PP1PPPPP/RNBQKBNR", "rnbqkbnr/ppppp1pp/8/5p2/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/2P5/5N2/PP1PPPPP/RNBQKB1R", "rnbqkb1r/ppppp1pp/5n2/5p2/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppppp2p/5np1/5p2/2P5/5NP1/PP1PPP1P/RNBQKB1R", "rnbqkb1r/ppppp2p/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQK2R", "rnbqk2r/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/5NP1/PP1PPPBP/RNBQ1RK1", "rnbq1rk1/ppppp1bp/5np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2P5/2N2NP1/PP1PPPBP/R1BQ1RK1", "rnbq1rk1/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1"], "strat": "Leningrader Holländisch gegen einen flexiblen weißen Aufbau.", "w": "d4–d5 und c4 für Raum.", "b": "…De8 und …e5 vorbereiten."}]}, {"key": "g3", "label": "1.g3", "name": "Benkö / Königsfianchetto", "pct": 1, "desc": "Weiß fianchettiert sofort.", "lines": [{"name": "Hauptlinie mit d5", "first": "d5", "pct": 45, "desc": "Schwarz besetzt das Zentrum.", "san": ["g3", "d5", "Bg2", "Nf6", "Nf3", "c6", "O-O", "Bg4", "d3", "Nbd7"], "uci": ["g2g3", "d7d5", "f1g2", "g8f6", "g1f3", "c7c6", "e1g1", "c8g4", "d2d3", "b8d7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQK2R", "rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/5NP1/PPPPPPBP/RNBQ1RK1", "rn1qkb1r/pp2pppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1", "r2qkb1r/pp1npppp/2p2n2/3p4/6b1/3P1NP1/PPP1PPBP/RNBQ1RK1"], "strat": "Flexibler Aufbau, oft Königsindischer Angriff.", "w": "d3 und e4, Spiel aus der Distanz.", "b": "Zentrum besetzen und halten."}, {"name": "Mit e5", "first": "e5", "pct": 20, "desc": "Schwarz nimmt das Zentrum mit e5.", "san": ["g3", "e5", "Bg2", "d5", "d3", "Nf6", "Nf3", "Nc6", "O-O", "Be7"], "uci": ["g2g3", "e7e5", "f1g2", "d7d5", "d2d3", "g8f6", "g1f3", "b8c6", "e1g1", "f8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/6P1/PPPPPP1P/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkbnr/ppp2ppp/8/3pp3/8/6P1/PPPPPPBP/RNBQK1NR", "rnbqkbnr/ppp2ppp/8/3pp3/8/3P2P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppp2ppp/5n2/3pp3/8/3P2P1/PPP1PPBP/RNBQK1NR", "rnbqkb1r/ppp2ppp/5n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQK2R", "r1bqkb1r/ppp2ppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQ1RK1", "r1bqk2r/ppp1bppp/2n2n2/3pp3/8/3P1NP1/PPP1PPBP/RNBQ1RK1"], "strat": "Schwarz besetzt das große Zentrum, Weiß greift es aus der Distanz an.", "w": "Druck auf e5 aufbauen.", "b": "Zentrum halten, aktiv entwickeln."}]}, {"key": "b3", "label": "1.b3", "name": "Nimzowitsch-Larsen", "pct": 0.5, "desc": "Damenfianchetto, Lb2 drückt auf e5.", "lines": [{"name": "Hauptlinie mit e5", "first": "e5", "pct": 45, "desc": "Schwarz besetzt e5 direkt.", "san": ["b3", "e5", "Bb2", "Nc6", "e3", "d5", "Bb5", "Bd6", "f4", "Qh4+", "g3", "Qe7"], "uci": ["b2b3", "e7e5", "c1b2", "b8c6", "e2e3", "d7d5", "f1b5", "f8d6", "f2f4", "d8h4", "g2g3", "h4e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/8/1P6/PBPPPPPP/RN1QKBNR", "r1bqkbnr/pppp1ppp/2n5/4p3/8/1P6/PBPPPPPP/RN1QKBNR", "r1bqkbnr/pppp1ppp/2n5/4p3/8/1P2P3/PBPP1PPP/RN1QKBNR", "r1bqkbnr/ppp2ppp/2n5/3pp3/8/1P2P3/PBPP1PPP/RN1QKBNR", "r1bqkbnr/ppp2ppp/2n5/1B1pp3/8/1P2P3/PBPP1PPP/RN1QK1NR", "r1bqk1nr/ppp2ppp/2nb4/1B1pp3/8/1P2P3/PBPP1PPP/RN1QK1NR", "r1bqk1nr/ppp2ppp/2nb4/1B1pp3/5P2/1P2P3/PBPP2PP/RN1QK1NR", "r1b1k1nr/ppp2ppp/2nb4/1B1pp3/5P1q/1P2P3/PBPP2PP/RN1QK1NR", "r1b1k1nr/ppp2ppp/2nb4/1B1pp3/5P1q/1P2P1P1/PBPP3P/RN1QK1NR", "r1b1k1nr/ppp1qppp/2nb4/1B1pp3/5P2/1P2P1P1/PBPP3P/RN1QK1NR"], "strat": "Der Läufer b2 greift e5 an.", "w": "Lb5 erhöht den Druck auf c6/e5, f4 ist ein Plan.", "b": "Taktik …Dh4+ beachten, Zentrum stützen."}, {"name": "Mit d5", "first": "d5", "pct": 25, "desc": "Klassischer Zentrumsaufbau.", "san": ["b3", "d5", "Bb2", "Nf6", "e3", "e6", "Nf3", "Be7", "c4", "O-O"], "uci": ["b2b3", "d7d5", "c1b2", "g8f6", "e2e3", "e7e6", "g1f3", "f8e7", "c2c4", "e8g8"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/1P6/P1PPPPPP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/1P6/PBPPPPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/1P6/PBPPPPPP/RN1QKBNR", "rnbqkb1r/ppp1pppp/5n2/3p4/8/1P2P3/PBPP1PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/8/1P2P3/PBPP1PPP/RN1QKBNR", "rnbqkb1r/ppp2ppp/4pn2/3p4/8/1P2PN2/PBPP1PPP/RN1QKB1R", "rnbqk2r/ppp1bppp/4pn2/3p4/8/1P2PN2/PBPP1PPP/RN1QKB1R", "rnbqk2r/ppp1bppp/4pn2/3p4/2P5/1P2PN2/PB1P1PPP/RN1QKB1R", "rnbq1rk1/ppp1bppp/4pn2/3p4/2P5/1P2PN2/PB1P1PPP/RN1QKB1R"], "strat": "Schwarz nimmt das Zentrum ein.", "w": "Mit e4 bzw. Druck auf das Zentrum antworten.", "b": "Raum mit …d4 oder …e5."}]}, {"key": "f4", "label": "1.f4", "name": "Bird-Eröffnung", "pct": 0.3, "desc": "Weiß kontrolliert e5 – Holländisch mit Weiß.", "lines": [{"name": "Hauptlinie mit d5", "first": "d5", "pct": 50, "desc": "Schwarz besetzt d5.", "san": ["f4", "d5", "Nf3", "Nf6", "e3", "g6", "Be2", "Bg7", "O-O", "O-O", "d3", "c5"], "uci": ["f2f4", "d7d5", "g1f3", "g8f6", "e2e3", "g7g6", "f1e2", "f8g7", "e1g1", "e8g8", "d2d3", "c7c5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R", "rnbqkb1r/ppp1pppp/5n2/3p4/5P2/4PN2/PPPP2PP/RNBQKB1R", "rnbqkb1r/ppp1pp1p/5np1/3p4/5P2/4PN2/PPPP2PP/RNBQKB1R", "rnbqkb1r/ppp1pp1p/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQK2R", "rnbqk2r/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQK2R", "rnbqk2r/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/5np1/3p4/5P2/4PN2/PPPPB1PP/RNBQ1RK1", "rnbq1rk1/ppp1ppbp/5np1/3p4/5P2/3PPN2/PPP1B1PP/RNBQ1RK1", "rnbq1rk1/pp2ppbp/5np1/2pp4/5P2/3PPN2/PPP1B1PP/RNBQ1RK1"], "strat": "Holländisch mit vertauschten Farben, Kontrolle über e5.", "w": "Se5 und Königsangriff.", "b": "…g6/Lg7 auf der langen Diagonale."}, {"name": "From-Gambit", "first": "e5", "pct": 15, "desc": "Schwarz opfert e5 für Angriff.", "san": ["f4", "e5", "fxe5", "d6", "exd6", "Bxd6", "Nf3", "g5"], "uci": ["f2f4", "e7e5", "f4e5", "d7d6", "e5d6", "f8d6", "g1f3", "g7g5"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/5P2/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4P3/8/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp2ppp/3p4/4P3/8/8/PPPPP1PP/RNBQKBNR", "rnbqkbnr/ppp2ppp/3P4/8/8/8/PPPPP1PP/RNBQKBNR", "rnbqk1nr/ppp2ppp/3b4/8/8/8/PPPPP1PP/RNBQKBNR", "rnbqk1nr/ppp2ppp/3b4/8/8/5N2/PPPPP1PP/RNBQKB1R", "rnbqk1nr/ppp2p1p/3b4/6p1/8/5N2/PPPPP1PP/RNBQKB1R"], "strat": "Schwarz opfert einen Bauern für Angriff auf h2/g3.", "w": "Falle: 4.Sc3?? Dh4+ 5.g3 Dxg3+ 6.hxg3 Lxg3 matt. Deshalb 4.Sf3!", "b": "Angriff mit …g5–g4."}]}, {"key": "Nc3", "label": "1.Sc3", "name": "Dunst / Van Geet", "pct": 0.1, "desc": "Springer zuerst, Zentrum später.", "lines": [{"name": "Mit d5", "first": "d5", "pct": 40, "desc": "Schwarz nimmt das Zentrum.", "san": ["Nc3", "d5", "e4", "d4", "Nce2", "e5", "Ng3", "Be6"], "uci": ["b1c3", "d7d5", "e2e4", "d5d4", "c3e2", "e7e5", "e2g3", "c8e6"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/8/2N5/PPPPPPPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/8/2N5/PPPPPPPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/4P3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/8/3pP3/2N5/PPPP1PPP/R1BQKBNR", "rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPPNPPP/R1BQKBNR", "rnbqkbnr/ppp2ppp/8/4p3/3pP3/8/PPPPNPPP/R1BQKBNR", "rnbqkbnr/ppp2ppp/8/4p3/3pP3/6N1/PPPP1PPP/R1BQKBNR", "rn1qkbnr/ppp2ppp/4b3/4p3/3pP3/6N1/PPPP1PPP/R1BQKBNR"], "strat": "Der Springer kommt zuerst, e4 folgt.", "w": "e4 spielen, nach …d4 Springer umgruppieren.", "b": "Mit …d4 und …e5 Raum gewinnen."}]}, {"key": "b4", "label": "1.b4", "name": "Sokolski (Orang-Utan)", "pct": 0.1, "desc": "Flügelbauer und Damenfianchetto.", "lines": [{"name": "Mit e5", "first": "e5", "pct": 50, "desc": "Schwarz greift b4 über e5/Lb4 an.", "san": ["b4", "e5", "Bb2", "Bxb4", "Bxe5", "Nf6", "c4", "O-O", "Nf3"], "uci": ["b2b4", "e7e5", "c1b2", "f8b4", "b2e5", "g8f6", "c2c4", "e8g8", "g1f3"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/1P6/8/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/1P6/8/P1PPPPPP/RNBQKBNR", "rnbqkbnr/pppp1ppp/8/4p3/1P6/8/PBPPPPPP/RN1QKBNR", "rnbqk1nr/pppp1ppp/8/4p3/1b6/8/PBPPPPPP/RN1QKBNR", "rnbqk1nr/pppp1ppp/8/4B3/1b6/8/P1PPPPPP/RN1QKBNR", "rnbqk2r/pppp1ppp/5n2/4B3/1b6/8/P1PPPPPP/RN1QKBNR", "rnbqk2r/pppp1ppp/5n2/4B3/1bP5/8/P2PPPPP/RN1QKBNR", "rnbq1rk1/pppp1ppp/5n2/4B3/1bP5/8/P2PPPPP/RN1QKBNR", "rnbq1rk1/pppp1ppp/5n2/4B3/1bP5/5N2/P2PPPPP/RN1QKB1R"], "strat": "Weiß bietet den b-Bauern als Köder an, der Läufer b2 drückt auf e5.", "w": "Nach …Lxb4 mit Lxe5 Bauer zurückholen, c4 und Sf3.", "b": "…Lxb4 nimmt den Bauern, schnell rochieren."}]}, {"key": "g4", "label": "1.g4", "name": "Grob-Angriff", "pct": 0.05, "desc": "Provokant und riskant.", "lines": [{"name": "Mit d5", "first": "d5", "pct": 50, "desc": "Schwarz greift mit Lxg4 an.", "san": ["g4", "d5", "Bg2", "c6", "h3", "e5", "d3", "Bd6", "Nc3", "Ne7"], "uci": ["g2g4", "d7d5", "f1g2", "c7c6", "h2h3", "e7e5", "d2d3", "f8d6", "b1c3", "g8e7"], "fen": ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "rnbqkbnr/pppppppp/8/8/6P1/8/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/6P1/8/PPPPPP1P/RNBQKBNR", "rnbqkbnr/ppp1pppp/8/3p4/6P1/8/PPPPPPBP/RNBQK1NR", "rnbqkbnr/pp2pppp/2p5/3p4/6P1/8/PPPPPPBP/RNBQK1NR", "rnbqkbnr/pp2pppp/2p5/3p4/6P1/7P/PPPPPPB1/RNBQK1NR", "rnbqkbnr/pp3ppp/2p5/3pp3/6P1/7P/PPPPPPB1/RNBQK1NR", "rnbqkbnr/pp3ppp/2p5/3pp3/6P1/3P3P/PPP1PPB1/RNBQK1NR", "rnbqk1nr/pp3ppp/2pb4/3pp3/6P1/3P3P/PPP1PPB1/RNBQK1NR", "rnbqk1nr/pp3ppp/2pb4/3pp3/6P1/2NP3P/PPP1PPB1/R1BQK1NR", "rnbqk2r/pp2nppp/2pb4/3pp3/6P1/2NP3P/PPP1PPB1/R1BQK1NR"], "strat": "g4 schwächt den weißen Königsflügel, Lg2 drückt auf d5 und b7.", "w": "Nicht zu viele Bauernzüge, der eigene König bleibt luftig.", "b": "Zentrum ausbauen (…c6, …e5), die Schwächen am weißen Königsflügel nutzen."}]}];
const $=id=>document.getElementById(id);
const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'},VS='︎';
const fmt=p=>(p<1?String(p).replace('.',','):Math.round(p))+' %';
const ls={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){stErr(e)}}};
/* Persönliche Einstellungen der Nextcloud (früher das Zahnrad): beim Start übernehmen, Änderungen in der App zurückmelden */
const UIK={'ot-fx':'fx','ot-lang':'lang','ot-zen':'zen','ot-zsolve':'solve','ot-hjlock':'hjlock','ot-coach':'coach','ot-coach-on':'coachOn','ot-stgall':'stgall'};
try{const u=window.__NC&&window.__NC.ui;if(u&&typeof u=='object')for(const[lk,uk] of Object.entries(UIK))if(u[uk]!=null)localStorage.setItem(lk,String(u[uk]))}catch(e){stErr(e)}
if(window.__NC){const s0=ls.set;let tq={},tt=0;ls.set=(k,v)=>{s0(k,v);if(UIK[k]){tq[UIK[k]]=String(v);clearTimeout(tt);tt=setTimeout(()=>{const b=tq;tq={};fetch('api/ui',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).catch(()=>{})},800)}}}
/* ---------- Sprachen: alle Texte kommen aus der Tabelle l10n/texts.csv ---------- */
const L10N={"langs":["de","en","es","fr","pt","zh","ru","nl","it","pl","ja"],"t":{"lang.name":{"de":"Deutsch","en":"English","es":"Español","fr":"Français","pt":"Português","zh":"中文","ru":"Русский","nl":"Nederlands","it":"Italiano","pl":"Polski","ja":"日本語"},"piece.letters":{"de":"K D T L S","en":"K Q R B N","es":"R D T A C","fr":"R D T F C","pt":"R D T B C","zh":"K Q R B N","ru":"Кр Ф Л С К","nl":"K D T L P","it":"R D T A C","pl":"K H W G S","ja":"K Q R B N"},"tab.trainer":{"de":"Trainer","en":"Coach","es":"Entrenador","fr":"Entraîneur","pt":"Treinador","zh":"教练","ru":"Тренер","nl":"Trainer","it":"Allenatore","pl":"Trener","ja":"コーチ"},"tab.hero":{"de":"Reise","en":"Journey","es":"Viaje","fr":"Quête","pt":"Jornada","zh":"旅程","ru":"Путь","nl":"Reis","it":"Viaggio","pl":"Podróż","ja":"旅"},"tab.learn":{"de":"Lernen","en":"Learn","es":"Aprender","fr":"Apprendre","pt":"Aprender","zh":"学习","ru":"Учиться","nl":"Leren","it":"Impara","pl":"Nauka","ja":"学ぶ"},"tab.practice":{"de":"Üben","en":"Practice","es":"Practicar","fr":"S’entraîner","pt":"Praticar","zh":"练习","ru":"Практика","nl":"Oefenen","it":"Esercitati","pl":"Ćwiczenia","ja":"練習"},"tab.play":{"de":"Spielen","en":"Play","es":"Jugar","fr":"Jouer","pt":"Jogar","zh":"对弈","ru":"Играть","nl":"Spelen","it":"Gioca","pl":"Graj","ja":"対局"},"sub.openings":{"de":"Eröffnungen","en":"Openings","es":"Aperturas","fr":"Ouvertures","pt":"Aberturas","zh":"开局","ru":"Дебюты","nl":"Openingen","it":"Aperture","pl":"Debiuty","ja":"オープニング"},"sub.tactics":{"de":"Taktik","en":"Tactics","es":"Táctica","fr":"Tactique","pt":"Tática","zh":"战术","ru":"Тактика","nl":"Tactiek","it":"Tattica","pl":"Taktyka","ja":"タクティクス"},"sub.endgames":{"de":"Endspiele","en":"Endgames","es":"Finales","fr":"Finales","pt":"Finais","zh":"残局","ru":"Эндшпили","nl":"Eindspelen","it":"Finali","pl":"Końcówki","ja":"エンドゲーム"},"sub.mygames":{"de":"Deine Partien","en":"Your games","es":"Tus partidas","fr":"Tes parties","pt":"Suas partidas","zh":"你的对局","ru":"Твои партии","nl":"Jouw partijen","it":"Le tue partite","pl":"Twoje partie","ja":"あなたの対局"},"sub.opponents":{"de":"Gegner","en":"Opponents","es":"Rivales","fr":"Adversaires","pt":"Adversários","zh":"对手","ru":"Соперники","nl":"Tegenstanders","it":"Avversari","pl":"Przeciwnicy","ja":"対戦相手"},"menu.solve":{"de":"Lösen-Modus","en":"Solve mode","es":"Modo resolver","fr":"Mode résolution","pt":"Modo resolver","zh":"解题模式","ru":"Режим решения","nl":"Oplosmodus","it":"Modalità soluzione","pl":"Tryb rozwiązywania","ja":"解答モード"},"menu.solve.on":{"de":"Lösen-Modus einschalten","en":"Turn on solve mode","es":"Activar modo resolver","fr":"Activer le mode résolution","pt":"Ativar modo resolver","zh":"开启解题模式","ru":"Включить режим решения","nl":"Oplosmodus aanzetten","it":"Attiva modalità soluzione","pl":"Włącz tryb rozwiązywania","ja":"解答モードをオン"},"menu.solve.off":{"de":"Lösen-Modus ausschalten","en":"Turn off solve mode","es":"Desactivar modo resolver","fr":"Désactiver le mode résolution","pt":"Desativar modo resolver","zh":"关闭解题模式","ru":"Выключить режим решения","nl":"Oplosmodus uitzetten","it":"Disattiva modalità soluzione","pl":"Wyłącz tryb rozwiązywania","ja":"解答モードをオフ"},"menu.flip":{"de":"Brett drehen","en":"Flip board","es":"Girar tablero","fr":"Retourner l’échiquier","pt":"Girar tabuleiro","zh":"翻转棋盘","ru":"Перевернуть доску","nl":"Bord draaien","it":"Gira la scacchiera","pl":"Obróć szachownicę","ja":"盤を反転"},"menu.import":{"de":"Partien importieren","en":"Import games","es":"Importar partidas","fr":"Importer des parties","pt":"Importar partidas","zh":"导入对局","ru":"Импорт партий","nl":"Partijen importeren","it":"Importa partite","pl":"Importuj partie","ja":"棋譜をインポート"},"menu.export":{"de":"Partien exportieren","en":"Export games","es":"Exportar partidas","fr":"Exporter des parties","pt":"Exportar partidas","zh":"导出对局","ru":"Экспорт партий","nl":"Partijen exporteren","it":"Esporta partite","pl":"Eksportuj partie","ja":"棋譜をエクスポート"},"menu.log":{"de":"Protokoll & Transparenz","en":"Log & transparency","es":"Registro y transparencia","fr":"Journal et transparence","pt":"Registro e transparência","zh":"日志与透明度","ru":"Журнал и прозрачность","nl":"Logboek & transparantie","it":"Registro & trasparenza","pl":"Dziennik & przejrzystość","ja":"ログと透明性"},"menu.expopt":{"de":"Eröffnung exportieren & Optionen","en":"Export opening & options","es":"Exportar apertura y opciones","fr":"Exporter l’ouverture et options","pt":"Exportar abertura e opções","zh":"导出开局与选项","ru":"Экспорт дебюта и настройки","nl":"Opening & opties exporteren","it":"Esporta apertura & opzioni","pl":"Eksportuj debiut & opcje","ja":"オープニングと設定をエクスポート"},"menu.coach":{"de":"Dein Trainer: {c}","en":"Your coach: {c}","es":"Tu entrenador: {c}","fr":"Ton entraîneur : {c}","pt":"Seu treinador: {c}","zh":"你的教练：{c}","ru":"Твой тренер: {c}","nl":"Jouw trainer: {c}","it":"Il tuo allenatore: {c}","pl":"Twój trener: {c}","ja":"あなたのコーチ：{c}"},"menu.coach.off":{"de":"Dein Trainer: aus","en":"Your coach: off","es":"Tu entrenador: desactivado","fr":"Ton entraîneur : désactivé","pt":"Seu treinador: desligado","zh":"你的教练：关闭","ru":"Твой тренер: выключен","nl":"Jouw trainer: uit","it":"Il tuo allenatore: spento","pl":"Twój trener: wyłączony","ja":"あなたのコーチ：オフ"},"menu.lang":{"de":"Sprache","en":"Language","es":"Idioma","fr":"Langue","pt":"Idioma","zh":"语言","ru":"Язык","nl":"Taal","it":"Lingua","pl":"Język","ja":"言語"},"coach.gustav.rv":{"de":"Na, dann schauen wir mal, was ich so erkennen kann.","en":"Well, let’s see what I can make out.","es":"Bueno, veamos qué puedo distinguir.","fr":"Bon, voyons ce que j’arrive à distinguer.","pt":"Bem, vamos ver o que consigo enxergar.","zh":"好吧，让我看看能看出些什么。","ru":"Ну, посмотрим, что я смогу разглядеть.","nl":"Nou, eens kijken wat ik ervan maak.","it":"Be’, vediamo cosa riesco a capire.","pl":"No, zobaczmy, co da się wyczytać.","ja":"さて、何が分かるか見てみよう。"},"coach.erna.rv":{"de":"Na Kind, lass uns mal schauen, wo du stehst.","en":"Well, dear, let’s see where you stand.","es":"Bueno, cariño, veamos dónde estás.","fr":"Alors, mon petit, voyons où tu en es.","pt":"Então, querido, vamos ver onde você está.","zh":"好孩子，我们来看看你现在的水平。","ru":"Ну что, дорогой, посмотрим, где ты сейчас.","nl":"Zo, lieverd, eens kijken waar je staat.","it":"Allora, tesoro, vediamo a che punto sei.","pl":"No, kochanie, zobaczmy, gdzie jesteś.","ja":"さあ、あなたが今どのくらいか見てみましょうね。"},"coach.theo.rv":{"de":"Lass uns ehrlich draufschauen, wo du stehst.","en":"Let’s take an honest look at where you stand.","es":"Veamos con honestidad dónde estás.","fr":"Regardons honnêtement où tu en es.","pt":"Vamos olhar com honestidade onde você está.","zh":"我们实事求是地看看你的水平。","ru":"Давай честно посмотрим, где ты сейчас.","nl":"Laten we eerlijk kijken waar je staat.","it":"Guardiamo onestamente a che punto sei.","pl":"Spójrzmy uczciwie, gdzie jesteś.","ja":"今の実力を正直に見てみよう。"},"coach.fridolin.rv":{"de":"Eine nüchterne Bestandsaufnahme, bitte sehr.","en":"A sober assessment, if you please.","es":"Un balance sobrio, por favor.","fr":"Un bilan lucide, je vous prie.","pt":"Um balanço sóbrio, por favor.","zh":"请看一份冷静的评估。","ru":"Трезвая оценка, извольте.","nl":"Een nuchtere beoordeling, graag.","it":"Una valutazione sobria, prego.","pl":"Poproszę o trzeźwą ocenę.","ja":"冷静な評価をお願いしよう。"},"coach.irina.rv":{"de":"Analyse deiner Leistung.","en":"Analysis of your performance.","es":"Análisis de tu rendimiento.","fr":"Analyse de ta performance.","pt":"Análise do seu desempenho.","zh":"你的表现分析。","ru":"Анализ твоей игры.","nl":"Analyse van je prestaties.","it":"Analisi della tua prestazione.","pl":"Analiza twoich wyników.","ja":"あなたの成績の分析。"},"tv.net.open":{"de":"Eröffnung","en":"Opening","es":"Apertura","fr":"Ouverture","pt":"Abertura","zh":"开局","ru":"Дебют","nl":"Opening","it":"Apertura","pl":"Debiut","ja":"序盤"},"tv.net.mid":{"de":"Mittelspiel","en":"Middlegame","es":"Medio juego","fr":"Milieu de partie","pt":"Meio-jogo","zh":"中局","ru":"Миттельшпиль","nl":"Middenspel","it":"Mediogioco","pl":"Gra środkowa","ja":"中盤"},"tv.net.end":{"de":"Endspiel","en":"Endgame","es":"Final","fr":"Finale","pt":"Final","zh":"残局","ru":"Эндшпиль","nl":"Eindspel","it":"Finale","pl":"Końcówka","ja":"終盤"},"tv.net.tac":{"de":"Taktik","en":"Tactics","es":"Táctica","fr":"Tactique","pt":"Tática","zh":"战术","ru":"Тактика","nl":"Tactiek","it":"Tattica","pl":"Taktyka","ja":"タクティクス"},"tv.net.acc":{"de":"Genauigkeit","en":"Accuracy","es":"Precisión","fr":"Précision","pt":"Precisão","zh":"准确度","ru":"Точность","nl":"Nauwkeurigheid","it":"Precisione","pl":"Dokładność","ja":"正確さ"},"tv.net.res":{"de":"Ergebnisse","en":"Results","es":"Resultados","fr":"Résultats","pt":"Resultados","zh":"战绩","ru":"Результаты","nl":"Resultaten","it":"Risultati","pl":"Wyniki","ja":"成績"},"tv.open":{"de":"noch offen","en":"not yet","es":"aún sin datos","fr":"pas encore","pt":"ainda sem dados","zh":"暂无","ru":"пока нет","nl":"nog niet","it":"non ancora","pl":"jeszcze nie","ja":"まだ"},"tv.note":{"de":"Werte aus deinen letzten 30 ausgewerteten Partien. 50 % entspricht ungefähr einem Vereinsspieler um 1500 (Schätzung). Der Pfeil zeigt die Veränderung zu den 30 Partien davor. Grau oder „?“: noch zu wenig Daten.","en":"Values from your last 30 analysed games. 50 % is roughly a club player around 1500 (estimate). The arrow shows the change from the 30 games before. Grey or “?”: not enough data yet.","es":"Valores de tus últimas 30 partidas analizadas. 50 % equivale aproximadamente a un jugador de club de unos 1500 (estimación). La flecha muestra el cambio respecto a las 30 partidas anteriores. Gris o “?”: aún faltan datos.","fr":"Valeurs de tes 30 dernières parties analysées. 50 % correspond à peu près à un joueur de club vers 1500 (estimation). La flèche montre l’évolution par rapport aux 30 parties précédentes. Gris ou « ? » : pas encore assez de données.","pt":"Valores das suas últimas 30 partidas analisadas. 50 % corresponde aproximadamente a um jogador de clube por volta de 1500 (estimativa). A seta mostra a mudança em relação às 30 partidas anteriores. Cinza ou “?”: ainda faltam dados.","zh":"数值来自你最近30盘已分析的对局。50 %大约相当于1500分左右的俱乐部棋手（估计值）。箭头表示与之前30盘相比的变化。灰色或“?”：数据还不够。","ru":"Значения по твоим последним 30 проанализированным партиям. 50 % — примерно клубный игрок около 1500 (оценка). Стрелка показывает изменение по сравнению с 30 партиями до этого. Серый цвет или «?» — пока мало данных.","nl":"Waarden uit je laatste 30 geanalyseerde partijen. 50 % is ongeveer een clubspeler rond 1500 (schatting). De pijl toont de verandering ten opzichte van de 30 partijen daarvoor. Grijs of „?”: nog te weinig gegevens.","it":"Valori delle tue ultime 30 partite analizzate. 50 % corrisponde più o meno a un giocatore di circolo intorno a 1500 (stima). La freccia mostra la variazione rispetto alle 30 partite precedenti. Grigio o «?»: dati ancora insufficienti.","pl":"Wartości z twoich ostatnich 30 przeanalizowanych partii. 50 % to mniej więcej gracz klubowy z rankingiem ok. 1500 (szacunkowo). Strzałka pokazuje zmianę względem 30 wcześniejszych partii. Szary lub „?”: jeszcze za mało danych.","ja":"直近30局の解析済み対局からの値です。50 %はおよそレーティング1500前後のクラブプレーヤー（推定）。矢印はその前の30局からの変化を示します。灰色または「?」：データ不足。"},"tv.f.games":{"de":"Partien","en":"Games","es":"Partidas","fr":"Parties","pt":"Partidas","zh":"对局","ru":"Партии","nl":"Partijen","it":"Partite","pl":"Partie","ja":"対局数"},"tv.r.rapid":{"de":"Rapid","en":"Rapid","es":"Rápidas","fr":"Rapide","pt":"Rápidas","zh":"快棋","ru":"Рапид","nl":"Rapid","it":"Rapid","pl":"Rapid","ja":"ラピッド"},"tv.r.blitz":{"de":"Blitz","en":"Blitz","es":"Blitz","fr":"Blitz","pt":"Blitz","zh":"超快棋","ru":"Блиц","nl":"Blitz","it":"Blitz","pl":"Blitz","ja":"ブリッツ"},"tv.r.classical":{"de":"Klassisch","en":"Classical","es":"Clásicas","fr":"Classique","pt":"Clássicas","zh":"慢棋","ru":"Классика","nl":"Klassiek","it":"Classica","pl":"Klasyczne","ja":"クラシカル"},"tv.r.puzzle":{"de":"Aufgaben","en":"Puzzles","es":"Problemas","fr":"Problèmes","pt":"Problemas","zh":"谜题","ru":"Задачи","nl":"Puzzels","it":"Problemi","pl":"Zadania","ja":"パズル"},"tv.r.ccpuzzle":{"de":"Taktik (best)","en":"Tactics (best)","es":"Táctica (mejor)","fr":"Tactique (meilleur)","pt":"Tática (melhor)","zh":"战术（最佳）","ru":"Тактика (лучший)","nl":"Tactiek (beste)","it":"Tattica (migliore)","pl":"Taktyka (najlepszy)","ja":"タクティクス（最高）"},"tv.r.last3m":{"de":"letzte 3 Monate","en":"last 3 months","es":"últimos 3 meses","fr":"3 derniers mois","pt":"últimos 3 meses","zh":"最近3个月","ru":"последние 3 месяца","nl":"laatste 3 maanden","it":"ultimi 3 mesi","pl":"ostatnie 3 miesiące","ja":"直近3か月"},"tv.loading":{"de":"{c} schaut sich deine Daten an …","en":"{c} is looking at your data …","es":"{c} está revisando tus datos …","fr":"{c} regarde tes données …","pt":"{c} está analisando seus dados …","zh":"{c}正在查看你的数据……","ru":"{c} изучает твои данные …","nl":"{c} bekijkt je gegevens …","it":"{c} sta guardando i tuoi dati …","pl":"{c} przegląda twoje dane …","ja":"{c}があなたのデータを確認しています…"},"tv.few.games":{"de":"Du hast {n} Partien hier, aber kaum ausgewertete. Gleich sie unten mit Lichess ab oder lass sie auswerten – dann sag ich dir genau, wo du stehst.","en":"You have {n} games here, but hardly any are analysed. Sync them with Lichess below or have them analysed – then I can tell you exactly where you stand.","es":"Tienes {n} partidas aquí, pero casi ninguna analizada. Sincronízalas abajo con Lichess o haz que se analicen, y te diré exactamente dónde estás.","fr":"Tu as {n} parties ici, mais presque aucune n’est analysée. Synchronise-les ci-dessous avec Lichess ou fais-les analyser – je te dirai alors exactement où tu en es.","pt":"Você tem {n} partidas aqui, mas quase nenhuma analisada. Sincronize-as abaixo com o Lichess ou mande analisá-las – aí eu digo exatamente onde você está.","zh":"你这里有{n}盘对局，但几乎都还没分析。在下方与Lichess同步或让系统分析，我就能准确告诉你的水平。","ru":"У тебя здесь {n} партий, но почти ни одна не проанализирована. Синхронизируй их ниже с Lichess или запусти анализ — и я точно скажу, где ты сейчас.","nl":"Je hebt hier {n} partijen, maar bijna geen ervan is geanalyseerd. Synchroniseer ze hieronder met Lichess of laat ze analyseren – dan kan ik je precies zeggen waar je staat.","it":"Qui hai {n} partite, ma quasi nessuna è analizzata. Sincronizzale qui sotto con Lichess o falle analizzare – così potrò dirti esattamente a che punto sei.","pl":"Masz tu {n} partii, ale prawie żadna nie jest przeanalizowana. Zsynchronizuj je poniżej z Lichess albo zleć analizę – wtedy powiem ci dokładnie, gdzie jesteś.","ja":"ここには{n}局ありますが、ほとんど解析されていません。下でLichessと同期するか解析させてください。そうすれば今の実力を正確にお伝えできます。"},"tv.few.none":{"de":"Ich kenne dich noch kaum. Importiere deine Partien und löse ein paar Taktik-Aufgaben – dann kann ich dir genau sagen, wo du stehst.","en":"I hardly know you yet. Import your games and solve a few tactics puzzles – then I can tell you exactly where you stand.","es":"Aún apenas te conozco. Importa tus partidas y resuelve algunos problemas de táctica, y te diré exactamente dónde estás.","fr":"Je te connais encore à peine. Importe tes parties et résous quelques problèmes de tactique – je te dirai alors exactement où tu en es.","pt":"Ainda mal conheço você. Importe suas partidas e resolva alguns problemas de tática – aí posso dizer exatamente onde você está.","zh":"我还不太了解你。导入你的对局并做几道战术题，我就能准确告诉你的水平。","ru":"Я тебя пока почти не знаю. Импортируй свои партии и реши несколько тактических задач — и я точно скажу, где ты сейчас.","nl":"Ik ken je nog nauwelijks. Importeer je partijen en los een paar tactiekpuzzels op – dan kan ik je precies zeggen waar je staat.","it":"Ti conosco ancora poco. Importa le tue partite e risolvi qualche problema di tattica – così potrò dirti esattamente a che punto sei.","pl":"Jeszcze prawie cię nie znam. Zaimportuj swoje partie i rozwiąż kilka zadań taktycznych – wtedy powiem ci dokładnie, gdzie jesteś.","ja":"まだあなたのことをよく知りません。対局をインポートしてタクティクスのパズルをいくつか解いてください。そうすれば今の実力を正確にお伝えできます。"},"tv.btn.sync":{"de":"Mit Lichess abgleichen","en":"Sync with Lichess","es":"Sincronizar con Lichess","fr":"Synchroniser avec Lichess","pt":"Sincronizar com o Lichess","zh":"与Lichess同步","ru":"Синхронизировать с Lichess","nl":"Synchroniseren met Lichess","it":"Sincronizza con Lichess","pl":"Synchronizuj z Lichess","ja":"Lichessと同期"},"tv.btn.now":{"de":"Partien jetzt auswerten","en":"Analyse games now","es":"Analizar partidas ahora","fr":"Analyser les parties maintenant","pt":"Analisar partidas agora","zh":"立即分析对局","ru":"Проанализировать партии","nl":"Partijen nu analyseren","it":"Analizza le partite ora","pl":"Analizuj partie teraz","ja":"今すぐ対局を解析"},"tv.btn.nowN":{"de":"{n} Partien jetzt auswerten","en":"Analyse {n} games now","es":"Analizar {n} partidas ahora","fr":"Analyser {n} parties maintenant","pt":"Analisar {n} partidas agora","zh":"立即分析{n}盘对局","ru":"Проанализировать партии: {n}","nl":"{n} partijen nu analyseren","it":"Analizza {n} partite ora","pl":"Analizuj teraz {n} partii","ja":"{n}局を今すぐ解析"},"tv.btn.import":{"de":"Partien importieren","en":"Import games","es":"Importar partidas","fr":"Importer des parties","pt":"Importar partidas","zh":"导入对局","ru":"Импортировать партии","nl":"Partijen importeren","it":"Importa partite","pl":"Importuj partie","ja":"棋譜をインポート"},"tv.btn.tac":{"de":"Taktik lösen","en":"Solve tactics","es":"Resolver táctica","fr":"Résoudre des tactiques","pt":"Resolver tática","zh":"做战术题","ru":"Решать тактику","nl":"Tactiek oplossen","it":"Risolvi tattica","pl":"Rozwiązuj taktykę","ja":"タクティクスを解く"},"tv.best":{"de":"Am stärksten bist du bei {a} ({av}). Am meisten Luft nach oben hast du bei {b} ({bv}).","en":"Your strongest area is {a} ({av}). Your biggest room for improvement is {b} ({bv}).","es":"Tu punto más fuerte es {a} ({av}). Donde más puedes mejorar es {b} ({bv}).","fr":"Ton point fort est {a} ({av}). Ta plus grande marge de progression : {b} ({bv}).","pt":"Seu ponto mais forte é {a} ({av}). Onde você mais pode melhorar é {b} ({bv}).","zh":"你最强的是{a}（{av}）。提升空间最大的是{b}（{bv}）。","ru":"Сильнее всего ты в категории «{a}» ({av}). Больше всего можно улучшить: «{b}» ({bv}).","nl":"Je sterkste gebied is {a} ({av}). Het meeste te winnen valt bij {b} ({bv}).","it":"Il tuo punto più forte è {a} ({av}). Il margine di miglioramento più grande è in {b} ({bv}).","pl":"Twoja najmocniejsza strona to {a} ({av}). Najwięcej możesz zyskać w obszarze {b} ({bv}).","ja":"一番の強みは{a}（{av}）。一番伸びしろがあるのは{b}（{bv}）です。"},"tv.trend.up":{"de":"In deinen letzten Partien machst du deutlich weniger Fehler als vorher – weiter so!","en":"You make clearly fewer mistakes in your recent games than before – keep it up!","es":"En tus últimas partidas cometes claramente menos errores que antes. ¡Sigue así!","fr":"Dans tes dernières parties, tu fais nettement moins d’erreurs qu’avant – continue comme ça !","pt":"Nas suas últimas partidas você comete bem menos erros do que antes – continue assim!","zh":"你最近的对局失误明显比以前少了——继续保持！","ru":"В последних партиях ты ошибаешься заметно реже, чем раньше, — так держать!","nl":"In je recente partijen maak je duidelijk minder fouten dan eerder – ga zo door!","it":"Nelle partite recenti fai chiaramente meno errori di prima – continua così!","pl":"W ostatnich partiach robisz wyraźnie mniej błędów niż wcześniej – tak trzymaj!","ja":"最近の対局では以前よりミスがはっきり減っています。この調子で！"},"tv.trend.down":{"de":"Zuletzt haben sich wieder mehr Fehler eingeschlichen – lass uns daran arbeiten.","en":"More mistakes have crept in recently – let’s work on that.","es":"Últimamente se han colado más errores; trabajemos en ello.","fr":"Davantage d’erreurs se sont glissées récemment – travaillons là-dessus.","pt":"Recentemente apareceram mais erros – vamos trabalhar nisso.","zh":"最近失误又多了起来——我们来改进一下。","ru":"В последнее время ошибок снова стало больше — давай над этим поработаем.","nl":"Er zijn de laatste tijd meer fouten ingeslopen – laten we daaraan werken.","it":"Ultimamente si sono infilati più errori – lavoriamoci.","pl":"Ostatnio wkradło się więcej błędów – popracujmy nad tym.","ja":"最近ミスが増えてきました。一緒に取り組みましょう。"},"tv.tacweak":{"de":"Bei der Taktik hakt es vor allem bei {t} ({ok} von {n}).","en":"In tactics you struggle most with {t} ({ok} of {n}).","es":"En táctica te cuesta sobre todo {t} ({ok} de {n}).","fr":"En tactique, c’est surtout {t} qui coince ({ok} sur {n}).","pt":"Na tática, o que mais pega é {t} ({ok} de {n}).","zh":"战术方面你最薄弱的是{t}（{n}题中做对{ok}题）。","ru":"В тактике больше всего трудностей с темой «{t}» ({ok} из {n}).","nl":"In tactiek heb je de meeste moeite met {t} ({ok} van {n}).","it":"Nella tattica fai più fatica con {t} ({ok} su {n}).","pl":"W taktyce najtrudniej idzie ci {t} ({ok} z {n}).","ja":"タクティクスで一番苦手なのは{t}（{n}問中{ok}問）です。"},"tv.suggest":{"de":"Mein Vorschlag:","en":"My suggestion:","es":"Mi sugerencia:","fr":"Ma suggestion :","pt":"Minha sugestão:","zh":"我的建议：","ru":"Мой совет:","nl":"Mijn voorstel:","it":"Il mio consiglio:","pl":"Moja propozycja:","ja":"私のおすすめ："},"tv.rec.open":{"de":"Deine Eröffnungen üben","en":"Practise your openings","es":"Practicar tus aperturas","fr":"Travailler tes ouvertures","pt":"Praticar suas aberturas","zh":"练习你的开局","ru":"Отработать дебюты","nl":"Je openingen oefenen","it":"Esercita le tue aperture","pl":"Ćwicz swoje debiuty","ja":"オープニングを練習"},"tv.rec.games":{"de":"Fehler-Puzzle aus deinen Partien","en":"Puzzles from your own mistakes","es":"Problemas con tus propios errores","fr":"Problèmes tirés de tes erreurs","pt":"Problemas com seus próprios erros","zh":"用你自己的失误做题","ru":"Задачи из твоих ошибок","nl":"Puzzels uit je eigen fouten","it":"Problemi dai tuoi errori","pl":"Zadania z twoich błędów","ja":"自分のミスから作ったパズル"},"tv.rec.end":{"de":"Endspiele üben","en":"Practise endgames","es":"Practicar finales","fr":"Travailler les finales","pt":"Praticar finais","zh":"练习残局","ru":"Отработать эндшпили","nl":"Eindspelen oefenen","it":"Esercita i finali","pl":"Ćwicz końcówki","ja":"エンドゲームを練習"},"tv.rec.spiel":{"de":"Eine Partie gegen einen Bot","en":"A game against a bot","es":"Una partida contra un bot","fr":"Une partie contre un bot","pt":"Uma partida contra um bot","zh":"与机器人下一盘","ru":"Партия против бота","nl":"Een partij tegen een bot","it":"Una partita contro un bot","pl":"Partia z botem","ja":"ボットと一局"},"tv.rec.theme":{"de":"{t}-Aufgaben üben","en":"Practise {t} puzzles","es":"Practicar problemas de {t}","fr":"Travailler des problèmes : {t}","pt":"Praticar problemas de {t}","zh":"练习{t}题目","ru":"Решать задачи на тему «{t}»","nl":"{t}-puzzels oefenen","it":"Esercita problemi di {t}","pl":"Ćwicz zadania: {t}","ja":"{t}のパズルを練習"},"tv.rec.tac":{"de":"Taktik-Aufgaben lösen","en":"Solve tactics puzzles","es":"Resolver problemas de táctica","fr":"Résoudre des problèmes de tactique","pt":"Resolver problemas de tática","zh":"做战术题","ru":"Решать тактические задачи","nl":"Tactiekpuzzels oplossen","it":"Risolvi problemi di tattica","pl":"Rozwiązuj zadania taktyczne","ja":"タクティクスのパズルを解く"},"tv.base":{"de":"Grundlage:","en":"Based on:","es":"Base:","fr":"Base :","pt":"Base:","zh":"依据：","ru":"Основа:","nl":"Gebaseerd op:","it":"Basato su:","pl":"Na podstawie:","ja":"根拠："},"tv.count":{"de":"{a} von {b} Partien ausgewertet","en":"{a} of {b} games analysed","es":"{a} de {b} partidas analizadas","fr":"{a} parties analysées sur {b}","pt":"{a} de {b} partidas analisadas","zh":"已分析{b}盘中的{a}盘","ru":"Проанализировано партий: {a} из {b}","nl":"{a} van {b} partijen geanalyseerd","it":"{a} di {b} partite analizzate","pl":"przeanalizowano {a} z {b} partii","ja":"{b}局中{a}局を解析済み"},"tv.src.lichess":{"de":"{n} Lichess-Analyse","en":"{n} Lichess analysis","es":"{n} análisis de Lichess","fr":"{n} analyse Lichess","pt":"{n} análise do Lichess","zh":"{n}盘Lichess分析","ru":"{n} — анализ Lichess","nl":"{n} Lichess-analyse","it":"{n} analisi Lichess","pl":"{n} analiza Lichess","ja":"Lichess解析 {n}"},"tv.src.server":{"de":"{n} Server","en":"{n} server","es":"{n} servidor","fr":"{n} serveur","pt":"{n} servidor","zh":"{n}盘服务器","ru":"{n} — сервер","nl":"{n} server","it":"{n} server","pl":"{n} serwer","ja":"サーバー {n}"},"tv.src.browser":{"de":"{n} Browser","en":"{n} browser","es":"{n} navegador","fr":"{n} navigateur","pt":"{n} navegador","zh":"{n}盘浏览器","ru":"{n} — браузер","nl":"{n} browser","it":"{n} browser","pl":"{n} przeglądarka","ja":"ブラウザー {n}"},"tv.src.app":{"de":"{n} in der App","en":"{n} in the app","es":"{n} en la app","fr":"{n} dans l’app","pt":"{n} no app","zh":"{n}盘应用内","ru":"{n} — в приложении","nl":"{n} in de app","it":"{n} nell’app","pl":"{n} w aplikacji","ja":"アプリ内 {n}"},"tv.taccount":{"de":"{n} Taktik-Aufgaben in der App","en":"{n} tactics puzzles in the app","es":"{n} problemas de táctica en la app","fr":"{n} problèmes de tactique dans l’app","pt":"{n} problemas de tática no app","zh":"应用内{n}道战术题","ru":"Тактических задач в приложении: {n}","nl":"{n} tactiekpuzzels in de app","it":"{n} problemi di tattica nell’app","pl":"{n} zadań taktycznych w aplikacji","ja":"アプリ内のタクティクスパズル {n}問"},"tv.sync.cron":{"de":"Der Server wertet die restlichen {n} Partien selbstständig aus – etwa 25 alle 5 Minuten, auch wenn die Seite zu ist.","en":"The server analyses the remaining {n} games on its own – about 25 every 5 minutes, even when this page is closed.","es":"El servidor analiza por sí solo las {n} partidas restantes: unas 25 cada 5 minutos, aunque la página esté cerrada.","fr":"Le serveur analyse seul les {n} parties restantes – environ 25 toutes les 5 minutes, même page fermée.","pt":"O servidor analisa sozinho as {n} partidas restantes – cerca de 25 a cada 5 minutos, mesmo com a página fechada.","zh":"服务器会自动分析剩余的{n}盘对局——每5分钟约25盘，即使页面已关闭。","ru":"Сервер сам анализирует оставшиеся партии ({n}) — примерно 25 каждые 5 минут, даже если страница закрыта.","nl":"De server analyseert de resterende {n} partijen zelf – ongeveer 25 per 5 minuten, ook als deze pagina gesloten is.","it":"Il server analizza da solo le restanti {n} partite – circa 25 ogni 5 minuti, anche con questa pagina chiusa.","pl":"Serwer sam analizuje pozostałe partie ({n}) – ok. 25 co 5 minut, nawet gdy ta strona jest zamknięta.","ja":"残り{n}局はサーバーが自動で解析します。このページを閉じていても、5分ごとに約25局ずつ進みます。"},"tv.sync.ajax":{"de":"Die restlichen {n} Partien wertet der Server aus, solange die Nextcloud geöffnet ist. Für echte Hintergrund-Auswertung in der Nextcloud-Verwaltung unter „Grundeinstellungen → Hintergrundaufgaben“ <b>Cron</b> wählen.","en":"The server analyses the remaining {n} games while Nextcloud is open. For true background analysis choose <b>Cron</b> in the Nextcloud administration under “Basic settings → Background jobs”.","es":"El servidor analiza las {n} partidas restantes mientras Nextcloud esté abierto. Para un análisis real en segundo plano, elige <b>Cron</b> en la administración de Nextcloud, en “Ajustes básicos → Trabajos en segundo plano”.","fr":"Le serveur analyse les {n} parties restantes tant que Nextcloud est ouvert. Pour une vraie analyse en arrière-plan, choisis <b>Cron</b> dans l’administration Nextcloud, sous « Paramètres de base → Tâches de fond ».","pt":"O servidor analisa as {n} partidas restantes enquanto o Nextcloud estiver aberto. Para análise real em segundo plano, escolha <b>Cron</b> na administração do Nextcloud, em “Configurações básicas → Tarefas em segundo plano”.","zh":"只要Nextcloud处于打开状态，服务器就会分析剩余的{n}盘对局。要真正在后台分析，请在Nextcloud管理的“基本设置 → 后台任务”中选择<b>Cron</b>。","ru":"Оставшиеся партии ({n}) сервер анализирует, пока открыт Nextcloud. Для настоящего фонового анализа выбери <b>Cron</b> в администрировании Nextcloud: «Основные настройки → Фоновые задания».","nl":"De server analyseert de resterende {n} partijen zolang Nextcloud open is. Kies voor echte achtergrondanalyse <b>Cron</b> in het Nextcloud-beheer onder „Basisinstellingen → Achtergrondtaken”.","it":"Il server analizza le restanti {n} partite finché Nextcloud è aperto. Per una vera analisi in background scegli <b>Cron</b> nell’amministrazione di Nextcloud, in «Impostazioni di base → Attività in background».","pl":"Serwer analizuje pozostałe partie ({n}), dopóki Nextcloud jest otwarty. Aby analiza naprawdę działała w tle, wybierz <b>Cron</b> w administracji Nextcloud w „Ustawienia podstawowe → Zadania w tle”.","ja":"残り{n}局は、Nextcloudが開いている間にサーバーが解析します。本当のバックグラウンド解析には、Nextcloud管理の「基本設定 → バックグラウンドジョブ」で<b>Cron</b>を選んでください。"},"tv.sync.off":{"de":"Die Auswertung auf dem Server ist in der Verwaltung abgeschaltet – bis dahin rechnet dein Browser, nur solange die Seite offen und vorne ist.","en":"Server analysis is switched off in the administration – until then your browser does the work, but only while this page is open and in front.","es":"El análisis en el servidor está desactivado en la administración; mientras tanto calcula tu navegador, solo con la página abierta y en primer plano.","fr":"L’analyse sur le serveur est désactivée dans l’administration – en attendant, ton navigateur calcule, seulement si la page est ouverte et au premier plan.","pt":"A análise no servidor está desativada na administração – até lá seu navegador calcula, só com a página aberta e em primeiro plano.","zh":"服务器分析已在管理中关闭——在此之前由你的浏览器计算，但仅在页面打开且处于前台时。","ru":"Анализ на сервере отключён в администрировании — пока считает твой браузер, и только когда страница открыта и на переднем плане.","nl":"Serveranalyse is in het beheer uitgeschakeld – tot die tijd doet je browser het werk, maar alleen zolang deze pagina open is en vooraan staat.","it":"L’analisi sul server è disattivata nell’amministrazione – fino ad allora lavora il tuo browser, ma solo finché questa pagina è aperta e in primo piano.","pl":"Analiza na serwerze jest wyłączona w administracji – do tego czasu pracuje twoja przeglądarka, ale tylko gdy ta strona jest otwarta i na wierzchu.","ja":"サーバー解析は管理画面でオフになっています。それまではブラウザーが解析しますが、このページを開いて前面にしている間だけです。"},"tv.sync.nosf":{"de":"Auf dem Nextcloud-Server gibt es noch kein Stockfish (Verwaltung: <code>apt install stockfish</code> oder die Schachtrainer Engine) – bis dahin rechnet dein Browser, nur solange die Seite offen und vorne ist.","en":"There is no Stockfish on the Nextcloud server yet (admin: <code>apt install stockfish</code> or the Schachtrainer Engine) – until then your browser does the work, but only while this page is open and in front.","es":"Todavía no hay Stockfish en el servidor Nextcloud (administración: <code>apt install stockfish</code> o el Schachtrainer Engine); mientras tanto calcula tu navegador, solo con la página abierta y en primer plano.","fr":"Il n’y a pas encore de Stockfish sur le serveur Nextcloud (administration : <code>apt install stockfish</code> ou le Schachtrainer Engine) – en attendant, ton navigateur calcule, seulement si la page est ouverte et au premier plan.","pt":"Ainda não há Stockfish no servidor Nextcloud (administração: <code>apt install stockfish</code> ou o Schachtrainer Engine) – até lá seu navegador calcula, só com a página aberta e em primeiro plano.","zh":"Nextcloud服务器上还没有Stockfish（管理员：<code>apt install stockfish</code>或Schachtrainer Engine）——在此之前由你的浏览器计算，但仅在页面打开且处于前台时。","ru":"На сервере Nextcloud пока нет Stockfish (администратору: <code>apt install stockfish</code> или Schachtrainer Engine) — пока считает твой браузер, и только когда страница открыта и на переднем плане.","nl":"Er staat nog geen Stockfish op de Nextcloud-server (beheerder: <code>apt install stockfish</code> of de Schachtrainer Engine) – tot die tijd doet je browser het werk, maar alleen zolang deze pagina open is en vooraan staat.","it":"Sul server Nextcloud non c’è ancora Stockfish (admin: <code>apt install stockfish</code> o lo Schachtrainer Engine) – fino ad allora lavora il tuo browser, ma solo finché questa pagina è aperta e in primo piano.","pl":"Na serwerze Nextcloud nie ma jeszcze Stockfisha (administrator: <code>apt install stockfish</code> lub Schachtrainer Engine) – do tego czasu pracuje twoja przeglądarka, ale tylko gdy ta strona jest otwarta i na wierzchu.","ja":"NextcloudサーバーにはまだStockfishがありません（管理者：<code>apt install stockfish</code> またはSchachtrainer Engine）。それまではブラウザーが解析しますが、このページを開いて前面にしている間だけです。"},"tv.sync.nocolor":{"de":"{n} Partien ohne erkannte Farbe – dein Name passt dort nicht zum eingetragenen Lichess-/Chess.com-Namen; diese bleiben außen vor.","en":"{n} games without a recognised colour – your name there does not match your Lichess/Chess.com name; they are left out.","es":"{n} partidas sin color reconocido: tu nombre no coincide con el de Lichess/Chess.com indicado; quedan fuera.","fr":"{n} parties sans couleur reconnue – ton nom n’y correspond pas à ton nom Lichess/Chess.com ; elles sont ignorées.","pt":"{n} partidas sem cor reconhecida – seu nome nelas não corresponde ao nome do Lichess/Chess.com informado; ficam de fora.","zh":"{n}盘对局无法识别你的执子颜色——对局中的名字与你填写的Lichess/Chess.com用户名不符，这些对局不计入。","ru":"Партий без распознанного цвета: {n} — имя в них не совпадает с указанным именем на Lichess/Chess.com; они не учитываются.","nl":"{n} partijen zonder herkende kleur – je naam daar komt niet overeen met je Lichess/Chess.com-naam; ze worden weggelaten.","it":"{n} partite senza colore riconosciuto – il tuo nome lì non corrisponde al tuo nome Lichess/Chess.com; vengono escluse.","pl":"Partie bez rozpoznanego koloru: {n} – twoja nazwa w nich nie pasuje do nazwy z Lichess/Chess.com; zostają pominięte.","ja":"色を判別できない対局が{n}局あります。そこでの名前がLichess/Chess.comの名前と一致しないため、除外されます。"},"tv.run.srv":{"de":"Server wertet aus: {a} von {b}","en":"Server analysing: {a} of {b}","es":"El servidor analiza: {a} de {b}","fr":"Le serveur analyse : {a} sur {b}","pt":"Servidor analisando: {a} de {b}","zh":"服务器分析中：{a}/{b}","ru":"Сервер анализирует: {a} из {b}","nl":"Server analyseert: {a} van {b}","it":"Analisi sul server: {a} di {b}","pl":"Serwer analizuje: {a} z {b}","ja":"サーバー解析中：{b}局中{a}局"},"tv.run.web":{"de":"Browser wertet aus: {a} von {b} – lass die Seite offen und vorne.","en":"Browser analysing: {a} of {b} – keep this page open and in front.","es":"El navegador analiza: {a} de {b}; deja la página abierta y en primer plano.","fr":"Le navigateur analyse : {a} sur {b} – garde la page ouverte et au premier plan.","pt":"Navegador analisando: {a} de {b} – deixe a página aberta e em primeiro plano.","zh":"浏览器分析中：{a}/{b}——请保持页面打开并处于前台。","ru":"Браузер анализирует: {a} из {b} — держи страницу открытой и на переднем плане.","nl":"Browser analyseert: {a} van {b} – houd deze pagina open en vooraan.","it":"Analisi nel browser: {a} di {b} – tieni questa pagina aperta e in primo piano.","pl":"Przeglądarka analizuje: {a} z {b} – trzymaj tę stronę otwartą i na wierzchu.","ja":"ブラウザー解析中：{b}局中{a}局。このページを開いて前面にしておいてください。"},"tv.stop":{"de":"Stopp","en":"Stop","es":"Detener","fr":"Arrêter","pt":"Parar","zh":"停止","ru":"Стоп","nl":"Stoppen","it":"Ferma","pl":"Zatrzymaj","ja":"停止"},"tv.msg.srvint":{"de":"Server-Auswertung unterbrochen: {e}","en":"Server analysis interrupted: {e}","es":"Análisis del servidor interrumpido: {e}","fr":"Analyse du serveur interrompue : {e}","pt":"Análise do servidor interrompida: {e}","zh":"服务器分析已中断：{e}","ru":"Анализ на сервере прерван: {e}","nl":"Serveranalyse onderbroken: {e}","it":"Analisi sul server interrotta: {e}","pl":"Analiza na serwerze przerwana: {e}","ja":"サーバー解析が中断されました：{e}"},"tv.msg.srvstop":{"de":"Angehalten – der Server macht im Hintergrund trotzdem weiter.","en":"Paused – the server keeps going in the background anyway.","es":"En pausa; el servidor sigue igualmente en segundo plano.","fr":"En pause – le serveur continue quand même en arrière-plan.","pt":"Pausado – o servidor continua mesmo assim em segundo plano.","zh":"已暂停——服务器仍会在后台继续。","ru":"Приостановлено — сервер всё равно продолжит в фоне.","nl":"Gepauzeerd – de server gaat op de achtergrond toch door.","it":"In pausa – il server continua comunque in background.","pl":"Wstrzymano – serwer i tak pracuje dalej w tle.","ja":"一時停止しました。サーバーはバックグラウンドで続けます。"},"tv.msg.srvdone":{"de":"Alle Partien sind ausgewertet.","en":"All games are analysed.","es":"Todas las partidas están analizadas.","fr":"Toutes les parties sont analysées.","pt":"Todas as partidas foram analisadas.","zh":"所有对局都已分析。","ru":"Все партии проанализированы.","nl":"Alle partijen zijn geanalyseerd.","it":"Tutte le partite sono analizzate.","pl":"Wszystkie partie są przeanalizowane.","ja":"すべての対局を解析しました。"},"tv.msg.webstop":{"de":"Angehalten – du kannst später weitermachen.","en":"Paused – you can continue later.","es":"En pausa; puedes continuar más tarde.","fr":"En pause – tu pourras reprendre plus tard.","pt":"Pausado – você pode continuar depois.","zh":"已暂停——你可以稍后继续。","ru":"Приостановлено — можно продолжить позже.","nl":"Gepauzeerd – je kunt later verdergaan.","it":"In pausa – puoi continuare più tardi.","pl":"Wstrzymano – możesz kontynuować później.","ja":"一時停止しました。後で続けられます。"},"tv.msg.webdone":{"de":"Fertig ausgewertet.","en":"Analysis finished.","es":"Análisis terminado.","fr":"Analyse terminée.","pt":"Análise concluída.","zh":"分析完成。","ru":"Анализ завершён.","nl":"Analyse klaar.","it":"Analisi completata.","pl":"Analiza zakończona.","ja":"解析が完了しました。"},"tv.msg.fetch":{"de":"Hole deine Lichess-Analysen …","en":"Fetching your Lichess analyses …","es":"Obteniendo tus análisis de Lichess …","fr":"Récupération de tes analyses Lichess …","pt":"Buscando suas análises do Lichess …","zh":"正在获取你的Lichess分析……","ru":"Загружаю твои анализы с Lichess …","nl":"Je Lichess-analyses ophalen …","it":"Recupero delle tue analisi Lichess …","pl":"Pobieram twoje analizy z Lichess …","ja":"Lichessの解析を取得しています…"},"tv.msg.resync":{"de":"{a} analysierte Lichess-Partien gefunden, {b} davon neu übernommen.","en":"Found {a} analysed Lichess games, {b} of them newly added.","es":"Se encontraron {a} partidas analizadas en Lichess; {b} se añadieron ahora.","fr":"{a} parties analysées trouvées sur Lichess, dont {b} nouvellement reprises.","pt":"Encontradas {a} partidas analisadas no Lichess, {b} delas adicionadas agora.","zh":"找到{a}盘已分析的Lichess对局，其中{b}盘为新导入。","ru":"Найдено проанализированных партий на Lichess: {a}, из них новых: {b}.","nl":"{a} geanalyseerde Lichess-partijen gevonden, waarvan {b} nieuw toegevoegd.","it":"Trovate {a} partite Lichess analizzate, di cui {b} aggiunte ora.","pl":"Znaleziono przeanalizowane partie Lichess: {a}, z czego nowo dodano: {b}.","ja":"解析済みのLichess対局が{a}局見つかり、そのうち{b}局を新たに追加しました。"},"tv.msg.resyncnew":{"de":"{n} Partien neu importiert.","en":"{n} games newly imported.","es":"{n} partidas importadas nuevas.","fr":"{n} parties nouvellement importées.","pt":"{n} partidas importadas agora.","zh":"新导入{n}盘对局。","ru":"Новых партий импортировано: {n}.","nl":"{n} partijen nieuw geïmporteerd.","it":"{n} partite importate ora.","pl":"Nowo zaimportowane partie: {n}.","ja":"{n}局を新たにインポートしました。"},"tv.msg.resyncerr":{"de":"Abgleich nicht möglich: {e}","en":"Sync not possible: {e}","es":"No se pudo sincronizar: {e}","fr":"Synchronisation impossible : {e}","pt":"Não foi possível sincronizar: {e}","zh":"无法同步：{e}","ru":"Синхронизация невозможна: {e}","nl":"Synchronisatie niet mogelijk: {e}","it":"Sincronizzazione impossibile: {e}","pl":"Synchronizacja niemożliwa: {e}","ja":"同期できません：{e}"},"tv.l.rep":{"de":"Dein Repertoire","en":"Your repertoire","es":"Tu repertorio","fr":"Ton répertoire","pt":"Seu repertório","zh":"你的开局库","ru":"Твой репертуар","nl":"Jouw repertoire","it":"Il tuo repertorio","pl":"Twój repertuar","ja":"あなたのレパートリー"},"tv.l.white":{"de":"du Weiß","en":"you White","es":"tú blancas","fr":"toi Blancs","pt":"você brancas","zh":"你执白","ru":"ты белыми","nl":"jij wit","it":"tu col Bianco","pl":"ty białymi","ja":"あなたが白"},"tv.l.black":{"de":"du Schwarz","en":"you Black","es":"tú negras","fr":"toi Noirs","pt":"você pretas","zh":"你执黑","ru":"ты чёрными","nl":"jij zwart","it":"tu col Nero","pl":"ty czarnymi","ja":"あなたが黒"},"tv.l.practised":{"de":"{n}× geübt","en":"practised {n}×","es":"practicada {n}×","fr":"travaillée {n}×","pt":"praticada {n}×","zh":"练习{n}次","ru":"отработано {n}×","nl":"{n}× geoefend","it":"esercitata {n}×","pl":"ćwiczone {n}×","ja":"{n}回練習"},"tv.l.clean":{"de":"fehlerfrei","en":"without mistakes","es":"sin errores","fr":"sans faute","pt":"sem erros","zh":"零失误","ru":"без ошибок","nl":"zonder fouten","it":"senza errori","pl":"bez błędów","ja":"ミスなし"},"tv.l.notyet":{"de":"noch nicht geübt","en":"not practised yet","es":"aún sin practicar","fr":"pas encore travaillée","pt":"ainda não praticada","zh":"尚未练习","ru":"ещё не отработано","nl":"nog niet geoefend","it":"non ancora esercitata","pl":"jeszcze nie ćwiczone","ja":"未練習"},"tv.l.ingames":{"de":"In deinen Partien","en":"In your games","es":"En tus partidas","fr":"Dans tes parties","pt":"Nas suas partidas","zh":"你的对局中","ru":"В твоих партиях","nl":"In je partijen","it":"Nelle tue partite","pl":"W twoich partiach","ja":"あなたの対局では"},"tv.l.gamestat":{"de":"{n} Partien · {p} % Punkte","en":"{n} games · {p} % points","es":"{n} partidas · {p} % de puntos","fr":"{n} parties · {p} % des points","pt":"{n} partidas · {p} % dos pontos","zh":"{n}盘 · 得分率{p}%","ru":"партий: {n} · {p} % очков","nl":"{n} partijen · {p} % punten","it":"{n} partite · {p} % dei punti","pl":"partie: {n} · {p} % punktów","ja":"{n}局 · 得点率{p} %"},"tv.l.err10":{"de":"{e} Fehler je 10 Züge","en":"{e} mistakes per 10 moves","es":"{e} errores cada 10 jugadas","fr":"{e} erreurs pour 10 coups","pt":"{e} erros a cada 10 lances","zh":"每10步{e}个失误","ru":"{e} ошибки на 10 ходов","nl":"{e} fouten per 10 zetten","it":"{e} errori ogni 10 mosse","pl":"{e} błędów na 10 ruchów","ja":"10手あたり{e}回のミス"},"tv.l.noop":{"de":"Noch keine importierten Partien mit Eröffnungsnamen.","en":"No imported games with opening names yet.","es":"Aún no hay partidas importadas con nombre de apertura.","fr":"Pas encore de parties importées avec un nom d’ouverture.","pt":"Ainda não há partidas importadas com nome de abertura.","zh":"还没有带开局名称的导入对局。","ru":"Пока нет импортированных партий с названием дебюта.","nl":"Nog geen geïmporteerde partijen met openingsnamen.","it":"Nessuna partita importata con nomi di apertura.","pl":"Brak zaimportowanych partii z nazwami debiutów.","ja":"オープニング名付きのインポート済み対局はまだありません。"},"tv.l.tachead":{"de":"Taktik-Wertung {r} · {n} Aufgaben","en":"Tactics rating {r} · {n} puzzles","es":"Puntuación táctica {r} · {n} problemas","fr":"Classement tactique {r} · {n} problèmes","pt":"Rating de tática {r} · {n} problemas","zh":"战术等级分{r} · {n}题","ru":"Тактический рейтинг {r} · задач: {n}","nl":"Tactiekrating {r} · {n} puzzels","it":"Punteggio tattica {r} · {n} problemi","pl":"Ranking taktyczny {r} · zadania: {n}","ja":"タクティクスレーティング {r} · {n}問"},"tv.l.solved":{"de":"{ok} von {n} ohne Hilfe gelöst","en":"{ok} of {n} solved without help","es":"{ok} de {n} resueltos sin ayuda","fr":"{ok} sur {n} résolus sans aide","pt":"{ok} de {n} resolvidos sem ajuda","zh":"{n}题中独立解出{ok}题","ru":"{ok} из {n} решено без подсказки","nl":"{ok} van {n} zonder hulp opgelost","it":"{ok} di {n} risolti senza aiuto","pl":"{ok} z {n} rozwiązanych bez pomocy","ja":"{n}問中{ok}問をヒントなしで解答"},"tv.l.notac":{"de":"Noch keine Taktik-Aufgaben gelöst – unter Lernen → Taktik geht es los.","en":"No tactics puzzles solved yet – start under Learn → Tactics.","es":"Aún no has resuelto problemas de táctica; empieza en Aprender → Táctica.","fr":"Aucun problème de tactique résolu pour l’instant – commence dans Apprendre → Tactique.","pt":"Nenhum problema de tática resolvido ainda – comece em Aprender → Tática.","zh":"还没有做过战术题——从“学习 → 战术”开始吧。","ru":"Тактических задач ещё не решено — начни в разделе «Учиться → Тактика».","nl":"Nog geen tactiekpuzzels opgelost – begin bij Leren → Tactiek.","it":"Nessun problema di tattica risolto – inizia da Impara → Tattica.","pl":"Nie rozwiązano jeszcze żadnego zadania – zacznij w Nauka → Taktyka.","ja":"タクティクスのパズルはまだ解いていません。「学ぶ → タクティクス」から始めましょう。"},"tv.l.endhead":{"de":"Grundendspiele","en":"Basic endgames","es":"Finales básicos","fr":"Finales de base","pt":"Finais básicos","zh":"基本残局","ru":"Базовые эндшпили","nl":"Basiseindspelen","it":"Finali di base","pl":"Podstawowe końcówki","ja":"基本のエンドゲーム"},"tv.l.done":{"de":"geschafft","en":"done","es":"superado","fr":"réussi","pt":"concluído","zh":"已完成","ru":"пройдено","nl":"klaar","it":"fatto","pl":"zrobione","ja":"完了"},"tv.l.donehelp":{"de":"geschafft – mit Hilfe","en":"done – with help","es":"superado, con ayuda","fr":"réussi – avec aide","pt":"concluído – com ajuda","zh":"已完成（借助提示）","ru":"пройдено — с подсказкой","nl":"klaar – met hulp","it":"fatto – con aiuto","pl":"zrobione – z pomocą","ja":"完了（ヒントあり）"},"tv.l.notdone":{"de":"noch nicht geschafft","en":"not done yet","es":"aún no superado","fr":"pas encore réussi","pt":"ainda não concluído","zh":"尚未完成","ru":"ещё не пройдено","nl":"nog niet gedaan","it":"non ancora fatto","pl":"jeszcze nie zrobione","ja":"未完了"},"tv.l.anhead":{"de":"{n} analysierte Partien","en":"{n} analysed games","es":"{n} partidas analizadas","fr":"{n} parties analysées","pt":"{n} partidas analisadas","zh":"已分析{n}盘","ru":"Проанализировано партий: {n}","nl":"{n} geanalyseerde partijen","it":"{n} partite analizzate","pl":"Przeanalizowane partie: {n}","ja":"解析済み対局 {n}局"},"tv.l.ph.o":{"de":"Eröffnung (Zug 1–10)","en":"Opening (moves 1–10)","es":"Apertura (jugadas 1–10)","fr":"Ouverture (coups 1–10)","pt":"Abertura (lances 1–10)","zh":"开局（第1–10步）","ru":"Дебют (ходы 1–10)","nl":"Opening (zet 1–10)","it":"Apertura (mosse 1–10)","pl":"Debiut (ruchy 1–10)","ja":"序盤（1〜10手）"},"tv.l.blun10":{"de":"{b} Patzer je 10 Züge · {m} Züge","en":"{b} blunders per 10 moves · {m} moves","es":"{b} errores graves cada 10 jugadas · {m} jugadas","fr":"{b} gaffes pour 10 coups · {m} coups","pt":"{b} capivaradas a cada 10 lances · {m} lances","zh":"每10步{b}个大错 · 共{m}步","ru":"{b} грубых ошибки на 10 ходов · ходов: {m}","nl":"{b} blunders per 10 zetten · {m} zetten","it":"{b} svarioni ogni 10 mosse · {m} mosse","pl":"{b} podstawek na 10 ruchów · ruchy: {m}","ja":"10手あたり大悪手{b}回 · {m}手"},"tv.l.pergame":{"de":"Pro Partie","en":"Per game","es":"Por partida","fr":"Par partie","pt":"Por partida","zh":"每盘","ru":"За партию","nl":"Per partij","it":"Per partita","pl":"Na partię","ja":"1局あたり"},"tv.l.pergamemeta":{"de":"{b} Patzer · {m} Fehler · {i} Ungenauigkeiten · {x} verpasste Matts","en":"{b} blunders · {m} mistakes · {i} inaccuracies · {x} missed mates","es":"{b} errores graves · {m} errores · {i} imprecisiones · {x} mates perdidos","fr":"{b} gaffes · {m} erreurs · {i} imprécisions · {x} mats manqués","pt":"{b} capivaradas · {m} erros · {i} imprecisões · {x} mates perdidos","zh":"{b}大错 · {m}失误 · {i}不精确 · {x}错失将杀","ru":"{b} грубых · {m} ошибок · {i} неточностей · {x} упущенных матов","nl":"{b} blunders · {m} fouten · {i} onnauwkeurigheden · {x} gemiste matten","it":"{b} svarioni · {m} errori · {i} imprecisioni · {x} matti mancati","pl":"{b} podstawek · {m} błędów · {i} niedokładności · {x} przegapionych matów","ja":"大悪手{b} · 悪手{m} · 疑問手{i} · 見逃したメイト{x}"},"tv.l.resmeta":{"de":"letzte {n} Partien: {p} % Punkte","en":"last {n} games: {p} % points","es":"últimas {n} partidas: {p} % de puntos","fr":"{n} dernières parties : {p} % des points","pt":"últimas {n} partidas: {p} % dos pontos","zh":"最近{n}盘：得分率{p}%","ru":"последние партии ({n}): {p} % очков","nl":"laatste {n} partijen: {p} % punten","it":"ultime {n} partite: {p} % dei punti","pl":"ostatnie partie ({n}): {p} % punktów","ja":"直近{n}局：得点率{p} %"},"tv.l.nogames":{"de":"Noch keine analysierten Partien. Unter Üben → Deine Partien kannst du Partien von Lichess oder Chess.com importieren und analysieren.","en":"No analysed games yet. Under Practice → Your games you can import and analyse games from Lichess or Chess.com.","es":"Aún no hay partidas analizadas. En Practicar → Tus partidas puedes importar y analizar partidas de Lichess o Chess.com.","fr":"Pas encore de parties analysées. Dans S’entraîner → Tes parties, tu peux importer et analyser des parties de Lichess ou Chess.com.","pt":"Ainda não há partidas analisadas. Em Praticar → Suas partidas você pode importar e analisar partidas do Lichess ou do Chess.com.","zh":"还没有已分析的对局。在“练习 → 你的对局”中可以导入并分析Lichess或Chess.com的对局。","ru":"Пока нет проанализированных партий. В разделе «Практика → Твои партии» можно импортировать и проанализировать партии с Lichess или Chess.com.","nl":"Nog geen geanalyseerde partijen. Onder Oefenen → Jouw partijen kun je partijen van Lichess of Chess.com importeren en analyseren.","it":"Nessuna partita analizzata. In Esercitati → Le tue partite puoi importare e analizzare partite da Lichess o Chess.com.","pl":"Brak przeanalizowanych partii. W Ćwiczenia → Twoje partie możesz importować i analizować partie z Lichess lub Chess.com.","ja":"解析済みの対局はまだありません。「練習 → あなたの対局」でLichessやChess.comの対局をインポートして解析できます。"},"tv.l.nophase":{"de":"Für die Aufteilung nach Spielphasen fehlen noch Auswertungen – tippe oben auf „Partien jetzt auswerten“.","en":"Phase breakdown needs more analysis – tap “Analyse games now” above.","es":"Para el desglose por fases faltan análisis; pulsa arriba “Analizar partidas ahora”.","fr":"Pour la répartition par phases, il manque des analyses – appuie en haut sur « Analyser les parties maintenant ».","pt":"Para a divisão por fases ainda faltam análises – toque acima em “Analisar partidas agora”.","zh":"按阶段统计还需要更多分析——请点击上方“立即分析对局”。","ru":"Для разбивки по стадиям не хватает анализа — нажми выше «Проанализировать партии».","nl":"De verdeling per fase heeft meer analyse nodig – tik hierboven op „Partijen nu analyseren”.","it":"La suddivisione per fasi richiede più analisi – tocca «Analizza le partite ora» qui sopra.","pl":"Podział na fazy wymaga więcej analiz – dotknij powyżej „Analizuj partie teraz”.","ja":"局面ごとの内訳にはもっと解析が必要です。上の「今すぐ対局を解析」をタップしてください。"},"theme.fork":{"de":"Gabel","en":"Fork","es":"Ataque doble","fr":"Fourchette","pt":"Garfo","zh":"捉双","ru":"Вилка","nl":"Vork","it":"Forchetta","pl":"Widełki","ja":"フォーク"},"theme.pin":{"de":"Fesselung","en":"Pin","es":"Clavada","fr":"Clouage","pt":"Cravada","zh":"牵制","ru":"Связка","nl":"Penning","it":"Inchiodatura","pl":"Związanie","ja":"ピン"},"theme.skewer":{"de":"Spieß","en":"Skewer","es":"Enfilada","fr":"Enfilade","pt":"Espeto","zh":"串击","ru":"Сквозной удар","nl":"Spies","it":"Infilata","pl":"Przeszycie","ja":"スキュアー"},"theme.discoveredAttack":{"de":"Abzugsangriff","en":"Discovered attack","es":"Ataque a la descubierta","fr":"Attaque à la découverte","pt":"Ataque descoberto","zh":"闪击","ru":"Вскрытое нападение","nl":"Aftrekaanval","it":"Attacco di scoperta","pl":"Odsłonięty atak","ja":"ディスカバードアタック"},"theme.mateIn1":{"de":"Matt in 1","en":"Mate in 1","es":"Mate en 1","fr":"Mat en 1","pt":"Mate em 1","zh":"一步杀","ru":"Мат в 1 ход","nl":"Mat in 1","it":"Matto in 1","pl":"Mat w 1","ja":"1手メイト"},"theme.mateIn2":{"de":"Matt in 2","en":"Mate in 2","es":"Mate en 2","fr":"Mat en 2","pt":"Mate em 2","zh":"两步杀","ru":"Мат в 2 хода","nl":"Mat in 2","it":"Matto in 2","pl":"Mat w 2","ja":"2手メイト"},"theme.mateIn3":{"de":"Matt in 3","en":"Mate in 3","es":"Mate en 3","fr":"Mat en 3","pt":"Mate em 3","zh":"三步杀","ru":"Мат в 3 хода","nl":"Mat in 3","it":"Matto in 3","pl":"Mat w 3","ja":"3手メイト"},"theme.backRankMate":{"de":"Grundreihenmatt","en":"Back-rank mate","es":"Mate en la última fila","fr":"Mat du couloir","pt":"Mate na última fileira","zh":"底线杀","ru":"Мат на последней горизонтали","nl":"Achterlijnmat","it":"Matto del corridoio","pl":"Mat na ostatniej linii","ja":"バックランクメイト"},"theme.sacrifice":{"de":"Opfer","en":"Sacrifice","es":"Sacrificio","fr":"Sacrifice","pt":"Sacrifício","zh":"弃子","ru":"Жертва","nl":"Offer","it":"Sacrificio","pl":"Poświęcenie","ja":"サクリファイス"},"theme.hangingPiece":{"de":"Hängende Figur","en":"Hanging piece","es":"Pieza colgada","fr":"Pièce en prise","pt":"Peça pendurada","zh":"悬子","ru":"Незащищённая фигура","nl":"Hangend stuk","it":"Pezzo in presa","pl":"Wisząca figura","ja":"タダ取りの駒"},"theme.trappedPiece":{"de":"Gefangene Figur","en":"Trapped piece","es":"Pieza atrapada","fr":"Pièce piégée","pt":"Peça presa","zh":"被困子","ru":"Пойманная фигура","nl":"Ingesloten stuk","it":"Pezzo intrappolato","pl":"Złapana figura","ja":"閉じ込められた駒"},"theme.deflection":{"de":"Ablenkung","en":"Deflection","es":"Desviación","fr":"Déviation","pt":"Desvio","zh":"引离","ru":"Отвлечение","nl":"Afleiding","it":"Deviazione","pl":"Odciągnięcie","ja":"ディフレクション"},"theme.attraction":{"de":"Hinlenkung","en":"Attraction","es":"Atracción","fr":"Attraction","pt":"Atração","zh":"引入","ru":"Завлечение","nl":"Aantrekking","it":"Adescamento","pl":"Przyciągnięcie","ja":"アトラクション"},"theme.doubleCheck":{"de":"Doppelschach","en":"Double check","es":"Jaque doble","fr":"Échec double","pt":"Xeque duplo","zh":"双将","ru":"Двойной шах","nl":"Dubbelschaak","it":"Scacco doppio","pl":"Podwójny szach","ja":"ダブルチェック"},"theme.endgame":{"de":"Endspiel","en":"Endgame","es":"Final","fr":"Finale","pt":"Final","zh":"残局","ru":"Эндшпиль","nl":"Eindspel","it":"Finale","pl":"Końcówka","ja":"エンドゲーム"},"theme.opening":{"de":"Eröffnung","en":"Opening","es":"Apertura","fr":"Ouverture","pt":"Abertura","zh":"开局","ru":"Дебют","nl":"Opening","it":"Apertura","pl":"Debiut","ja":"オープニング"},"theme.promotion":{"de":"Umwandlung","en":"Promotion","es":"Coronación","fr":"Promotion","pt":"Promoção","zh":"升变","ru":"Превращение","nl":"Promotie","it":"Promozione","pl":"Promocja","ja":"プロモーション"},"theme.defensiveMove":{"de":"Verteidigung","en":"Defensive move","es":"Jugada defensiva","fr":"Coup défensif","pt":"Lance defensivo","zh":"防守着法","ru":"Защитный ход","nl":"Verdedigende zet","it":"Mossa difensiva","pl":"Ruch obronny","ja":"守りの一手"},"tv.mot.hang":{"de":"In deinen Partien hast du {n}× eine Figur ungedeckt stehen lassen.","en":"In your games you left a piece hanging {n}×.","es":"En tus partidas dejaste una pieza colgada {n} veces.","fr":"Dans tes parties, tu as laissé une pièce en prise {n} fois.","pt":"Nas suas partidas você deixou uma peça pendurada {n} vezes.","zh":"你在对局中有{n}次把棋子留在无保护的位置。","ru":"В твоих партиях ты {n} раз оставлял фигуру без защиты.","nl":"In je partijen liet je {n}× een stuk hangen.","it":"Nelle tue partite hai lasciato un pezzo in presa {n}×.","pl":"W twoich partiach zostawiłeś wiszącą figurę {n}×.","ja":"あなたの対局で駒をタダで取られたことが{n}回あります。"},"tv.mot.mate":{"de":"Du hast {n}× ein eigenes Matt übersehen.","en":"You missed a mate of your own {n}×.","es":"Se te escapó un mate propio {n} veces.","fr":"Tu as manqué un mat {n} fois.","pt":"Você deixou escapar um mate {n} vezes.","zh":"你有{n}次错过了自己的将杀。","ru":"Ты {n} раз упустил собственный мат.","nl":"Je hebt {n}× een eigen mat gemist.","it":"Hai mancato un tuo matto {n}×.","pl":"Przegapiłeś własnego mata {n}×.","ja":"自分のメイトを{n}回見逃しました。"},"tv.mot.mated":{"de":"{n}× hast du eine Mattdrohung des Gegners übersehen.","en":"You overlooked your opponent’s mating threat {n}×.","es":"No viste la amenaza de mate del rival {n} veces.","fr":"Tu n’as pas vu la menace de mat adverse {n} fois.","pt":"Você não viu a ameaça de mate do adversário {n} vezes.","zh":"你有{n}次没看到对手的杀棋威胁。","ru":"Ты {n} раз не заметил угрозу мата от соперника.","nl":"Je hebt {n}× de matdreiging van je tegenstander over het hoofd gezien.","it":"Non hai visto la minaccia di matto dell’avversario {n}×.","pl":"Przeoczyłeś groźbę mata przeciwnika {n}×.","ja":"相手のメイトの脅威を{n}回見落としました。"},"tv.mot.other":{"de":"{n}× hast du einen taktischen Schlag des Gegners übersehen – oft eine Gabel oder Fesselung.","en":"You overlooked a tactical blow by your opponent {n}× – often a fork or a pin.","es":"No viste un golpe táctico del rival {n} veces, a menudo un ataque doble o una clavada.","fr":"Tu n’as pas vu un coup tactique adverse {n} fois – souvent une fourchette ou un clouage.","pt":"Você não viu um golpe tático do adversário {n} vezes – muitas vezes um garfo ou uma cravada.","zh":"你有{n}次没看到对手的战术打击——通常是捉双或牵制。","ru":"Ты {n} раз пропустил тактический удар соперника — часто вилку или связку.","nl":"Je hebt {n}× een tactische klap van je tegenstander over het hoofd gezien – vaak een vork of een penning.","it":"Non hai visto un colpo tattico dell’avversario {n}× – spesso una forchetta o un’inchiodatura.","pl":"Przeoczyłeś cios taktyczny przeciwnika {n}× – często widełki albo związanie.","ja":"相手のタクティクスを{n}回見落としました。多くはフォークかピンです。"},"tv.mot.default":{"de":"Welche Motive dir genau fehlen, sehe ich erst nach ein paar ausgewerteten Partien. Bei deiner Taktik-Wertung ({r}) kosten ungedeckte Figuren die meisten Punkte – darum fangen wir dort an.","en":"I can only see which motifs you are missing after a few analysed games. At your tactics rating ({r}) hanging pieces cost the most points – so that’s where we start.","es":"Solo veré qué motivos te faltan después de analizar algunas partidas. Con tu puntuación táctica ({r}) las piezas colgadas cuestan más puntos, así que empezamos por ahí.","fr":"Je ne verrai quels motifs te manquent qu’après quelques parties analysées. À ton niveau tactique ({r}), ce sont les pièces en prise qui coûtent le plus de points – on commence donc par là.","pt":"Só vou ver quais motivos faltam depois de algumas partidas analisadas. Com seu rating de tática ({r}), peças penduradas custam mais pontos – então começamos por aí.","zh":"分析几盘对局后我才能看出你缺哪些战术主题。以你的战术等级分（{r}），无保护的棋子丢分最多——所以我们从这里开始。","ru":"Какие мотивы тебе не хватает, я увижу только после нескольких проанализированных партий. При твоём тактическом рейтинге ({r}) больше всего очков стоят незащищённые фигуры — с них и начнём.","nl":"Welke motieven je mist, zie ik pas na een paar geanalyseerde partijen. Bij jouw tactiekrating ({r}) kosten hangende stukken de meeste punten – daar beginnen we.","it":"Quali motivi ti sfuggono lo vedo solo dopo qualche partita analizzata. Al tuo punteggio di tattica ({r}) i pezzi in presa costano più punti – quindi iniziamo da lì.","pl":"Jakich motywów nie widzisz, poznam dopiero po kilku przeanalizowanych partiach. Przy twoim rankingu taktycznym ({r}) najwięcej punktów kosztują wiszące figury – od tego zaczniemy.","ja":"どのモチーフを見逃しているかは、何局か解析してから分かります。あなたのタクティクスレーティング（{r}）では、タダ取りされる駒が一番点を失う原因です。そこから始めましょう。"},"tv.mot.app":{"de":"In der App hast du bei {t} nur {ok} von {n} Aufgaben gelöst.","en":"In the app you solved only {ok} of {n} {t} puzzles.","es":"En la app solo resolviste {ok} de {n} problemas de {t}.","fr":"Dans l’app, tu n’as résolu que {ok} problèmes sur {n} sur le thème {t}.","pt":"No app você resolveu só {ok} de {n} problemas de {t}.","zh":"在应用中，{t}题你只解出了{n}题中的{ok}题。","ru":"В приложении ты решил только {ok} из {n} задач на тему «{t}».","nl":"In de app heb je maar {ok} van {n} {t}-puzzels opgelost.","it":"Nell’app hai risolto solo {ok} di {n} problemi di {t}.","pl":"W aplikacji rozwiązałeś tylko {ok} z {n} zadań: {t}.","ja":"アプリでは{t}のパズルを{n}問中{ok}問しか解けていません。"},"tv.net.safe":{"de":"Sicherheit","en":"Safety","es":"Seguridad","fr":"Sécurité","pt":"Segurança","zh":"安全","ru":"Безопасность","nl":"Veiligheid","it":"Sicurezza","pl":"Bezpieczeństwo","ja":"安全"},"tv.kpi":{"de":"Deine letzten {n} Partien: Ø Genauigkeit {a} % · Bilanz {p} % Punkte","en":"Your last {n} games: avg. accuracy {a} % · score {p} %","es":"Tus últimas {n} partidas: precisión media {a} % · puntuación {p} %","fr":"Tes {n} dernières parties : précision moyenne {a} % · score {p} %","pt":"Suas últimas {n} partidas: precisão média {a} % · aproveitamento {p} %","zh":"你最近{n}盘：平均准确度{a}% · 得分率{p}%","ru":"Твои последние партии ({n}): средняя точность {a} % · результат {p} %","nl":"Je laatste {n} partijen: gem. nauwkeurigheid {a} % · score {p} %","it":"Le tue ultime {n} partite: precisione media {a} % · punteggio {p} %","pl":"Twoje ostatnie partie ({n}): śr. dokładność {a} % · wynik {p} %","ja":"直近{n}局：平均正確さ{a} % · 得点率{p} %"},"tv.l.window":{"de":"Deine letzten {n} Partien","en":"Your last {n} games","es":"Tus últimas {n} partidas","fr":"Tes {n} dernières parties","pt":"Suas últimas {n} partidas","zh":"你最近{n}盘对局","ru":"Твои последние партии ({n})","nl":"Je laatste {n} partijen","it":"Le tue ultime {n} partite","pl":"Twoje ostatnie partie ({n})","ja":"直近{n}局"},"tv.l.phase":{"de":"Fehler in dieser Phase","en":"Mistakes in this phase","es":"Errores en esta fase","fr":"Erreurs dans cette phase","pt":"Erros nesta fase","zh":"此阶段的失误","ru":"Ошибки на этой стадии","nl":"Fouten in deze fase","it":"Errori in questa fase","pl":"Błędy w tej fazie","ja":"この局面のミス"},"tv.l.rateline":{"de":"{b} Patzer · {m} Fehler · {i} Ungenauigkeiten je 10 Züge · {n} Züge","en":"{b} blunders · {m} mistakes · {i} inaccuracies per 10 moves · {n} moves","es":"{b} errores graves · {m} errores · {i} imprecisiones cada 10 jugadas · {n} jugadas","fr":"{b} gaffes · {m} erreurs · {i} imprécisions pour 10 coups · {n} coups","pt":"{b} capivaradas · {m} erros · {i} imprecisões a cada 10 lances · {n} lances","zh":"每10步{b}大错 · {m}失误 · {i}不精确 · 共{n}步","ru":"{b} грубых · {m} ошибок · {i} неточностей на 10 ходов · ходов: {n}","nl":"{b} blunders · {m} fouten · {i} onnauwkeurigheden per 10 zetten · {n} zetten","it":"{b} svarioni · {m} errori · {i} imprecisioni ogni 10 mosse · {n} mosse","pl":"{b} podstawek · {m} błędów · {i} niedokładności na 10 ruchów · ruchy: {n}","ja":"10手あたり 大悪手{b} · 悪手{m} · 疑問手{i} · {n}手"},"tv.l.before":{"de":"vorher {v}","en":"before {v}","es":"antes {v}","fr":"avant {v}","pt":"antes {v}","zh":"之前{v}","ru":"раньше {v}","nl":"eerder {v}","it":"prima {v}","pl":"wcześniej {v}","ja":"以前 {v}"},"tv.l.mot.hang":{"de":"Figur ungedeckt stehen lassen","en":"Left a piece hanging","es":"Pieza dejada colgada","fr":"Pièce laissée en prise","pt":"Peça deixada pendurada","zh":"棋子无保护","ru":"Фигура оставлена без защиты","nl":"Stuk laten hangen","it":"Pezzo lasciato in presa","pl":"Zostawiona wisząca figura","ja":"駒をタダで取られた"},"tv.l.mot.mated":{"de":"Mattdrohung übersehen","en":"Missed a mating threat","es":"Amenaza de mate no vista","fr":"Menace de mat non vue","pt":"Ameaça de mate não vista","zh":"没看到杀棋威胁","ru":"Пропущена угроза мата","nl":"Matdreiging gemist","it":"Minaccia di matto non vista","pl":"Przeoczona groźba mata","ja":"メイトの脅威を見落とした"},"tv.l.mot.mate":{"de":"Eigenes Matt übersehen","en":"Missed your own mate","es":"Mate propio no visto","fr":"Mat manqué","pt":"Mate próprio não visto","zh":"错过自己的将杀","ru":"Упущен собственный мат","nl":"Eigen mat gemist","it":"Matto proprio mancato","pl":"Przegapiony własny mat","ja":"自分のメイトを見逃した"},"tv.l.mot.other":{"de":"Taktischen Schlag übersehen","en":"Missed a tactical blow","es":"Golpe táctico no visto","fr":"Coup tactique non vu","pt":"Golpe tático não visto","zh":"没看到战术打击","ru":"Пропущен тактический удар","nl":"Tactische klap gemist","it":"Colpo tattico non visto","pl":"Przeoczony cios taktyczny","ja":"タクティクスを見落とした"},"tv.l.motmeta":{"de":"{n}× · {r} je 10 Züge","en":"{n}× · {r} per 10 moves","es":"{n}× · {r} cada 10 jugadas","fr":"{n}× · {r} pour 10 coups","pt":"{n}× · {r} a cada 10 lances","zh":"{n}次 · 每10步{r}次","ru":"{n}× · {r} на 10 ходов","nl":"{n}× · {r} per 10 zetten","it":"{n}× · {r} ogni 10 mosse","pl":"{n}× · {r} na 10 ruchów","ja":"{n}回 · 10手あたり{r}"},"tv.l.nomot":{"de":"Die Fehlerarten erkennt erst die Auswertung auf dem Server – sie läuft im Hintergrund.","en":"Mistake types are detected by the server analysis – it runs in the background.","es":"Los tipos de error los detecta el análisis en el servidor, que se ejecuta en segundo plano.","fr":"Les types d’erreurs sont détectés par l’analyse sur le serveur – elle tourne en arrière-plan.","pt":"Os tipos de erro são detectados pela análise no servidor – ela roda em segundo plano.","zh":"失误类型由服务器分析识别——它在后台运行。","ru":"Типы ошибок определяет анализ на сервере — он работает в фоне.","nl":"Fouttypes worden door de serveranalyse herkend – die draait op de achtergrond.","it":"I tipi di errore vengono riconosciuti dall’analisi sul server – gira in background.","pl":"Rodzaje błędów rozpoznaje analiza na serwerze – działa w tle.","ja":"ミスの種類はサーバー解析で判別されます。バックグラウンドで動いています。"},"tv.l.safetip":{"de":"Vor jedem Zug kurz prüfen: Was greift der Gegner an, was steht ungedeckt?","en":"Before every move, check quickly: what is my opponent attacking, what is undefended?","es":"Antes de cada jugada, comprueba: ¿qué ataca el rival, qué está sin defender?","fr":"Avant chaque coup, vérifie : qu’attaque l’adversaire, qu’est-ce qui n’est pas défendu ?","pt":"Antes de cada lance, confira: o que o adversário ataca, o que está desprotegido?","zh":"每走一步前快速检查：对手在攻击什么？什么没有保护？","ru":"Перед каждым ходом проверь: что атакует соперник, что не защищено?","nl":"Check voor elke zet snel: wat valt mijn tegenstander aan, wat staat ongedekt?","it":"Prima di ogni mossa controlla velocemente: cosa attacca l’avversario, cosa è indifeso?","pl":"Przed każdym ruchem szybko sprawdź: co atakuje przeciwnik, co jest niebronione?","ja":"毎手の前に素早く確認：相手は何を狙っている？守られていない駒は？"},"tv.l.puzrate":{"de":"Aufgaben-Wertung","en":"Puzzle rating","es":"Puntuación de problemas","fr":"Classement problèmes","pt":"Rating de problemas","zh":"谜题等级分","ru":"Рейтинг задач","nl":"Puzzelrating","it":"Punteggio problemi","pl":"Ranking zadań","ja":"パズルレーティング"},"tv.l.puzmeta":{"de":"{src}: {r} ({n} Aufgaben)","en":"{src}: {r} ({n} puzzles)","es":"{src}: {r} ({n} problemas)","fr":"{src} : {r} ({n} problèmes)","pt":"{src}: {r} ({n} problemas)","zh":"{src}：{r}（{n}题）","ru":"{src}: {r} (задач: {n})","nl":"{src}: {r} ({n} puzzels)","it":"{src}: {r} ({n} problemi)","pl":"{src}: {r} (zadania: {n})","ja":"{src}：{r}（{n}問）"},"tv.l.themes":{"de":"Themen in der App","en":"Themes in the app","es":"Temas en la app","fr":"Thèmes dans l’app","pt":"Temas no app","zh":"应用内主题","ru":"Темы в приложении","nl":"Thema’s in de app","it":"Temi nell’app","pl":"Motywy w aplikacji","ja":"アプリ内のテーマ"},"tv.rec.safe":{"de":"Sicherheit trainieren","en":"Train safety","es":"Entrenar la seguridad","fr":"Travailler la sécurité","pt":"Treinar a segurança","zh":"训练安全意识","ru":"Тренировать безопасность","nl":"Veiligheid trainen","it":"Allena la sicurezza","pl":"Trenuj bezpieczeństwo","ja":"安全を鍛える"},"own.title":{"de":"Deine Fehler","en":"Your mistakes","es":"Tus errores","fr":"Tes erreurs","pt":"Seus erros","zh":"你的失误","ru":"Твои ошибки","nl":"Jouw fouten","it":"I tuoi errori","pl":"Twoje błędy","ja":"あなたのミス"},"own.panel":{"de":"{n} Stellungen aus deinen Partien: {t}","en":"{n} positions from your games: {t}","es":"{n} posiciones de tus partidas: {t}","fr":"{n} positions tirées de tes parties : {t}","pt":"{n} posições das suas partidas: {t}","zh":"来自你对局的{n}个局面：{t}","ru":"Позиций из твоих партий: {n} — {t}","nl":"{n} stellingen uit je partijen: {t}","it":"{n} posizioni dalle tue partite: {t}","pl":"Pozycje z twoich partii ({n}): {t}","ja":"あなたの対局からの局面 {n}個：{t}"},"own.exit":{"de":"Zurück zu allen Aufgaben","en":"Back to all puzzles","es":"Volver a todos los problemas","fr":"Retour à tous les problèmes","pt":"Voltar a todos os problemas","zh":"返回全部题目","ru":"Назад ко всем задачам","nl":"Terug naar alle puzzels","it":"Torna a tutti i problemi","pl":"Wróć do wszystkich zadań","ja":"すべてのパズルに戻る"},"own.find":{"de":"{c} am Zug – was ist hier der beste Zug?","en":"{c} to move – what is the best move here?","es":"Juegan {c}: ¿cuál es la mejor jugada aquí?","fr":"Trait aux {c} – quel est le meilleur coup ici ?","pt":"{c} jogam – qual é o melhor lance aqui?","zh":"{c}走——这里最好的一步是什么？","ru":"Ход {c} — какой ход здесь лучший?","nl":"{c} aan zet – wat is hier de beste zet?","it":"Muove il {c} – qual è la mossa migliore qui?","pl":"Ruch mają {c} – jaki jest tu najlepszy ruch?","ja":"{c}の手番。ここでの最善手は？"},"own.white":{"de":"Weiß","en":"White","es":"blancas","fr":"Blancs","pt":"brancas","zh":"白方","ru":"белых","nl":"Wit","it":"Bianco","pl":"Białe","ja":"白"},"own.black":{"de":"Schwarz","en":"Black","es":"negras","fr":"Noirs","pt":"pretas","zh":"黑方","ru":"чёрных","nl":"Zwart","it":"Nero","pl":"Czarne","ja":"黒"},"own.ok":{"de":"Richtig!","en":"Correct!","es":"¡Correcto!","fr":"Exact !","pt":"Correto!","zh":"正确！","ru":"Верно!","nl":"Goed!","it":"Giusto!","pl":"Dobrze!","ja":"正解！"},"own.alt":{"de":"Auch gut – Stockfish ist einverstanden.","en":"Also good – Stockfish agrees.","es":"También vale: Stockfish está de acuerdo.","fr":"Bien aussi – Stockfish est d’accord.","pt":"Também serve – o Stockfish concorda.","zh":"也不错——Stockfish认可。","ru":"Тоже хорошо — Stockfish согласен.","nl":"Ook goed – Stockfish is het ermee eens.","it":"Anche buona – Stockfish è d’accordo.","pl":"Też dobrze – Stockfish się zgadza.","ja":"これも良い手。Stockfishも同意見です。"},"own.show":{"de":"Der bessere Zug wäre {best} gewesen.","en":"The better move would have been {best}.","es":"La mejor jugada habría sido {best}.","fr":"Le meilleur coup aurait été {best}.","pt":"O melhor lance teria sido {best}.","zh":"更好的着法是{best}。","ru":"Лучше было сыграть {best}.","nl":"De betere zet was {best} geweest.","it":"La mossa migliore sarebbe stata {best}.","pl":"Lepszy byłby ruch {best}.","ja":"より良い手は{best}でした。"},"own.then":{"de":"In der Partie gegen {opp} hattest du {mine} gespielt.","en":"In your game against {opp} you played {mine}.","es":"En tu partida contra {opp} jugaste {mine}.","fr":"Dans ta partie contre {opp}, tu avais joué {mine}.","pt":"Na partida contra {opp} você jogou {mine}.","zh":"在对{opp}的对局中，你走的是{mine}。","ru":"В партии против {opp} ты сыграл {mine}.","nl":"In je partij tegen {opp} speelde je {mine}.","it":"Nella tua partita contro {opp} hai giocato {mine}.","pl":"W partii z {opp} zagrałeś {mine}.","ja":"{opp}との対局で、あなたは{mine}と指しました。"},"own.wrong":{"de":"{m} ist es nicht. Nochmal oder Tipp?","en":"{m} isn’t it. Try again or take a hint?","es":"{m} no es. ¿Otra vez o una pista?","fr":"Ce n’est pas {m}. Encore un essai ou un indice ?","pt":"Não é {m}. De novo ou uma dica?","zh":"不是{m}。再试一次还是看提示？","ru":"Не {m}. Ещё раз или подсказка?","nl":"{m} is het niet. Nog eens proberen of een hint?","it":"Non è {m}. Riprovi o vuoi un aiuto?","pl":"To nie {m}. Spróbujesz jeszcze raz czy podpowiedź?","ja":"{m}ではありません。もう一度挑戦するか、ヒントを見ますか？"},"own.check":{"de":"Ich prüfe deinen Zug …","en":"Checking your move …","es":"Compruebo tu jugada …","fr":"Je vérifie ton coup …","pt":"Verificando seu lance …","zh":"正在检查你的着法……","ru":"Проверяю твой ход …","nl":"Je zet wordt gecontroleerd …","it":"Controllo della tua mossa …","pl":"Sprawdzam twój ruch …","ja":"あなたの手を確認しています…"},"own.done":{"de":"Geschafft – alle {n} Stellungen dieser Fehlerart durchgearbeitet.","en":"Done – you worked through all {n} positions of this mistake type.","es":"Hecho: has repasado las {n} posiciones de este tipo de error.","fr":"Terminé – tu as travaillé les {n} positions de ce type d’erreur.","pt":"Pronto – você trabalhou todas as {n} posições deste tipo de erro.","zh":"完成——这类失误的{n}个局面都练完了。","ru":"Готово — все позиции этого типа ошибок ({n}) пройдены.","nl":"Klaar – je hebt alle {n} stellingen van dit fouttype doorgewerkt.","it":"Fatto – hai risolto tutte le {n} posizioni di questo tipo di errore.","pl":"Gotowe – przerobiłeś wszystkie pozycje ({n}) tego rodzaju błędu.","ja":"完了。このミスの種類の局面{n}個をすべて解きました。"},"own.none":{"de":"Für diese Fehlerart gibt es noch keine gespeicherten Stellungen – die Server-Auswertung ergänzt sie im Hintergrund.","en":"No saved positions for this mistake type yet – the server analysis adds them in the background.","es":"Aún no hay posiciones guardadas para este tipo de error; el análisis del servidor las añade en segundo plano.","fr":"Pas encore de positions enregistrées pour ce type d’erreur – l’analyse du serveur les ajoute en arrière-plan.","pt":"Ainda não há posições salvas para este tipo de erro – a análise do servidor as adiciona em segundo plano.","zh":"这类失误还没有保存的局面——服务器分析会在后台补充。","ru":"Для этого типа ошибок пока нет сохранённых позиций — анализ на сервере добавит их в фоне.","nl":"Nog geen opgeslagen stellingen voor dit fouttype – de serveranalyse voegt ze op de achtergrond toe.","it":"Nessuna posizione salvata per questo tipo di errore – l’analisi sul server le aggiunge in background.","pl":"Brak zapisanych pozycji dla tego rodzaju błędu – analiza na serwerze dodaje je w tle.","ja":"このミスの種類の保存済み局面はまだありません。サーバー解析がバックグラウンドで追加します。"},"own.practise":{"de":"Üben","en":"Practise","es":"Practicar","fr":"S’entraîner","pt":"Praticar","zh":"练习","ru":"Тренировать","nl":"Oefenen","it":"Esercitati","pl":"Ćwicz","ja":"練習"},"tac.st.start":{"de":"Ausgangsstellung – {c} ist am Zug.","en":"Starting position – {c} to move.","es":"Posición inicial: juegan {c}.","fr":"Position de départ – {c} au trait.","pt":"Posição inicial – {c} jogam.","zh":"初始局面——{c}走。","ru":"Исходная позиция – ход {c}.","nl":"Beginstelling – {c} aan zet.","it":"Posizione iniziale – muove il {c}.","pl":"Pozycja wyjściowa – ruch mają {c}.","ja":"初期局面。{c}の手番です。"},"tac.st.opp":{"de":"{m}","en":"{m}","es":"{m}","fr":"{m}","pt":"{m}","zh":"{m}","ru":"{m}","nl":"{m}","it":"{m}","pl":"{m}","ja":"{m}"},"tac.st.me":{"de":"Du: {m}","en":"You: {m}","es":"Tú: {m}","fr":"Toi : {m}","pt":"Você: {m}","zh":"你：{m}","ru":"Ты: {m}","nl":"Jij: {m}","it":"Tu: {m}","pl":"Ty: {m}","ja":"あなた：{m}"},"tac.st.sol":{"de":"Du: {m}","en":"You: {m}","es":"Tú: {m}","fr":"Toi : {m}","pt":"Você: {m}","zh":"你：{m}","ru":"Ты: {m}","nl":"Jij: {m}","it":"Tu: {m}","pl":"Ty: {m}","ja":"あなた：{m}"},"tac.st.check":{"de":"Schach!","en":"Check!","es":"¡Jaque!","fr":"Échec !","pt":"Xeque!","zh":"将军！","ru":"Шах!","nl":"Schaak!","it":"Scacco!","pl":"Szach!","ja":"チェック！"},"tac.st.mate":{"de":"Schachmatt!","en":"Checkmate!","es":"¡Jaque mate!","fr":"Échec et mat !","pt":"Xeque-mate!","zh":"将死！","ru":"Мат!","nl":"Schaakmat!","it":"Scacco matto!","pl":"Szach mat!","ja":"チェックメイト！"},"tac.st.cap":{"de":"Mit Schlagen.","en":"A capture.","es":"Con captura.","fr":"Avec prise.","pt":"Com captura.","zh":"吃子。","ru":"Со взятием.","nl":"Een slagzet.","it":"Una cattura.","pl":"Bicie.","ja":"駒取り。"},"tac.st.game":{"de":"In deiner Partie kam stattdessen {m}.","en":"In your game, {m} was played instead.","es":"En tu partida se jugó {m}.","fr":"Dans ta partie, tu as joué {m}.","pt":"Na sua partida foi jogado {m}.","zh":"你在实战中走的是{m}。","ru":"В твоей партии был сделан ход {m}.","nl":"In je partij werd in plaats daarvan {m} gespeeld.","it":"Nella tua partita invece è stato giocato {m}.","pl":"W twojej partii zagrano zamiast tego {m}.","ja":"あなたの対局では代わりに{m}が指されました。"},"tac.st.pos":{"de":"Schritt {i} von {n}","en":"Step {i} of {n}","es":"Paso {i} de {n}","fr":"Étape {i} sur {n}","pt":"Passo {i} de {n}","zh":"第{i}步，共{n}步","ru":"Шаг {i} из {n}","nl":"Stap {i} van {n}","it":"Passo {i} di {n}","pl":"Krok {i} z {n}","ja":"{n}手中{i}手目"},"tac.st.first":{"de":"Zum Anfang","en":"To start","es":"Al inicio","fr":"Au début","pt":"Ao início","zh":"回到开头","ru":"В начало","nl":"Naar het begin","it":"All’inizio","pl":"Na początek","ja":"最初へ"},"tac.st.prev":{"de":"Zug zurück","en":"Previous move","es":"Jugada anterior","fr":"Coup précédent","pt":"Lance anterior","zh":"上一步","ru":"Ход назад","nl":"Vorige zet","it":"Mossa precedente","pl":"Poprzedni ruch","ja":"前の手"},"tac.st.next":{"de":"Nächster Zug","en":"Next move","es":"Siguiente jugada","fr":"Coup suivant","pt":"Próximo lance","zh":"下一步","ru":"Следующий ход","nl":"Volgende zet","it":"Mossa successiva","pl":"Następny ruch","ja":"次の手"},"tac.st.play":{"de":"▶ Abspielen","en":"▶ Play","es":"▶ Reproducir","fr":"▶ Lecture","pt":"▶ Reproduzir","zh":"▶ 播放","ru":"▶ Воспроизвести","nl":"▶ Afspelen","it":"▶ Riproduci","pl":"▶ Odtwórz","ja":"▶ 再生"},"tac.st.pause":{"de":"⏸ Pause","en":"⏸ Pause","es":"⏸ Pausa","fr":"⏸ Pause","pt":"⏸ Pausar","zh":"⏸ 暂停","ru":"⏸ Пауза","nl":"⏸ Pauze","it":"⏸ Pausa","pl":"⏸ Pauza","ja":"⏸ 一時停止"},"fair.live":{"de":"Fair Play: Der Trainer hilft beim Üben und Nachbereiten – nicht während laufender Online-Partien. Engine-Hilfe im Live-Spiel verstößt gegen die Regeln von Lichess und Chess.com.","en":"Fair play: the trainer is for practice and review – not for games in progress. Engine help during live games breaks the rules of Lichess and Chess.com.","es":"Juego limpio: el entrenador sirve para practicar y repasar, no durante partidas en curso. Usar un motor en partidas en vivo infringe las normas de Lichess y Chess.com.","fr":"Fair-play : l’entraîneur sert à s’exercer et à analyser – pas pendant une partie en cours. L’aide d’un moteur en partie en direct enfreint les règles de Lichess et Chess.com.","pt":"Jogo limpo: o treinador serve para treinar e revisar – não durante partidas em andamento. Usar motor em partidas ao vivo viola as regras do Lichess e do Chess.com.","zh":"公平竞赛：训练器用于练习和复盘，不可在进行中的对局里使用。实时对局中借助引擎违反 Lichess 和 Chess.com 的规则。","ru":"Честная игра: тренер нужен для тренировки и разбора, а не во время идущих партий. Помощь движка в живой игре нарушает правила Lichess и Chess.com.","nl":"Fair play: de trainer is bedoeld om te oefenen en na te bespreken – niet voor lopende partijen. Enginehulp tijdens live-partijen is tegen de regels van Lichess en Chess.com.","it":"Fair play: l’allenatore serve per esercitarsi e rivedere – non per partite in corso. L’aiuto di un motore durante le partite live viola le regole di Lichess e Chess.com.","pl":"Fair play: trener służy do ćwiczeń i omawiania – nie do trwających partii. Pomoc silnika w partiach na żywo łamie zasady Lichess i Chess.com.","ja":"フェアプレー：コーチは練習と振り返りのためのものです。進行中の対局には使えません。ライブ対局中のエンジン使用はLichessとChess.comの規約違反です。"},"tac.rate":{"de":"Taktik-Wertung","en":"Puzzle rating","es":"Puntuación de problemas","fr":"Classement problèmes","pt":"Rating de problemas","zh":"战术等级分","ru":"Рейтинг задач","nl":"Puzzelrating","it":"Punteggio problemi","pl":"Ranking zadań","ja":"パズルレーティング"},"tac.solved":{"de":"{n} von {m} ohne Hilfe gelöst","en":"{n} of {m} solved without help","es":"{n} de {m} resueltos sin ayuda","fr":"{n} sur {m} résolus sans aide","pt":"{n} de {m} resolvidos sem ajuda","zh":"独立解出 {n}/{m}","ru":"Решено без помощи: {n} из {m}","nl":"{n} van {m} zonder hulp opgelost","it":"{n} di {m} risolti senza aiuto","pl":"{n} z {m} rozwiązanych bez pomocy","ja":"{m}問中{n}問をヒントなしで解答"},"mt.tab":{"de":"Freunde","en":"Friends","es":"Amigos","fr":"Amis","pt":"Amigos","zh":"好友","ru":"Друзья","nl":"Vrienden","it":"Amici","pl":"Znajomi","ja":"友だち"},"mt.server":{"de":"Partien gegen andere Nextcloud-Benutzer gibt es auf deinem Server.","en":"Games against other Nextcloud users are available on your server.","es":"Las partidas contra otros usuarios de Nextcloud están disponibles en tu servidor.","fr":"Les parties contre d’autres utilisateurs Nextcloud sont disponibles sur ton serveur.","pt":"Partidas contra outros usuários do Nextcloud estão disponíveis no seu servidor.","zh":"与其他 Nextcloud 用户对局需要在你的服务器上使用。","ru":"Партии с другими пользователями Nextcloud доступны на твоём сервере.","nl":"Partijen tegen andere Nextcloud-gebruikers zijn op je server beschikbaar.","it":"Le partite contro altri utenti Nextcloud sono disponibili sul tuo server.","pl":"Partie z innymi użytkownikami Nextcloud są dostępne na twoim serwerze.","ja":"他のNextcloudユーザーとの対局は、あなたのサーバーで利用できます。"},"mt.new":{"de":"Neue Partie","en":"New game","es":"Nueva partida","fr":"Nouvelle partie","pt":"Nova partida","zh":"新对局","ru":"Новая партия","nl":"Nieuwe partij","it":"Nuova partita","pl":"Nowa partia","ja":"新しい対局"},"mt.search":{"de":"Name suchen …","en":"Search a name …","es":"Buscar un nombre …","fr":"Chercher un nom …","pt":"Buscar um nome …","zh":"搜索名字…","ru":"Найти имя …","nl":"Zoek een naam …","it":"Cerca un nome …","pl":"Szukaj nazwy …","ja":"名前を検索…"},"mt.nobody":{"de":"Niemand gefunden.","en":"Nobody found.","es":"No se encontró a nadie.","fr":"Personne trouvé.","pt":"Ninguém encontrado.","zh":"未找到用户。","ru":"Никого не найдено.","nl":"Niemand gevonden.","it":"Nessuno trovato.","pl":"Nikogo nie znaleziono.","ja":"見つかりませんでした。"},"mt.c.w":{"de":"Ich spiele Weiß","en":"I play White","es":"Juego con blancas","fr":"Je joue les Blancs","pt":"Jogo de brancas","zh":"我执白","ru":"Играю белыми","nl":"Ik speel wit","it":"Gioco col Bianco","pl":"Gram białymi","ja":"白で指す"},"mt.c.b":{"de":"Ich spiele Schwarz","en":"I play Black","es":"Juego con negras","fr":"Je joue les Noirs","pt":"Jogo de pretas","zh":"我执黑","ru":"Играю чёрными","nl":"Ik speel zwart","it":"Gioco col Nero","pl":"Gram czarnymi","ja":"黒で指す"},"mt.c.r":{"de":"Zufall","en":"Random","es":"Al azar","fr":"Au hasard","pt":"Aleatório","zh":"随机","ru":"Случайно","nl":"Willekeurig","it":"Casuale","pl":"Losowo","ja":"ランダム"},"mt.start":{"de":"{n} herausfordern","en":"Challenge {n}","es":"Desafiar a {n}","fr":"Défier {n}","pt":"Desafiar {n}","zh":"挑战 {n}","ru":"Вызвать {n}","nl":"{n} uitdagen","it":"Sfida {n}","pl":"Wyzwij: {n}","ja":"{n}に挑戦"},"mt.startx":{"de":"Herausfordern","en":"Challenge","es":"Desafiar","fr":"Défier","pt":"Desafiar","zh":"发起挑战","ru":"Вызвать","nl":"Uitdagen","it":"Sfida","pl":"Wyzwij","ja":"挑戦する"},"mt.none":{"de":"Noch keine Partien. Fordere jemanden aus deiner Nextcloud heraus.","en":"No games yet. Challenge someone on your Nextcloud.","es":"Aún no hay partidas. Desafía a alguien de tu Nextcloud.","fr":"Pas encore de parties. Défie quelqu’un de ton Nextcloud.","pt":"Ainda não há partidas. Desafie alguém do seu Nextcloud.","zh":"还没有对局。向你的 Nextcloud 中的某人发起挑战吧。","ru":"Партий пока нет. Вызови кого-нибудь из своего Nextcloud.","nl":"Nog geen partijen. Daag iemand uit op je Nextcloud.","it":"Ancora nessuna partita. Sfida qualcuno sul tuo Nextcloud.","pl":"Brak partii. Wyzwij kogoś na swoim Nextcloud.","ja":"まだ対局はありません。あなたのNextcloudで誰かに挑戦しましょう。"},"mt.fair":{"de":"Fernschach: Während der Partie gibt es keine Trainer-Hilfe. Den Link kannst du in Talk einfügen – dort erscheint die Partie als Karte.","en":"Correspondence chess: no coach help during the game. Paste the link into Talk to show the game as a card.","es":"Ajedrez por correspondencia: sin ayuda del entrenador durante la partida. Pega el enlace en Talk y la partida aparece como tarjeta.","fr":"Partie par correspondance : pas d’aide de l’entraîneur pendant la partie. Colle le lien dans Talk pour afficher la partie en carte.","pt":"Xadrez por correspondência: sem ajuda do treinador durante a partida. Cole o link no Talk para ver a partida como cartão.","zh":"通信棋：对局中没有教练帮助。把链接粘贴到 Talk，对局会显示为卡片。","ru":"Игра по переписке: без помощи тренера во время партии. Вставь ссылку в Talk — партия появится карточкой.","nl":"Correspondentieschaak: geen trainerhulp tijdens de partij. Plak de link in Talk om de partij als kaart te tonen.","it":"Scacchi per corrispondenza: nessun aiuto dell’allenatore durante la partita. Incolla il link in Talk per mostrare la partita come scheda.","pl":"Szachy korespondencyjne: bez pomocy trenera w trakcie partii. Wklej link w Talk, aby pokazać partię jako kartę.","ja":"通信チェス：対局中はコーチの助けはありません。リンクをTalkに貼ると、対局がカードとして表示されます。"},"mt.yourturn":{"de":"Du bist am Zug","en":"Your move","es":"Te toca","fr":"À toi de jouer","pt":"Sua vez","zh":"轮到你走","ru":"Твой ход","nl":"Jij bent aan zet","it":"Tocca a te","pl":"Twój ruch","ja":"あなたの手番"},"mt.theirturn":{"de":"{n} ist am Zug","en":"{n} to move","es":"Le toca a {n}","fr":"Au tour de {n}","pt":"Vez de {n}","zh":"轮到 {n} 走","ru":"Ход за {n}","nl":"{n} aan zet","it":"Tocca a {n}","pl":"Ruch: {n}","ja":"{n}の手番"},"mt.wait":{"de":"Warte auf den Zug von {n} … Du bekommst eine Benachrichtigung.","en":"Waiting for {n} to move … You’ll get a notification.","es":"Esperando la jugada de {n} … Recibirás una notificación.","fr":"En attente du coup de {n} … Tu recevras une notification.","pt":"Aguardando o lance de {n} … Você receberá uma notificação.","zh":"等待 {n} 走棋… 你会收到通知。","ru":"Ждём хода {n} … Ты получишь уведомление.","nl":"Wachten op de zet van {n} … Je krijgt een melding.","it":"In attesa della mossa di {n} … Riceverai una notifica.","pl":"Czekam na ruch: {n} … Dostaniesz powiadomienie.","ja":"{n}の手を待っています…通知が届きます。"},"mt.last":{"de":"Gegner zog {m}","en":"Opponent played {m}","es":"El rival jugó {m}","fr":"L’adversaire a joué {m}","pt":"O adversário jogou {m}","zh":"对手走了 {m}","ru":"Соперник сыграл {m}","nl":"Tegenstander speelde {m}","it":"L’avversario ha giocato {m}","pl":"Przeciwnik zagrał {m}","ja":"相手は{m}と指しました"},"mt.won":{"de":"Gewonnen","en":"Won","es":"Ganada","fr":"Gagnée","pt":"Vitória","zh":"胜","ru":"Победа","nl":"Gewonnen","it":"Vinta","pl":"Wygrana","ja":"勝ち"},"mt.lost":{"de":"Verloren","en":"Lost","es":"Perdida","fr":"Perdue","pt":"Derrota","zh":"负","ru":"Поражение","nl":"Verloren","it":"Persa","pl":"Przegrana","ja":"負け"},"mt.draw":{"de":"Remis","en":"Draw","es":"Tablas","fr":"Nulle","pt":"Empate","zh":"和棋","ru":"Ничья","nl":"Remise","it":"Patta","pl":"Remis","ja":"引き分け"},"mt.reason.mate":{"de":"Schachmatt","en":"checkmate","es":"jaque mate","fr":"échec et mat","pt":"xeque-mate","zh":"将死","ru":"мат","nl":"schaakmat","it":"scacco matto","pl":"mat","ja":"チェックメイト"},"mt.reason.stalemate":{"de":"Patt","en":"stalemate","es":"ahogado","fr":"pat","pt":"afogamento","zh":"逼和","ru":"пат","nl":"pat","it":"stallo","pl":"pat","ja":"ステイルメイト"},"mt.reason.resign":{"de":"Aufgabe","en":"resignation","es":"abandono","fr":"abandon","pt":"desistência","zh":"认输","ru":"сдача","nl":"opgave","it":"abbandono","pl":"poddanie","ja":"投了"},"mt.reason.draw":{"de":"Remis","en":"draw","es":"tablas","fr":"nulle","pt":"empate","zh":"和棋","ru":"ничья","nl":"remise","it":"patta","pl":"remis","ja":"引き分け"},"mt.resign":{"de":"Aufgeben","en":"Resign","es":"Abandonar","fr":"Abandonner","pt":"Desistir","zh":"认输","ru":"Сдаться","nl":"Opgeven","it":"Abbandona","pl":"Poddaj się","ja":"投了する"},"mt.resign.q":{"de":"Wirklich aufgeben?","en":"Really resign?","es":"¿Seguro que abandonas?","fr":"Vraiment abandonner ?","pt":"Desistir mesmo?","zh":"确定认输？","ru":"Точно сдаться?","nl":"Echt opgeven?","it":"Abbandonare davvero?","pl":"Na pewno się poddać?","ja":"本当に投了しますか？"},"mt.copy":{"de":"Link kopieren","en":"Copy link","es":"Copiar enlace","fr":"Copier le lien","pt":"Copiar link","zh":"复制链接","ru":"Копировать ссылку","nl":"Link kopiëren","it":"Copia link","pl":"Kopiuj link","ja":"リンクをコピー"},"mt.copied":{"de":"Link kopiert. Füge ihn in Talk ein – die Partie erscheint dort als Karte mit Brett.","en":"Link copied. Paste it into Talk – the game shows up as a card with the board.","es":"Enlace copiado. Pégalo en Talk: la partida aparece como tarjeta con el tablero.","fr":"Lien copié. Colle-le dans Talk – la partie s’affiche en carte avec l’échiquier.","pt":"Link copiado. Cole no Talk – a partida aparece como cartão com o tabuleiro.","zh":"链接已复制。粘贴到 Talk，对局会显示为带棋盘的卡片。","ru":"Ссылка скопирована. Вставь её в Talk — партия появится карточкой с доской.","nl":"Link gekopieerd. Plak hem in Talk – de partij verschijnt als kaart met het bord.","it":"Link copiato. Incollalo in Talk – la partita appare come scheda con la scacchiera.","pl":"Link skopiowany. Wklej go w Talk – partia pojawi się jako karta z szachownicą.","ja":"リンクをコピーしました。Talkに貼ると、盤面付きのカードとして表示されます。"},"mt.copyx":{"de":"Link: {u}","en":"Link: {u}","es":"Enlace: {u}","fr":"Lien : {u}","pt":"Link: {u}","zh":"链接：{u}","ru":"Ссылка: {u}","nl":"Link: {u}","it":"Link: {u}","pl":"Link: {u}","ja":"リンク：{u}"},"mt.created":{"de":"Partie angelegt – dein Gegner bekommt eine Benachrichtigung. Mit „Link kopieren“ teilst du sie in Talk.","en":"Game created – your opponent gets a notification. Use “Copy link” to share it in Talk.","es":"Partida creada: tu rival recibe una notificación. Con «Copiar enlace» la compartes en Talk.","fr":"Partie créée – ton adversaire reçoit une notification. « Copier le lien » pour la partager dans Talk.","pt":"Partida criada – seu adversário recebe uma notificação. Use “Copiar link” para compartilhar no Talk.","zh":"对局已创建，对手会收到通知。用“复制链接”在 Talk 中分享。","ru":"Партия создана — соперник получит уведомление. «Копировать ссылку», чтобы поделиться в Talk.","nl":"Partij aangemaakt – je tegenstander krijgt een melding. Met „Link kopiëren” deel je hem in Talk.","it":"Partita creata – il tuo avversario riceve una notifica. Con «Copia link» la condividi in Talk.","pl":"Partia utworzona – przeciwnik dostanie powiadomienie. „Kopiuj link” pozwala udostępnić ją w Talk.","ja":"対局を作成しました。相手に通知が届きます。「リンクをコピー」でTalkに共有できます。"},"mt.sending":{"de":"Zug wird gesendet …","en":"Sending move …","es":"Enviando jugada …","fr":"Envoi du coup …","pt":"Enviando lance …","zh":"正在发送…","ru":"Отправка хода …","nl":"Zet wordt verstuurd …","it":"Invio della mossa …","pl":"Wysyłam ruch …","ja":"手を送信しています…"},"mt.vs":{"de":"gegen {n}","en":"vs {n}","es":"contra {n}","fr":"contre {n}","pt":"contra {n}","zh":"对阵 {n}","ru":"против {n}","nl":"tegen {n}","it":"contro {n}","pl":"przeciw {n}","ja":"vs {n}"},"mt.youw":{"de":"du Weiß","en":"you White","es":"tú blancas","fr":"toi Blancs","pt":"você brancas","zh":"你执白","ru":"ты белыми","nl":"jij wit","it":"tu col Bianco","pl":"ty białymi","ja":"あなたが白"},"mt.youb":{"de":"du Schwarz","en":"you Black","es":"tú negras","fr":"toi Noirs","pt":"você pretas","zh":"你执黑","ru":"ты чёрными","nl":"jij zwart","it":"tu col Nero","pl":"ty czarnymi","ja":"あなたが黒"},"mt.n.challenge":{"de":"{n} fordert dich zu einer Partie Schach heraus","en":"{n} challenges you to a game of chess","es":"{n} te desafía a una partida de ajedrez","fr":"{n} te défie aux échecs","pt":"{n} desafia você para uma partida de xadrez","zh":"{n} 向你发起国际象棋挑战","ru":"{n} вызывает тебя на партию в шахматы","nl":"{n} daagt je uit voor een partij schaak","it":"{n} ti sfida a una partita a scacchi","pl":"{n} wyzywa cię na partię szachów","ja":"{n}からチェスの対局を申し込まれました"},"mt.n.move":{"de":"{n} hat gezogen – du bist am Zug","en":"{n} has moved – your turn","es":"{n} ha jugado: te toca","fr":"{n} a joué – à toi","pt":"{n} jogou – sua vez","zh":"{n} 已走棋，轮到你了","ru":"{n} сделал(а) ход — твоя очередь","nl":"{n} heeft gezet – jij bent aan de beurt","it":"{n} ha mosso – tocca a te","pl":"{n} wykonał ruch – twoja kolej","ja":"{n}が指しました。あなたの番です"},"mt.n.end":{"de":"Die Partie mit {n} ist beendet","en":"Your game with {n} has ended","es":"Tu partida con {n} ha terminado","fr":"Ta partie avec {n} est terminée","pt":"Sua partida com {n} terminou","zh":"你与 {n} 的对局已结束","ru":"Партия с {n} окончена","nl":"Je partij met {n} is afgelopen","it":"La tua partita con {n} è terminata","pl":"Twoja partia z {n} się zakończyła","ja":"{n}との対局が終了しました"},"pz.n.new":{"de":"{n} schickt dir ein Schachrätsel – löse die Stellung!","en":"{n} sent you a chess puzzle – solve the position!","es":"{n} te envía un problema de ajedrez","fr":"{n} t’envoie un problème d’échecs","pt":"{n} enviou-lhe um problema de xadrez","zh":"{n} 给你发送了一道国际象棋谜题","ru":"{n} прислал(а) тебе шахматную задачу","nl":"{n} heeft je een schaakpuzzel gestuurd – los de stelling op!","it":"{n} ti ha inviato un problema di scacchi – risolvi la posizione!","pl":"{n} wysłał ci zadanie szachowe – rozwiąż pozycję!","ja":"{n}からチェスパズルが届きました。局面を解いてください！"},"pz.n.solved":{"de":"{n} hat dein Schachrätsel gelöst ✓","en":"{n} solved your chess puzzle ✓","es":"{n} resolvió tu problema ✓","fr":"{n} a résolu ton problème ✓","pt":"{n} resolveu o seu problema ✓","zh":"{n} 解出了你的谜题 ✓","ru":"{n} решил(а) твою задачу ✓","nl":"{n} heeft je schaakpuzzel opgelost ✓","it":"{n} ha risolto il tuo problema di scacchi ✓","pl":"{n} rozwiązał twoje zadanie szachowe ✓","ja":"{n}があなたのチェスパズルを解きました ✓"},"pz.n.failed":{"de":"{n} hat sich an deinem Schachrätsel die Zähne ausgebissen","en":"{n} couldn’t crack your chess puzzle","es":"{n} no pudo resolver tu problema","fr":"{n} n’a pas résolu ton problème","pt":"{n} não resolveu o seu problema","zh":"{n} 没能解出你的谜题","ru":"{n} не справился(ась) с твоей задачей","nl":"{n} kreeg je schaakpuzzel niet gekraakt","it":"{n} non è riuscito a risolvere il tuo problema di scacchi","pl":"{n} nie rozgryzł twojego zadania szachowego","ja":"{n}はあなたのチェスパズルを解けませんでした"},"mt.card.title":{"de":"Schach: {w} – {b}","en":"Chess: {w} – {b}","es":"Ajedrez: {w} – {b}","fr":"Échecs : {w} – {b}","pt":"Xadrez: {w} – {b}","zh":"国际象棋：{w} – {b}","ru":"Шахматы: {w} – {b}","nl":"Schaak: {w} – {b}","it":"Scacchi: {w} – {b}","pl":"Szachy: {w} – {b}","ja":"チェス：{w} – {b}"},"mt.card.private":{"de":"Fernschach-Partie – nur für die beiden Spieler sichtbar","en":"Correspondence game – visible to both players only","es":"Partida por correspondencia: solo visible para los dos jugadores","fr":"Partie par correspondance – visible uniquement par les deux joueurs","pt":"Partida por correspondência – visível só para os dois jogadores","zh":"通信棋对局——仅对局双方可见","ru":"Партия по переписке — видна только игрокам","nl":"Correspondentiepartij – alleen zichtbaar voor beide spelers","it":"Partita per corrispondenza – visibile solo ai due giocatori","pl":"Partia korespondencyjna – widoczna tylko dla obu graczy","ja":"通信対局。対局者の2人だけに表示されます"},"mt.card.you":{"de":"Du bist am Zug","en":"Your move","es":"Te toca","fr":"À toi de jouer","pt":"Sua vez","zh":"轮到你走","ru":"Твой ход","nl":"Jij bent aan zet","it":"Tocca a te","pl":"Twój ruch","ja":"あなたの手番"},"mt.card.them":{"de":"{n} ist am Zug","en":"{n} to move","es":"Le toca a {n}","fr":"Au tour de {n}","pt":"Vez de {n}","zh":"轮到 {n} 走","ru":"Ход за {n}","nl":"{n} aan zet","it":"Tocca a {n}","pl":"Ruch: {n}","ja":"{n}の手番"},"mt.card.move":{"de":"Zug {n}","en":"Move {n}","es":"Jugada {n}","fr":"Coup {n}","pt":"Lance {n}","zh":"第 {n} 步","ru":"Ход {n}","nl":"Zet {n}","it":"Mossa {n}","pl":"Ruch {n}","ja":"{n}手目"},"mt.card.over":{"de":"Partie beendet: {r}","en":"Game over: {r}","es":"Partida terminada: {r}","fr":"Partie terminée : {r}","pt":"Partida encerrada: {r}","zh":"对局结束：{r}","ru":"Партия окончена: {r}","nl":"Partij afgelopen: {r}","it":"Partita finita: {r}","pl":"Koniec partii: {r}","ja":"対局終了：{r}"},"menu.sync":{"de":"Auswertung & Lichess-Abgleich","en":"Analysis & Lichess sync","es":"Análisis y sincronización con Lichess","fr":"Analyse & synchro Lichess","pt":"Análise e sincronização com Lichess","zh":"分析与 Lichess 同步","ru":"Анализ и синхронизация с Lichess","nl":"Analyse & Lichess-synchronisatie","it":"Analisi & sincronizzazione Lichess","pl":"Analiza & synchronizacja z Lichess","ja":"解析とLichess同期"},"sync.hint":{"de":"Woraus der Trainer deine Werte berechnet und wie weit die Auswertung deiner Partien ist.","en":"What your coach bases your scores on, and how far the analysis of your games has got.","es":"En qué se basa tu entrenador y cuánto ha avanzado el análisis de tus partidas.","fr":"Sur quoi se base ton entraîneur et où en est l’analyse de tes parties.","pt":"No que o treinador se baseia e quanto da análise das suas partidas já foi feito.","zh":"教练依据哪些数据计算你的数值，以及对局分析的进度。","ru":"На чём основаны оценки тренера и насколько продвинулся анализ твоих партий.","nl":"Waar je trainer je scores op baseert en hoe ver de analyse van je partijen is.","it":"Su cosa si basa il tuo allenatore per i punteggi e a che punto è l’analisi delle tue partite.","pl":"Na czym trener opiera twoje oceny i jak daleko zaszła analiza twoich partii.","ja":"コーチが評価の根拠にしているものと、対局解析の進み具合。"},"menu.zen":{"de":"Zen-Knopf am Brett zeigen","en":"Show zen button at the board","es":"Mostrar botón zen junto al tablero","fr":"Afficher le bouton zen près de l’échiquier","pt":"Mostrar botão zen no tabuleiro","zh":"在棋盘旁显示专注按钮","ru":"Показывать кнопку дзен у доски","nl":"Zen-knop bij het bord tonen","it":"Mostra il pulsante zen vicino alla scacchiera","pl":"Pokaż przycisk zen przy szachownicy","ja":"盤の横に禅ボタンを表示"},"menu.hjlock":{"de":"Gegner & Trainer über die Reise freischalten","en":"Unlock opponents & coaches through the journey","es":"Desbloquear rivales y entrenadores con el viaje","fr":"Débloquer adversaires et entraîneurs via la quête","pt":"Desbloquear rivais e treinadores pela jornada","zh":"通过旅程解锁对手和教练","ru":"Открывать соперников и тренеров по ходу пути","nl":"Tegenstanders & trainers via de reis vrijspelen","it":"Sblocca avversari & allenatori con il viaggio","pl":"Odblokowuj przeciwników & trenerów przez podróż","ja":"対戦相手とコーチを旅で解放する"},"zen.more":{"de":"··· Tipp & mehr","en":"··· Hint & more","es":"··· Pista y más","fr":"··· Indice et plus","pt":"··· Dica e mais","zh":"··· 提示与更多","ru":"··· Подсказка и ещё","nl":"··· Hint & meer","it":"··· Aiuto & altro","pl":"··· Podpowiedź & więcej","ja":"··· ヒントなど"},"zen.less":{"de":"Weniger anzeigen","en":"Show less","es":"Mostrar menos","fr":"Afficher moins","pt":"Mostrar menos","zh":"收起","ru":"Свернуть","nl":"Minder tonen","it":"Mostra meno","pl":"Pokaż mniej","ja":"表示を減らす"},"zen.exit":{"de":"Nochmal tippen zum Beenden","en":"Tap again to exit","es":"Toca otra vez para salir","fr":"Touche encore pour quitter","pt":"Toque de novo para sair","zh":"再点一次退出","ru":"Нажми ещё раз для выхода","nl":"Tik nog eens om te stoppen","it":"Tocca di nuovo per uscire","pl":"Dotknij ponownie, aby wyjść","ja":"もう一度タップで終了"},"srs.new":{"de":"neu","en":"new","es":"nueva","fr":"nouvelle","pt":"nova","zh":"新","ru":"новая","nl":"nieuw","it":"nuovo","pl":"nowe","ja":"新規"},"srs.due":{"de":"heute fällig","en":"due today","es":"toca hoy","fr":"à revoir aujourd’hui","pt":"para hoje","zh":"今天复习","ru":"повторить сегодня","nl":"vandaag aan de beurt","it":"da fare oggi","pl":"na dziś","ja":"今日が復習日"},"srs.in":{"de":"wieder in {n} Tagen","en":"again in {n} days","es":"otra vez en {n} días","fr":"à revoir dans {n} jours","pt":"de novo em {n} dias","zh":"{n} 天后复习","ru":"снова через {n} дн.","nl":"opnieuw over {n} dagen","it":"di nuovo tra {n} giorni","pl":"ponownie za {n} dni","ja":"{n}日後にもう一度"},"srs.today":{"de":"heute {n} zur Wiederholung fällig","en":"{n} due for review today","es":"{n} para repasar hoy","fr":"{n} à revoir aujourd’hui","pt":"{n} para revisar hoje","zh":"今天有 {n} 个待复习","ru":"сегодня повторить: {n}","nl":"{n} vandaag te herhalen","it":"{n} da ripassare oggi","pl":"do powtórki dziś: {n}","ja":"今日の復習：{n}"},"srs.none":{"de":"heute nichts fällig","en":"nothing due today","es":"nada pendiente hoy","fr":"rien à revoir aujourd’hui","pt":"nada para hoje","zh":"今天无需复习","ru":"сегодня повторять нечего","nl":"vandaag niets te doen","it":"niente da fare oggi","pl":"dziś nic do zrobienia","ja":"今日は復習なし"},"srs.tom":{"de":"morgen wieder","en":"again tomorrow","es":"otra vez mañana","fr":"à revoir demain","pt":"de novo amanhã","zh":"明天复习","ru":"снова завтра","nl":"morgen opnieuw","it":"di nuovo domani","pl":"ponownie jutro","ja":"明日もう一度"},"var.lbl":{"de":"Eigene Variante ({n})","en":"Your variation ({n})","es":"Tu variante ({n})","fr":"Ta variante ({n})","pt":"Sua variante ({n})","zh":"自己的变着（{n}）","ru":"Свой вариант ({n})","nl":"Jouw variant ({n})","it":"La tua variante ({n})","pl":"Twój wariant ({n})","ja":"あなたの変化（{n}）"},"var.title":{"de":"Eigene Variante","en":"Your variation","es":"Tu variante","fr":"Ta variante","pt":"Sua variante","zh":"自己的变着","ru":"Свой вариант","nl":"Jouw variant","it":"La tua variante","pl":"Twój wariant","ja":"あなたの変化"},"var.calc":{"de":"Stockfish rechnet …","en":"Stockfish is thinking …","es":"Stockfish calcula …","fr":"Stockfish calcule …","pt":"Stockfish calcula …","zh":"Stockfish 计算中…","ru":"Stockfish считает …","nl":"Stockfish denkt na …","it":"Stockfish sta pensando …","pl":"Stockfish myśli …","ja":"Stockfishが考えています…"},"var.eval":{"de":"Bewertung aus deiner Sicht: {v}","en":"Evaluation for you: {v}","es":"Evaluación para ti: {v}","fr":"Évaluation pour toi : {v}","pt":"Avaliação para você: {v}","zh":"对你的评估：{v}","ru":"Оценка для тебя: {v}","nl":"Beoordeling voor jou: {v}","it":"Valutazione per te: {v}","pl":"Ocena dla ciebie: {v}","ja":"あなたから見た評価：{v}"},"var.best":{"de":"bester Zug: {m}","en":"best move: {m}","es":"mejor jugada: {m}","fr":"meilleur coup : {m}","pt":"melhor lance: {m}","zh":"最佳着法：{m}","ru":"лучший ход: {m}","nl":"beste zet: {m}","it":"mossa migliore: {m}","pl":"najlepszy ruch: {m}","ja":"最善手：{m}"},"var.undo":{"de":"Zug zurück","en":"Undo move","es":"Deshacer","fr":"Annuler le coup","pt":"Desfazer","zh":"悔一步","ru":"Отменить ход","nl":"Zet terugnemen","it":"Annulla mossa","pl":"Cofnij ruch","ja":"手を戻す"},"var.back":{"de":"Zurück zur Partie","en":"Back to the game","es":"Volver a la partida","fr":"Retour à la partie","pt":"Voltar à partida","zh":"回到对局","ru":"Назад к партии","nl":"Terug naar de partij","it":"Torna alla partita","pl":"Wróć do partii","ja":"対局に戻る"},"prog.head":{"de":"Dein Verlauf","en":"Your progress","es":"Tu progreso","fr":"Ta progression","pt":"Seu progresso","zh":"你的进步","ru":"Твой прогресс","nl":"Jouw voortgang","it":"I tuoi progressi","pl":"Twoje postępy","ja":"あなたの上達"},"prog.acc":{"de":"Genauigkeit pro Woche","en":"Accuracy per week","es":"Precisión por semana","fr":"Précision par semaine","pt":"Precisão por semana","zh":"每周准确率","ru":"Точность за неделю","nl":"Nauwkeurigheid per week","it":"Precisione per settimana","pl":"Dokładność tygodniowo","ja":"週ごとの正確さ"},"prog.tac":{"de":"Taktik-Wertung","en":"Puzzle rating","es":"Puntuación de problemas","fr":"Classement problèmes","pt":"Rating de problemas","zh":"战术等级分","ru":"Рейтинг задач","nl":"Puzzelrating","it":"Punteggio problemi","pl":"Ranking zadań","ja":"パズルレーティング"},"prog.none":{"de":"Der Verlauf erscheint, sobald Partien aus mindestens zwei Wochen ausgewertet sind oder du an zwei Tagen Taktik gelöst hast.","en":"Your progress appears once games from at least two weeks are analysed or you have solved puzzles on two days.","es":"El progreso aparece cuando haya partidas analizadas de al menos dos semanas o problemas resueltos en dos días.","fr":"La progression apparaît dès que des parties d’au moins deux semaines sont analysées ou que tu as résolu des problèmes sur deux jours.","pt":"O progresso aparece quando houver partidas analisadas de pelo menos duas semanas ou problemas resolvidos em dois dias.","zh":"当至少两周的对局已分析或你在两天内做过战术题后，这里会显示进步曲线。","ru":"Прогресс появится, когда будут проанализированы партии хотя бы за две недели или ты решишь задачи в два разных дня.","nl":"Je voortgang verschijnt zodra partijen uit minstens twee weken geanalyseerd zijn of je op twee dagen puzzels hebt opgelost.","it":"I tuoi progressi appaiono quando sono analizzate partite di almeno due settimane o hai risolto problemi in due giorni diversi.","pl":"Twoje postępy pojawią się, gdy przeanalizowane będą partie z co najmniej dwóch tygodni albo rozwiążesz zadania w dwa różne dni.","ja":"2週間分以上の対局が解析されるか、2日以上パズルを解くと、上達の記録が表示されます。"},"ng.title":{"de":"Neue Partie","en":"New game","es":"Nueva partida","fr":"Nouvelle partie","pt":"Nova partida","zh":"新对局","ru":"Новая партия","nl":"Nieuwe partij","it":"Nuova partita","pl":"Nowa partia","ja":"新しい対局"},"ng.color":{"de":"Deine Farbe","en":"Your colour","es":"Tu color","fr":"Ta couleur","pt":"Sua cor","zh":"你的颜色","ru":"Твой цвет","nl":"Jouw kleur","it":"Il tuo colore","pl":"Twój kolor","ja":"あなたの色"},"ng.time":{"de":"Bedenkzeit","en":"Time control","es":"Ritmo de juego","fr":"Cadence","pt":"Ritmo","zh":"用时","ru":"Контроль времени","nl":"Bedenktijd","it":"Tempo di riflessione","pl":"Tempo gry","ja":"持ち時間"},"ng.go":{"de":"Los geht’s","en":"Let’s go","es":"¡Vamos!","fr":"C’est parti","pt":"Vamos lá","zh":"开始","ru":"Начать","nl":"Starten","it":"Si comincia","pl":"Zaczynamy","ja":"始める"},"ng.vs":{"de":"Neue Partie gegen {n}","en":"New game vs {n}","es":"Nueva partida contra {n}","fr":"Nouvelle partie contre {n}","pt":"Nova partida contra {n}","zh":"与 {n} 的新对局","ru":"Новая партия против {n}","nl":"Nieuwe partij tegen {n}","it":"Nuova partita contro {n}","pl":"Nowa partia z {n}","ja":"{n}と新しい対局"},"ng.corr":{"de":"Fernschach läuft ohne Uhr – jeder zieht, wann er Zeit hat.","en":"Correspondence chess has no clock – everyone moves when they have time.","es":"El ajedrez por correspondencia no tiene reloj: cada uno juega cuando puede.","fr":"La partie par correspondance n’a pas de pendule – chacun joue quand il a le temps.","pt":"Xadrez por correspondência não tem relógio – cada um joga quando puder.","zh":"通信棋不计时——有空时再走即可。","ru":"Игра по переписке без часов — каждый ходит, когда есть время.","nl":"Correspondentieschaak heeft geen klok – iedereen zet wanneer hij tijd heeft.","it":"Gli scacchi per corrispondenza non hanno orologio – ognuno muove quando ha tempo.","pl":"Szachy korespondencyjne nie mają zegara – każdy gra, kiedy ma czas.","ja":"通信チェスには時計がありません。各自、時間があるときに指します。"}}};
/* iPhone-Safari: die Adressleiste schwebt unten über der Seite – dort Platz lassen (nicht als Web-App vom Home-Bildschirm) */
try{if(/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('iosbar')}catch(e){stErr(e)}
const LANG=(()=>{const u=ls.get('ot-lang','');if(u&&L10N.langs.includes(u))return u;const n=String((window.__NC&&window.__NC.lang)||navigator.language||'de').slice(0,2).toLowerCase();return L10N.langs.includes(n)?n:'en'})();
let L10O={};try{L10O=JSON.parse(ls.get('ot-l10o','{}'))||{}}catch(e){stErr(e)}
function T(k,v){const o=L10O[LANG],r=L10N.t[k];let s=(o&&o[k])||(r&&(r[LANG]||r.en||r.de))||k;if(v)s=s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!=null?v[x]:m);return s}
const NF=v=>Number(v).toLocaleString(LANG=='zh'?'zh-CN':LANG,{minimumFractionDigits:1,maximumFractionDigits:1});
function applyT(root){(root||document).querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=T(e.dataset.i18n)})}
const PL=(()=>{const a=T('piece.letters').split(/\s+/);return a.length==5?{K:a[0],Q:a[1],R:a[2],B:a[3],N:a[4]}:{K:'K',Q:'D',R:'T',B:'L',N:'S'}})();
const de=s=>s.replace(/[NBRQK]/g,c=>PL[c]);
/* Übersetzung der übrigen deutschen Texte: Wörterbuch l10n/ui.csv (deutscher Text → Sprache), per Datei ui-<lang>.json nachgeladen.
   Wirkt nur auf das, was im Dokument steht (Textknoten, title/placeholder/aria-label) – die Programmlogik bleibt unberührt. */
const TRX={ex:new Map(),raw:new Map(),pats:[],on:false};
(function(){if(LANG=='de')return;let d=null;try{const b=(window.__NC&&window.__NC.sf)?window.__NC.sf.replace(/[^/]*$/,''):'';const x=new XMLHttpRequest();x.open('GET',b+'ui-'+LANG+'.js?v=5515437965',false);x.send();if(x.status==200)d=JSON.parse(x.responseText)}catch(e){stErr(e,'ui-'+LANG)}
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

/* Repertoire */
const REP=[["e4","Italienisch (Giuoco Piano)","w"],["e4","Sizilianisch (Najdorf)","w"],["e4","Spanisch (Ruy Lopez)","b"],["d4","Damengambit abgelehnt","b"]].map(([k,n,s])=>{const w=DATA.findIndex(d=>d.key==k);const i=DATA[w].lines.findIndex(x=>x.name==n);return{w,i,side:s,line:DATA[w].lines[i]}});
$('rep').innerHTML=`<optgroup label="Mein Repertoire">`+REP.map((r,i)=>`<option value="${i}">${r.side=='w'?'♔':'♚'} ${r.line.vs[0]} vs. ${r.line.vs[1]}</option>`).join('')+`</optgroup><option value="custom">✎ Individuell – Eröffnung aus dem Katalog wählen</option>`;

/* Zustand */
let BOOT=true,W=0,line=REP[0].line,ply=0,flip=false,mode='learn',side='w',sel=null,errs=0,hintSq=null,errSq=null,busy=false,openG={},view='auto';
let game=null,book=true,thinking=false,pendingPromo=null,popOn=ls.get('ot-pop','1')!='0',popShown=false,worker=null,reqId=0;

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
  return `<div class="grp ${op?'open':''}"><button class="gh" data-g="${gi}"><span class="ar">${n?'›':''}</span>${miniBoard(g.items[0][0].fen[2],false,g.items[0][0].uci[1])}<span class="mv">1…${de(g.first)}</span><span class="bar"><i style="width:${g.pct/mx*100}%"></i></span><span class="pct">${fmt(g.pct)}</span></button>`+
  g.items.map(([l,i],k)=>{const sp=showPly(l);return `<button class="op ${k?'more':''} ${line===l?'on':''}" data-i="${i}">${miniBoard(l.fen[sp],false,l.uci[sp-1])}<span class="optx"><b>${l.name}</b><span>${l.desc}</span></span></button>`}).join('')+
  (n&&!op?`<button class="morelbl" data-g="${gi}">+ ${n} weitere</button>`:'')+`</div>`}).join('')+(gs.length>TOPB?`<button class="moreb" id="moreb">${allB?'Weniger Antworten zeigen':`Weitere Antworten von Schwarz (${gs.length-TOPB})`}</button>`:'');
 if($('moreb'))$('moreb').onclick=()=>{allB=!allB;renderBlack()};
 $('black').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g;openG[g]=!openG[g];renderBlack()});
 $('black').querySelectorAll('.op').forEach(b=>b.onclick=()=>guard(()=>{setLine(DATA[W].lines[+b.dataset.i]);ls.set('ot-pick',DATA[W].key+'|'+DATA[W].lines[+b.dataset.i].name);pickOpen(false);renderBlack();repLabel();window.scrollTo({top:0,behavior:'smooth'})}));
}
function repLabel(){renderRepList();const o=$('rep').querySelector('option[value=custom]');if(o)o.textContent=view=='man'?'✎ Individuell: '+line.name:'✎ Individuell – Eröffnung aus dem Katalog wählen'}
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
function vwOwn(){return mode=='learn'||mode=='game'||(mode=='prep'&&PR.mode=='explore'&&!PR.drill)||(mode=='tactic'&&TC.vh&&(TC.state=='solved'||TC.state=='show'))}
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
 if(mode=='learn'){ply=d=='f'?0:d=='l'?line.san.length:Math.max(0,Math.min(line.san.length,ply+d));draw();return}
 if(mode=='game'){gnav(i=>d=='f'?0:d=='l'?GV.san.length:i+d);return}
 if(mode=='prep'&&PR.mode=='explore'&&!PR.drill){if(d=='f'){while(PR.g.history().length){const m=PR.g.undo();PR.redo.push(m)}}else if(d=='l'){while(PR.redo.length)PR.g.move(PR.redo.pop())}else prepNav(d);sel=null;draw();return}
 if(mode=='tactic'&&vwOwn()){tacStop();tacView(d=='f'?0:d=='l'?TC.vh.length:TC.vi+d);return}
 const g=vwG();if(!g)return;const n=vwLen(g),cur=vwCur();vwSet(d=='f'?0:d=='l'?n:cur+d)}
function navUi(){const nv=$('nav');if(!nv)return;const show=!['idle'].includes(mode)&&!!(vwOwn()||vwG());
 nv.classList.toggle('trk',mode=='learn'||mode=='game');
 let k,n,san;
 if(mode=='learn'){k=ply;n=line.san.length;san=line.san}else if(mode=='game'){k=GV.i;n=GV.san.length;san=GV.san}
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
function cgRender(el,o){if(!el||typeof Chessground!='function')return;
 let cg=el.__cg;
 if(!cg||!el.contains(cg.__w)){el.innerHTML='';el.classList.add('cgb');const w=document.createElement('div');w.className='cg-wrap';el.appendChild(w);
  cg=el.__cg=Chessground(w,{coordinates:true,animation:{enabled:!REDUCED,duration:200},highlight:{lastMove:true,check:true},draggable:{enabled:true,showGhost:true,distance:4},premovable:{enabled:false},drawable:{enabled:false,visible:false},addPieceZIndex:false,
   movable:{free:false,showDests:true,events:{after:(a,b)=>{if(el.__cgLast!==b)cgRun(el,b,true)}}},events:{select:k=>{el.__cgLast=k;cgRun(el,k)}}});
  cg.__w=w;const clr=()=>{try{cg.state.dom.bounds.clear()}catch(e){stErr(e)}};['touchstart','mousedown','pointerdown'].forEach(t=>el.addEventListener(t,clr,{capture:true,passive:true}));
  const fl=()=>setTimeout(()=>{if(el.__cgPend&&!el.__cgQ)cgSync(el)},60);['pointerup','touchend','mouseup'].forEach(t=>document.addEventListener(t,fl,true))}
 const full=cgFull(o.fen,o.turn),place=full.split(' ')[0],I=cgInfo(full),turn=full.split(' ')[1]=='b'?'black':'white',prev=el.__cgFen;
 const hl=new Map();Object.entries(o.marks||{}).forEach(([k,v])=>{if(v)hl.set(k,v)});
 const last=o.last?(typeof o.last=='string'?[o.last.slice(0,2),o.last.slice(2,4)]:[o.last.from||o.last[0],o.last.to||o.last[1]]):undefined;
 const can=!!o.onTap&&o.move!==false;
 el.__cgCfg={fen:place,orientation:o.flip?'black':'white',turnColor:turn,check:I.check,lastMove:last,selected:o.sel||undefined,highlight:{custom:hl},movable:{color:can?turn:undefined,dests:can?I.d:new Map()}};
 el.__cgTap=o.onTap||null;el.__cgB=parse(place);el.__cgFlip=!!o.flip;el.__cgFen=place;el.__cgLast=null;
 const key=[place,o.flip?1:0,last?last.join(''):'',o.sel||'',[...hl].join(),turn,can?1:0].join('|');
 if(cg.state.draggable.current)el.__cgPend=1;else if(key!==el.__cgKey||el.__cgPend||cg.getFen()!==place){el.__cgPend=0;cg.set(el.__cgCfg)}el.__cgKey=key;
 let bl=el.querySelector(':scope>.cgbadges');const bd=o.badges||{};
 if(Object.keys(bd).length){if(!bl){bl=document.createElement('div');bl.className='cgbadges';el.appendChild(bl)}
  bl.innerHTML=Object.entries(bd).map(([k,h])=>{const f=k.charCodeAt(0)-97,r=+k[1]-1,x=o.flip?7-f:f,y=o.flip?r:7-r;return`<span style="left:${x*12.5}%;top:${y*12.5}%">${h}</span>`}).join('')}else if(bl)bl.innerHTML='';
 if(prev!==place&&el.__fxCb)try{el.__fxCb()}catch(e){stErr(e)}}
function curFullFen(){try{if(vwOk())return VW.fens[VW.k];if(EXTM.includes(mode))return extG().fen();if(mode=='game')return gCur();if(mode=='play'&&game)return game.fen()}catch(e){stErr(e)}return cgFull(curFen(),ply%2?'b':'w')}
function parse(f){const B={};f.split('/').forEach((row,ri)=>{let c=0;for(const ch of row){if(/\d/.test(ch))c+=+ch;else{B[sqn(c,7-ri)]=ch;c++}}});return B}
/* Reise: „einmal mit Erklärung durchspielen“ zählt, sobald das Ende der Variante erreicht ist */
let hjLearnKey=null;function hjLearnEnd(){try{if(mode!='learn'||!line||ply<line.san.length)return;const st=hjMis('line');if(!st||st.task.mode!='learn')return;const k=st.k+'|'+line.name;if(hjLearnKey==k)return;hjLearnKey=k;hjCount('line')}catch(e){stErr(e)}}
function draw(){setTimeout(hjLearnEnd,0);
 try{if(TS.mode=='play'&&!TS.busy&&!$('tsheet').classList.contains('hide')&&view=='spiel')setTimeout(renderTrainer,0)}catch(e){stErr(e)}
 const B=parse(curFen()),last=lastMove();let targets={};
 const mk={};if(hintSq)mk[hintSq]='hint';if(errSq)mk[errSq]='err';
 cgRender($('board'),{fen:curFullFen(),flip,last,sel,marks:mk,onTap:n=>tap(n,parse(curFen()))});if(!$('otrack').dataset.init){$('otrack').dataset.init=1;$('otrack').onclick=e=>{if(mode!='learn')return;const r=$('otrack').getBoundingClientRect();ply=Math.max(0,Math.min(line.san.length,Math.round((e.clientX-r.left)/r.width*line.san.length)));draw()}}
 animate(B);
 ['bp','bn'].forEach(id=>$(id).disabled=mode!='learn'&&mode!='prep'&&!(mode=='game'&&GV.sub=='review'&&GV.loaded));if(mode=='prep'){$('bp').disabled=PR.mode!='explore'||!PR.g.history().length;$('bn').disabled=PR.mode!='explore'||!PR.redo.length}
 const n=line.san.length;
 if(mode=='game')$('stat').textContent=GV.loaded?(GV.sub=='review'?`Halbzug ${GV.i} von ${GV.san.length}`:''):'';
 else if(mode=='learn'||EXTM.includes(mode))$('stat').textContent='';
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
 renderMoves();chap();pop();overlay();$('pgn').value=pgn();
}
function renderMoves(){/* Zugliste steckt im Lernkapitel */}

/* ---------- Lernkapitel ---------- */
function bookPly(){if(mode=='play'&&game)return book?game.history().length:-1;return ply}
function chap(){
 const c=line.ch,el=$('chap');if(!c){el.innerHTML='';return}
 const bp=bookPly();
 el.innerHTML=`<p>${c.intro}</p>`+c.m.map((x,i)=>{const hid=(mode=='drill'&&i>=ply)||(mode=='play'&&(bp<0?false:i>=bp));
  return `<div class="st ${i+1==bp?'cur':''} ${hid?'hid':''}" data-p="${i+1}"><div class="mvx"><b>${Math.floor(i/2)+1}${i%2?'…':'.'} ${de(line.san[i])}</b><small>${i%2?'Schwarz':'Weiß'}</small></div><div class="tx">${x}</div></div>`}).join('')+
  `<p style="margin:14px 0 4px;font-weight:600">Merksätze</p><ul class="merk">${c.merk.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 el.querySelectorAll('.st').forEach(s=>s.onclick=()=>{if(mode!='learn')return;ply=+s.dataset.p;draw();window.scrollTo({top:0,behavior:'smooth'})});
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
const COL={a:'#c0392b',p:'#2f7d4f',l:'#6b6b6b',x:'#c0392b',b:'#2f7d4f'};
function xy(s){const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(flip?7-f:f)+.5,(flip?r:7-r)+.5]}
function overlay(){
 let sv=$('ov'),gm=mode=='game',i=(!gm&&!EXTM.includes(mode)&&line.ann&&!(mode=='play'&&!book))?bookPly()-1:-1,items=EXTM.includes(mode)?extArrows():gm?(arrowsOn?gOverlayItems():[]):((arrowsOn&&i>=0&&line.ann[i])||[]);
 if(mode=='play'&&view=='spiel'){try{items=coachOn()?CO.arrows:[]}catch(e){items=[]}}
 $('legend').classList.toggle('hide',gm||EXTM.includes(mode)||!items.length||(mode=='play'&&view=='spiel'));$('glegend').classList.toggle('hide',!gm||!items.length);
 $('arrows').textContent=arrowsOn?'Pfeile aus':'Pfeile an';$('arrows').classList.toggle('hide',!line.ann);
 if(!items.length){sv.innerHTML='';return}
 let h='<defs>'+Object.entries(COL).map(([k,c])=>`<marker id="m${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')+'</defs>';
 items.forEach(([k,v,w])=>{
  if(k=='k'){const[x,y]=xy(v);h+=`<circle cx="${x}" cy="${y}" r=".42" fill="none" stroke="#e0a030" stroke-width=".07" opacity=".9"/>`;return}
  const[x1,y1]=xy(v.slice(0,2)),[x2,y2]=xy(v.slice(2,4)),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),e=.3;
  const ex=x2-dx/L*e,ey=y2-dy/L*e;
  h+=`<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${COL[k]}" stroke-width="${w||.13}" stroke-linecap="round" opacity="${k=='l'?.7:.8}" ${k=='l'?'stroke-dasharray=".22 .16"':''} marker-end="url(#m${k})"/>`});
 sv.innerHTML=h;
}
$('arrows').onclick=()=>{arrowsOn=!arrowsOn;ls.set('ot-arrows',arrowsOn?'1':'0');overlay()};

/* ---------- Popup ---------- */
const NMV={k:null,on:false};
function pop(){
 const c=line.ch,i=bookPly()-1;let num='',lb='',sd='',tx='';
 if(mode=='game')return;
 if(EXTM.includes(mode)){extCard();return}
 if(view=='spiel'){const c=curChar(),h=game?game.history():[],ul=game?game.history({verbose:true}).map(m=>m.from+m.to):[];
  if(!chosen()){$('otitle').textContent='Spielen';$('oprogtx').textContent='';$('otrack').innerHTML='';$('onum').textContent='';$('olabel').textContent='Gegner wählen';$('oside').textContent='';$('otext').innerHTML='Tipp auf „Gegner wählen“ – dann geht es los.';return}
  $('otitle').textContent=`${c.e} Gegen ${c.n} (≈ ${c.elo})`;$('oprogtx').textContent='';$('otrack').innerHTML='';
  const over=game&&(game.game_over()||PG.over),myT=game&&!over&&game.turn()==side&&!thinking;
  const stl=over?`<span class="obst">${esc(PG.over?(PG.over.why=='resign'?'Partie aufgegeben':PG.over.why=='time'?(PG.over.res==(side=='w'?'1-0':'0-1')?'Zeit – gewonnen':'Zeit abgelaufen – verloren'):'Remis vereinbart'):game.in_checkmate()?(game.turn()==side?'Matt – verloren':'Matt – gewonnen'):'Remis')}</span>`:thinking?`<span class="obst">${esc(c.n)} überlegt …</span>`:myT?'<span class="obst me">● Du bist am Zug</span>':game&&!over&&game.turn()!=side?`<span class="obst">${esc(c.n)} ist am Zug</span>`:'';
  let num='',lb,sd='',tx;
  const ob=t=>!t&&!stl?'':`<div class="obub"><span class="obav"${hjAv(c.id)}>${c.e}</span><div class="obtx"><b>${esc(c.n)}</b>${t?`<p class="clamp">${t}</p>`:''}${stl}</div></div>`;
  lb=`Du spielst ${side=='w'?'Weiß':'Schwarz'}`;sd=h.length?'Zug '+Math.ceil(h.length/2):'';const ckh=ckHtml();
  if(!h.length){tx=ob(SP.say?esc(SP.say):'')}
  else{const op=detectOpening(START_FEN,ul,{});tx=(op?`<small>Eröffnung: ${op.line.name}${op.dev!==null||op.len<op.line.uci.length&&op.len<ul.length?' (verlassen)':''}</small>`:'')+ob(SP.say?esc(SP.say):'')}
  $('onum').textContent=num;$('olabel').textContent=lb;if(ckh)$('oside').innerHTML=ckh;else $('oside').textContent=sd;$('otext').innerHTML=tx;return}
 if(mode=='play'&&!book){lb='Freies Spiel';tx='Du hast die Hauptvariante verlassen. Jetzt gelten die Grundprinzipien: Zentrum, Figuren entwickeln, rochieren, keine Figur doppelt ziehen.'}
 else if(i<0){const d=DATA.find(d=>d.lines.includes(line));lb=d?`${d.label} ${d.name} → 1…${de(line.first)}`:line.name;tx=`${line.strat||''}`+(line.w?`<span class="oside"><b>♔ Weiß achtet auf:</b> ${line.w}</span>`:'')+(line.b?`<span class="oside"><b>♚ Schwarz achtet auf:</b> ${line.b}</span>`:'')+`<small class="ohint">${mode=='learn'?'Tippe ›, um Zug für Zug durchzugehen.':mode=='drill'?'Mach deinen Zug – die Erklärung erscheint danach.':'Spiel los.'}</small>`}
 else{num=`${Math.floor(i/2)+1}${i%2?'…':'.'}`;lb=de(line.san[i]);sd=i%2?'Schwarz':'Weiß';tx=c&&c.m[i]?c.m[i]:''}
 {const k=line.name+'|'+ply+'|'+mode;if(NMV.k!==k){NMV.k=k;NMV.on=false}}
 if(line.nm&&NMV.on)tx=line.nm.map(x=>x).join('<br><br>');
 const nmb=line.nm&&i<0?`<div class="cobtns"><button class="btn" data-nm="1">${NMV.on?'← Zurück zur Erklärung':'Woher kommt der Name?'}</button></div>`:'';
 if(coOnL()&&tx)tx=coBubHTML(tx,'',nmb);else if(tx)tx+=nmb;
 $('onum').textContent=num;$('olabel').textContent=lb;$('oside').textContent=sd;$('otext').innerHTML=tx;
 {const b=$('otext').querySelector('[data-nm]');if(b)b.onclick=e=>{e.stopPropagation();NMV.on=!NMV.on;pop()}}
 // Kopf + Fortschritt + Zeitleiste
 const n=line.san.length,cur=mode=='play'&&game?Math.min(game.history().length,n):ply;
 $('otitle').textContent=line.name;$('oprog').style.width=(n?cur/n*100:0)+'%';$('oprogtx').textContent=`${cur}/${n}`;
 $('otrack').innerHTML=`<i class="zline"></i><span class="zcur" style="left:${n?cur/n*100:0}%"></span>`;
}
const PG={over:null,drawAt:-99};
async function playResign(){if(!game||PG.over||thinking)return;const b=$('presign');if(b.dataset.sure!='1'){b.dataset.sure='1';b.textContent='Wirklich aufgeben?';setTimeout(()=>{b.dataset.sure='';b.textContent='Aufgeben'},3500);return}
 b.dataset.sure='';b.textContent='Aufgeben';reqId++;thinking=false;const c=curChar();PG.over={res:side=='w'?'0-1':'1-0',why:'resign'};SP.say=fillSay(pickOne(sayList(c,'win')),c,null);msg(`Aufgegeben – ${c.n} gewinnt.`,'bad');draw();try{fxScene('jubel')}catch(e){stErr(e)}try{setTimeout(coEnd,0)}catch(e){stErr(e)}}
async function playDraw(){if(!game||PG.over||thinking)return;const h=game.history().length,c=curChar();
 if(h-PG.drawAt<10){SP.say='Schon wieder? Wir spielen weiter.';draw();return}PG.drawAt=h;
 SP.say='Remis? Moment, ich schau mal …';draw();const f=game.fen();let e=null;try{e=await evalPos(f,400)}catch(x){}if(!game||game.fen()!=f||PG.over)return;
 const cp=e?(e.mate!=null&&e.mate!==0?(e.mate>0?10000:-10000):e.cp):0,bot=side=='w'?'b':'w',adv=bot=='w'?cp:-cp,ok=h>=20&&adv<=40;
 if(ok){PG.over={res:'1/2-1/2',why:'agreed'};SP.say=fillSay(pickOne(sayList(c,'draw')),c,null)||'Einverstanden – Remis.';msg('Remis vereinbart.');try{setTimeout(coEnd,0)}catch(x){}}
 else SP.say=h<20?'Remis? Wir haben doch gerade erst angefangen!':adv>200?'Remis? Nicht mit mir – ich stehe besser!':'Remis? Nein, ich spiele weiter.';
 draw()}
/* ---------- Modi ---------- */
function setMode(m,keepSide){
 PG.over=null;PG.drawAt=-99;ckReset();
 mode=m;reqId++;thinking=false;busy=false;ply=0;sel=null;errs=0;hintSq=errSq=null;pendingPromo=null;msg('');$('trace').textContent='';$('promo').classList.add('hide');$('confirm').classList.add('hide');
 $('mode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m==m));
 VW.k=null;
 $('colrow').classList.toggle('hide',m=='learn');$('drillrow').classList.toggle('hide',m!='drill');$('playrow').classList.toggle('hide',m!='play');
 $('rnd').classList.toggle('hide',view!='auto');
 $('col').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c==side));
 $('pgnhint').textContent=m=='play'?'Exportiert die gespielte Partie.':'Exportiert die Hauptvariante'+(line.ch?' mit Erklärung zu jedem Zug.':'.');
 if(m!='learn')flip=side=='b';
 game=null;book=true;
 if(m=='drill'){msg(side=='w'?'Du bist Weiß – mach den ersten Zug.':'Du bist Schwarz – Weiß zieht zuerst.');draw();if(side=='b'){busy=true;setTimeout(()=>{busy=false;autoDrill()},600)}return}
 if(m=='play'){
  if(!HAS_CHESS){msg('Spielmodus nicht verfügbar: Schachregeln konnten nicht geladen werden.','bad');setMode('learn');return}
  game=new Chess();if(view=='spiel'){try{coReset()}catch(e){stErr(e)}book=false;SP.said={};SP.react='';(SP.startMoves||[]).forEach(u=>game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}));SP.startMoves=null;const c0=curChar();SP.say=fillSay(pickOne(sayList(c0,'start')),c0,null);
   if(SP.resume){const R=SP.resume;SP.resume=null;try{R.m.forEach(u=>{if(!game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}))throw 0});if(R.ck&&CK.tc==R.tc){CK.t=R.ck;CK.n=game.history().length}SP.say=R.say||'';SP.resumed=1}catch(e){game=new Chess();SP.resumed=0}}else ls.set('ot-spsave','')}msg(view=='spiel'?'':side=='w'?'Du bist Weiß – du ziehst.':'Du bist Schwarz – der Computer beginnt.');try{fxClear()}catch(e){stErr(e)}if(view=='spiel'&&SP.resumed){SP.resumed=0;msg(`Partie fortgesetzt – Zug ${Math.ceil(game.history().length/2)}. Du bist ${side=='w'?'Weiß':'Schwarz'}.`,'ok')}if(view=='spiel'&&!chosen()){SP.say='';msg('Wähle oben deinen Gegner – dann kann es losgehen.')}draw();if(view=='spiel'&&chosen()&&SP.say&&!game.history().length)try{fxScene('start',SP.say)}catch(e){stErr(e)}if(game.turn()!=side&&!(view=='spiel'&&!chosen()))computer();else{try{coPrefetch()}catch(e){stErr(e)}}return}
 draw();
}
function msg(t,c){$('msg').textContent=t;$('msg').className='msg '+(c||'')}

/* ---------- Üben ---------- */
const myDrill=()=>mode=='drill'&&ply<line.san.length&&((ply%2==0)==(side=='w'));
function autoDrill(){if(mode!='drill')return;if(ply<line.san.length&&!myDrill()){ply++;draw()}if(ply>=line.san.length){if(!autoDrill.k||autoDrill.k!=line.name+ply+errs){autoDrill.k=line.name+ply+errs;coFly(errs==0?'begeistert':'stolz',(line.uci[ply-1]||'').slice(2,4),{text:errs==0?L2('Fehlerfrei durch!','Flawless!'):L2('Geschafft!','Done!')})}lineDone(errs==0);}if(ply>=line.san.length){let hs='';try{hs=hjTrainSay('line')}catch(e){stErr(e)}msg((errs==0?'Perfekt – ohne Fehler.':`Geschafft – Fehler: ${errs}.`)+(hs?' '+coach().n+': „'+hs+'“':''),'ok')}}

/* ---------- Spielen ---------- */
function bookMatches(){const h=game.history({verbose:true});return h.every((m,i)=>i<line.uci.length&&line.uci[i].slice(0,4)==m.from+m.to)}
function spSave(){try{if(view!='spiel'||mode!='play'||!game||!chosen())return;const h=game.history({verbose:true});if(!h.length||game.game_over()||PG.over){ls.set('ot-spsave','');return}
 ls.set('ot-spsave',JSON.stringify({c:SP.c,side,m:h.map(x=>x.from+x.to+(x.promotion||'')),ck:CK.t,tc:CK.tc,say:SP.say||'',ts:Date.now()}))}catch(e){stErr(e)}}
window.addEventListener('pagehide',()=>{try{spSave()}catch(e){stErr(e)}});document.addEventListener('visibilitychange',()=>{if(document.hidden)try{spSave()}catch(e){stErr(e)}});
function spLoad(){try{const R=JSON.parse(ls.get('ot-spsave','')||'null');if(!R||!R.m||!R.m.length||Date.now()-R.ts>14*864e5)return null;if(!allOpp().some(c=>c.id==R.c))return null;return R}catch(e){return null}}
function afterMove(){setTimeout(spSave,0);
 const wasBook=book;book=book&&bookMatches();
 if(wasBook&&!book)msg('Hauptvariante verlassen – ab jetzt spielt der Computer frei.');
 if(game.game_over()){thinking=false;try{ls.set('ot-spsave','')}catch(e){stErr(e)}if(view=='spiel')SP.say=endSay(curChar());draw();if(view=='spiel'&&game.in_checkmate())try{fxScene(game.turn()==side?'jubel':'matt')}catch(e){stErr(e)}endMsg();if(view=='spiel')setTimeout(coEnd,0);if(view=='spiel'&&SP.c=='schatten')shDebrief();return true}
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
 const avg=(2*(s.ok||0)+(s.retry||0))/s.pz;return{done,pz:s.pz,col:avg>=1.5?'#2f7d4f':avg>=0.75?'#d4a017':'#c0392b'}}
function chkOverlay(s){const r=pzScore(s);if(!r)return'';if(r.partial)return`<span class="pzp">${r.done}/${r.pz}</span>`;return`<div class="chk"><span style="background:${r.col}">✓</span></div>`}
function chkDot(s){const r=pzScore(s);if(!r)return`<span class="chkd" style="background:var(--line);color:var(--mute)" title="noch nicht gelöst">·</span>`;if(r.partial)return`<span class="chkd" style="background:var(--line);color:var(--mute)" title="${r.done}/${r.pz}">…</span>`;return`<span class="chkd" style="background:${r.col}">✓</span>`}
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
 try{const j=await api('/api/bots');SP.bots=j.bots;SP.engines=j.engines}catch(e){$('bmsg').textContent='Bots nicht verfügbar: '+e.message}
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
  j.games.forEach(g=>{const nm=(g.my_color=='w'?g.black:g.white)||'';const k=nm.split(' (≈')[0];(m[k]=m[k]||[]).push(g.summary)});SP.res=m;if(view=='spiel')renderChars()}catch(e){stErr(e)}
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
const TABS={trainer:['coach'],held:['held'],lernen:['auto','man','taktik','endspiel'],ueben:['game','gegner'],spielen:['spiel']};
const tabOf=v=>Object.keys(TABS).find(t=>TABS[t].includes(v))||'lernen';
const EXTM=['prep','tactic','endg','match'];
function extG(){return mode=='prep'?PR.g:mode=='tactic'?(TC.vg||TC.g):mode=='endg'?EG.g:mode=='match'?MT.g:null}
function subSel(){
 document.querySelectorAll('.lsub button').forEach(b=>b.classList.toggle('on',b.dataset.l==(view=='auto'||view=='man'?'open':view)));
 document.querySelectorAll('.usub button').forEach(b=>b.classList.toggle('on',b.dataset.u==view));
}
function goTab(t){let v;if(t=='trainer')v='coach';else if(t=='held')v='held';else if(t=='lernen'){v=ls.get('ot-lsub','open');if(v=='open')v=ls.get('ot-openmode','auto')=='man'?'man':'auto'}else if(t=='ueben')v=ls.get('ot-usub','game');else v='spiel';if(v!=view)guard(()=>setView(v))}
document.querySelectorAll('.lsub button').forEach(b=>b.onclick=()=>{let v=b.dataset.l;if(v=='taktik'){try{TC.own=null}catch(e){stErr(e)}}ls.set('ot-lsub',v);if(v=='open')v=ls.get('ot-openmode','auto')=='man'?'man':'auto';if(v!=view)guard(()=>setView(v))});
document.querySelectorAll('.usub button').forEach(b=>b.onclick=()=>{const v=b.dataset.u;ls.set('ot-usub',v);if(v!=view)guard(()=>setView(v))});
function infoBlocks(v){[...$('info').children].forEach(el=>{const vw=(el.dataset.vw||'auto man').split(' ');el.classList.toggle('hide',!vw.includes(v))})}
function extRow(a,b){$('preprow').classList.remove('hide');$('prepa').textContent=a;$('prepb').textContent=b;const sh=$('prepshare');if(sh){sh.classList.toggle('hide',!(mode=='tactic'&&window.__SERVER));sh.onclick=()=>{try{soShareOpen()}catch(e){stErr(e)}}}}
$('prepa').onclick=()=>{if(mode=='match')mtResign();else if(mode=='prep')prepA();else if(mode=='tactic')tacA();else if(mode=='endg')endA()};
$('prepb').onclick=()=>{if(mode=='match')mtCopy();else if(mode=='prep')prepB();else if(mode=='tactic')tacB();else if(mode=='endg')endB()};
function extEnter(m){mode=m;reqId++;thinking=false;busy=false;game=null;sel=null;hintSq=errSq=null;
 ['colrow','drillrow','playrow','promo','nav'].forEach(x=>$(x).classList.add('hide'));$('confirm').classList.add('hide');msg('');trace('')}
function extArrows(){return mode=='prep'?prepArrows():mode=='tactic'?tacArrows():mode=='endg'?endArrows():[]}
function extTap(n){if(mode=='match')return mtTap(n);if(mode=='prep')prepTap(n);else if(mode=='tactic')tacTap(n);else if(mode=='endg')endTap(n)}
function extCard(){if(mode!='tactic')$('tacrate').classList.add('hide');if(mode=='match')return mtCard();if(mode=='prep')prepCard();else if(mode=='tactic')tacCard();else if(mode=='endg')endCard()}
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
  tx=`<div class="cobub one" style="margin-left:0"><span class="coav"${hjAv(co.id)}>${co.e}</span><div class="cotx"><b>${esc(co.n)}</b>${tx}${here}${ask}</div></div>`}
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
 SP.c=PR.c.id;ls.set('ot-char',SP.c);SP.startMoves=moves;setView('spiel');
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
 await tacStatus();if(TC.info&&TC.info.count&&TC.state!='try')tacNext();
}
async function tacStatus(){try{TC.info=await api('/api/tactics/status')}catch(e){TC.info=null}renderTac();
 if(TC.info&&TC.info.job.running){clearTimeout(TC.poll);TC.poll=setTimeout(async()=>{await tacStatus();if(TC.info&&TC.info.count&&!TC.info.job.running&&TC.state!='try')tacNext()},2500)}}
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
   (I.job.running?`<div class="bprog"><i style="width:${I.job.progress}%"></i></div><p class="hint">${esc(I.job.msg)}</p>`:`<button class="btn pri" id="tload">Aufgaben laden</button>`+(I.job.error?`<p class="msg bad">${esc(I.job.msg)}: ${esc(I.job.error)}</p>`:''))}
  else{
   h+=`<div class="seg" id="tlv">${['auto',...I.levels].map(l=>`<button data-l="${l}" class="${l==TC.level?'on':''}">${l=='auto'?'Passend':l[0].toUpperCase()+l.slice(1)}</button>`).join('')}</div>`;
   {const tl=[['','Alle Themen'],...Object.entries(I.themes)],cur=(tl.find(x=>x[0]==TC.theme)||tl[0])[1];
   h+=`<details class="tthd"><summary>Thema <b id="tthcur">${esc(cur)}</b><span>ändern</span></summary><div class="chips pchips" id="tth">${tl.map(([k,v])=>`<button type="button" class="chip pch${k==TC.theme?' on':''}" data-t="${k}">${esc(v)}</button>`).join('')}</div></details>`}
   h+=`<p class="hint">„Passend“ wählt Aufgaben nahe deiner Taktik-Wertung. Gelöst ohne Tipp hebt die Wertung, mit Tipp oder Fehlversuch zählt es nicht als gelöst.</p>`}}
 $('tacbody').innerHTML=h;
 if($('tload'))$('tload').onclick=async()=>{try{await api('/api/tactics/load',{method:'POST'})}catch(e){stErr(e)}tacStatus()};
 if($('tth'))$('tth').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{TC.theme=b.dataset.t;ls.set('ot-tth',TC.theme);$('tth').querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x==b));$('tthcur').textContent=b.textContent;b.closest('details').open=false;tacNext()});
 if($('tlv'))$('tlv').querySelectorAll('button').forEach(b=>b.onclick=()=>{TC.level=b.dataset.l;ls.set('ot-tlv',TC.level);renderTac();tacNext()});
}
async function tacNext(){
 if(!window.__SERVER)return;TC.state='load';TC.msg='Lade Aufgabe …';TC.arrow=null;tacVClear();hintSq=null;sel=null;draw();
 if(TC.inject){TC.p=TC.inject;TC.inject=null}else if(TC.own){const o=TC.own;
  if(!o.list){try{o.list=await api('/api/mistakes?type='+o.t+'&limit=60')}catch(e){o.list=[]}renderTac()}
  const x=o.list[o.i];if(!x){TC.p=null;TC.state='err';TC.msg=o.list.length?T('own.done',{n:o.list.length}):T('own.none');draw();return}
  o.i++;TC.p={id:null,fen:x.fen,moves:x.pre+' '+x.best,rating:'',themes_de:[T('tv.l.mot.'+o.t)],own:x};
 }else{
 let mt=null;try{mt=hjMisTheme()}catch(e){stErr(e)}TC.mt=mt;
 try{TC.p=await api(`/api/tactics/next?theme=${encodeURIComponent(mt||TC.theme)}&level=${mt?'auto':TC.level}`)}catch(e){if(mt){try{TC.mt=null;TC.p=await api(`/api/tactics/next?theme=&level=auto`)}catch(e2){TC.state='err';TC.msg=e2.message;draw();return}}else{TC.state='err';TC.msg=e.message;draw();return}}
 }
 TC.g=new Chess(TC.p.fen);TC.sol=TC.p.moves.split(' ');TC.step=0;TC.hinted=false;TC.help=false;TC.done=false;
 TC.me=TC.g.turn()=='w'?'b':'w';flip=TC.me=='b';TC.state='intro';TC.msg='';draw();
 setTimeout(()=>{if(mode!='tactic')return;mvUci(TC.g,TC.sol[0]);TC.step=1;TC.state='try';TC.t0=Date.now();TC.msg=TC.p&&TC.p.own?T('own.find',{c:T(TC.g.turn()=='w'?'own.white':'own.black')}):`${TC.g.turn()=='w'?'Weiß':'Schwarz'} am Zug – finde den besten Zug.`;if(TC.mt){try{const w=hjMisWho(),h=hjMisHint(TC.mt);if(h)TC.msg+=` ${w?w+': ':''}„${h}“`}catch(e){stErr(e)}}draw()},700);
}
function tacChips(){let h=[],mc='';try{h=JSON.parse(ls.get('ot-tdh','[]'))||[]}catch(e){stErr(e)}try{mc=hjMisChip(TC.own?'own':'tac')}catch(e){}
 return`<span class="tdh">${mc?`<span class="tdc mis">📖 ${esc(mc)}</span>`:''}${h.slice().reverse().map(d=>`<span class="tdc ${d>0?'up':d<0?'dn':''}">${d>0?'+':''}${d}</span>`).join('')}</span>`}
function tacArrows(){return TC.arrow?[['b',TC.arrow.slice(0,4)]]:[]}
function tacCard(){
 const p=TC.p;$('otitle').textContent=TC.own?T('own.title'):'Taktik';$('oprogtx').textContent=TC.own&&TC.own.list?`${TC.own.i}/${TC.own.list.length}`:p?`Stufe ${p.rating}`:'';$('otrack').innerHTML='';
 let lb='Taktik',tx=TC.msg||'';
 if(TC.state=='off')tx='Taktik-Aufgaben gibt es auf deinem Server.';
 if(p&&(TC.state=='solved'||TC.state=='show'||TC.theme))lb=(p.themes_de||[]).slice(0,3).join(' · ')||'Taktik';
 if(TC.state=='solved')lb='✓ '+lb;
 $('onum').textContent='';$('olabel').innerHTML=TC.own?esc(lb):tacChips();$('oside').textContent=TC.state=='try'?(TC.g.turn()=='w'?'Weiß':'Schwarz'):'';const st=tacStep();if(st)tx=st.x;$('otext').innerHTML=coOnL()&&tx?coBubHTML(tx,TC.state=='solved'?'praise':/ ist es nicht/.test(tx)?'crit':'',st?st.h:''):tx+(st?st.h:'');if(st)st.bind($('otext'));tacRate();
 extRow(TC.state=='try'?(TC.hinted?'Lösung':'Tipp'):'Tipp','Nächste Aufgabe');$('prepa').disabled=TC.state!='try';$('prepb').disabled=!window.__SERVER;
}
function tacTap(n){
 if(TC.state!='try'||TC.busy)return;const r=extSel(n);if(!r)return;const want=TC.sol[TC.step];
 const t=new Chess(TC.g.fen());const m=mvUci(t,r.u);const mate=m&&t.in_checkmate();
 if(r.u.slice(0,4)==want.slice(0,4)||mate){mvUci(TC.g,mate?r.u:want);TC.step++;TC.arrow=null;hintSq=null;
  if(TC.step>=TC.sol.length||mate){tacDone(true);return}
  TC.msg='Richtig! Weiter …';draw();TC.busy=true;setTimeout(()=>{TC.busy=false;if(mode!='tactic')return;mvUci(TC.g,TC.sol[TC.step]);TC.step++;TC.msg='Und jetzt?';draw()},500);return}
 if(TC.p&&TC.p.own){TC.busy=true;TC.msg=T('own.check');draw();const fen=TC.g.fen(),me=TC.g.turn(),a=new Chess(fen),b=new Chess(fen);mvUci(a,r.u);mvUci(b,want);
  Promise.all([evalPos(a.fen(),300),evalPos(b.fen(),300)]).then(([ea,eb])=>{TC.busy=false;if(mode!='tactic'||!TC.p||!TC.p.own)return;
   if(ea&&eb&&ea.src!='keine'&&pov(eb,me)-pov(ea,me)<.08){mvUci(TC.g,r.u);TC.step=TC.sol.length;TC.alt=true;tacDone(true);return}
   TC.help=true;TC.msg=T('own.wrong',{m:de(r.mv.san)});draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${de(r.mv.san)} ist es nicht – nochmal?`,`${r.mv.san} isn't it – again?`)})});return}
 TC.help=true;TC.msg=`${de(r.mv.san)} ist es nicht. Nochmal oder Tipp?`;draw();coFly('nachdenklich',r.u.slice(2,4),{text:L2(`${de(r.mv.san)} ist es nicht – nochmal?`,`${r.mv.san} isn't it – again?`)});
}
async function tacDone(ok,from){TC.state=ok?'solved':'show';TC.done=true;tacVInit(from);try{soDone(ok)}catch(e){stErr(e)}if(ok)try{hjCount(TC.p&&TC.p.own?'own':'tac')}catch(e){stErr(e)}
 if(TC.p&&TC.p.own){const x=TC.p.own,g=new Chess(x.fen);mvUci(g,x.pre);const best=de(uciSan(g,x.best)),mine=de(uciSan(g,x.mine));
  TC.msg=(ok?(TC.alt?T('own.alt'):T('own.ok')):T('own.show',{best:`<strong>${esc(best)}</strong>`}))+' '+T('own.then',{opp:esc(x.opp||'?'),mine:`<strong>${esc(mine)}</strong>`});if(ok)try{wmPuzzle(true,TC.own&&TC.own.t)}catch(e){stErr(e)}if(ok){const hs=hjTrainSay('own');if(hs)TC.msg+='<br><em>'+esc(hs)+'</em>'}TC.alt=false;draw();coFly(ok?'begeistert':'besorgt',lastTo(TC.g),{text:ok?L2('Gefunden!','Found it!'):L2('Schau, so wär’s gegangen.','Look, this is how it works.')});return}
 let rr=null;try{rr=await api('/api/tactics/result',{method:'POST',body:JSON.stringify({id:TC.p.id,ok,help:TC.help||TC.hinted})})}catch(e){stErr(e)}
 if(ok&&!TC.help&&!TC.hinted)try{hjTh(TC.p.themes)}catch(e){stErr(e)}TC.delta=rr?rr.delta||0:null;if(rr&&!TC.own)try{const h=JSON.parse(ls.get('ot-tdh','[]'))||[];h.push(TC.delta);ls.set('ot-tdh',JSON.stringify(h.slice(-30)))}catch(e){stErr(e)}TC.msg=ok?(TC.help||TC.hinted?'Gelöst – mit Hilfe.':'Gelöst! Stark.'):'Das war die Lösung.';coFly(ok?(TC.help||TC.hinted?'stolz':'begeistert'):'besorgt',lastTo(TC.g),{text:ok?(TC.help||TC.hinted?L2('Gelöst – mit Hilfe.','Solved – with help.'):L2('Gelöst! Stark.','Solved! Strong.')):L2('Schau dir die Lösung an.','Have a look at the solution.')});if(ok)try{wmPuzzle(false,null,TC.p&&TC.p.themes)}catch(e){stErr(e)}if(ok&&TC.mt&&(TC.help||TC.hinted))try{TC.msg+=' '+(HJ_DE()?'Merk dir: ':'Remember: ')+hjMisHint(TC.mt)}catch(e){stErr(e)}if(ok){const hs=hjTrainSay('tac');if(hs)TC.msg+=' '+hs}draw();tacStatus()}
function tacA(){if(TC.state!='try')return;const want=TC.sol[TC.step];
 if(!TC.hinted){TC.hinted=true;hintSq=want.slice(0,2);TC.msg='Tipp: Diese Figur zieht.';draw();return}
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
 el.innerHTML=`${esc(T('tac.rate'))} <b>${I.me.rating}</b>${d} · ${esc(T('tac.solved',{n:I.me.ok,m:I.me.n}))}`;el.classList.remove('hide')}
document.addEventListener('keydown',e=>{if(mode!='tactic'||!TC.vh||!tacStep()||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return;
 if(e.key=='ArrowRight'){tacStop();tacView(TC.vi+1);e.preventDefault()}if(e.key=='ArrowLeft'){tacStop();tacView(TC.vi-1);e.preventDefault()}});
function tacB(){if(TC.state=='try'&&!TC.done){TC.help=true;tacDone(false).then(tacNext);return}tacNext()}

/* ================= Spielen → Freunde: Fernschach gegen andere Nextcloud-Benutzer ================= */
const MT={id:null,d:null,g:new Chess(),list:null,pick:null,col:'r',busy:false,timer:null,res:[],q:'',sure:false,msg:''};
function mtOK(){return !!window.__SERVER&&typeof api=='function'}
function mtStatus(d){if(d.status=='active')return d.myTurn?T('mt.yourturn'):T('mt.theirturn',{n:d.oppName});
 const win=(d.result=='1-0'&&d.my=='w')||(d.result=='0-1'&&d.my=='b');return (d.result=='1/2-1/2'?T('mt.draw'):win?T('mt.won'):T('mt.lost'))+' · '+T('mt.reason.'+(d.reason||'draw'))}
async function mtList(){const el=$('so-friends');
 if(!mtOK()){el.innerHTML=`<p class="hint">${esc(T('mt.server'))}</p>`;return}
 try{MT.list=await api('/api/matches')}catch(e){MT.list=[]}mtRender()}
function mtRender(){const el=$('so-friends');if(!el)return;const L=MT.list||[];
 const open=MT.newOpen||!L.length;let h=!open?`<button class="btn" id="mtplus" style="margin:0 0 12px">+ ${esc(T('mt.new'))}</button>`:`<div class="mtnew"><b>${esc(T('mt.new'))}</b><input type="search" id="mtq" autocomplete="off" placeholder="${esc(T('mt.search'))}" value="${esc(MT.q)}"><div class="mtres" id="mtres">`+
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
 $('otext').innerHTML=`<p style="margin:0">${t}</p>`;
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
  const ch=curChar();PG.over={res:c=='w'?'0-1':'1-0',why:'time'};if(c==side){SP.say=fillSay(pickOne(sayList(ch,'win')),ch,null);msg('Zeit abgelaufen – '+ch.n+' gewinnt.','bad')}else{SP.say='Oh nein, meine Zeit!';msg('Zeit abgelaufen – du gewinnst!','ok')}draw();try{fxScene(c==side?'jubel':'matt')}catch(e){stErr(e)}try{setTimeout(coEnd,0)}catch(e){stErr(e)}return}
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
 cgRender($('zboard'),{fen,flip:Z.flip,last:lm,sel:ZV.sel,onTap:zVarTap});
 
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
 tx.innerHTML=(mv?`<p style="margin:0 0 6px"><b>${esc(mv)}</b></p>`:'')+`<p style="margin:0;color:var(--mute);font-size:14px">${ZV.busy?esc(T('var.calc')):e?esc(T('var.eval',{v:fmtEval({cp:e.cp==null?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate==null?null:(GV.my=='w'?e.mate:-e.mate)})}))+(best?' · '+esc(T('var.best',{m:best})):''):''}</p>`+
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
function newBotGame(c){ngOpen({title:T('ng.vs',{n:c.n}),go:col=>guard(()=>{SP.c=c.id;ls.set('ot-char',c.id);side=col;if(view!='spiel')setView('spiel');setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})})})}
/* ================= Zen-Modus =================
   Das Brett bleibt, wo es ist. Alles andere wird nur unsichtbar (der Platz bleibt),
   deshalb verschiebt sich nichts und das Brett kennt immer seine Position.
   Ein: Knopf ⛶ in der Zugleiste. Aus: derselbe Knopf, Tippen neben das Brett, Esc,
   Tabwechsel oder Ende von Partie/Endspiel/Match. */
const ZEN={on:false,host:null,marks:[]};
function zenAllowed(){return ls.get('ot-zen','1')!='0'}
function zenHost(){const z=$('zen');if(z&&!z.classList.contains('hide')&&z.offsetParent)return z;return document.querySelector('.bwrap')}
function zenOn(){if(ZEN.on)return;const h=zenHost();if(!h)return;
 const keep=[...h.querySelectorAll('.bbox,.zbbox,#nav,#znav')].filter(e=>e.offsetParent);if(!keep.length)return;keep.push($('zentop'));if(h.classList.contains('bwrap')&&mode=='play'&&ckOn())keep.push($('ocard'));
 clearTimeout(ZEN.t);zenUnmark();ZEN.on=true;ZEN.host=h;
 keep.forEach(k=>{k.classList.add('zkeep');for(let p=k;p&&p!==document.body;p=p.parentElement){if(!p.classList.contains('zk')){p.classList.add('zk');ZEN.marks.push(p)}}});
 try{$('zmenu').classList.add('hide')}catch(e){stErr(e)}document.body.classList.add('zfocus')}
function zenUnmark(){ZEN.marks.forEach(e=>e.classList.remove('zk','zkeep'));ZEN.marks=[]}
function zenOff(){if(!ZEN.on)return;ZEN.on=false;ZEN.host=null;document.body.classList.remove('zfocus');clearTimeout(ZEN.t);ZEN.t=setTimeout(zenUnmark,400)}
function zenToggle(){ZEN.on?zenOff():zenOn()}
/* Am Ende von Partie, Endspiel oder Match Zen verlassen, damit Ergebnis und Knöpfe sichtbar sind */
function zenDone(){if(!ZEN.on)return;const fin=(mode=='play'&&game&&(game.game_over()||PG.over))||(mode=='endg'&&EG.state&&/done|won|lost|end/.test(EG.state))||(mode=='match'&&MT.d&&MT.d.status!='active');if(fin)zenOff()}
(()=>{document.querySelectorAll('.zenb').forEach(b=>b.onclick=e=>{e.stopPropagation();zenToggle()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&ZEN.on)zenOff()});
 const sync=()=>document.body.classList.toggle('nozenb',!zenAllowed());sync();
 const c=$('zzenon');c.checked=zenAllowed();c.onchange=()=>{ls.set('ot-zen',c.checked?'1':'0');if(!c.checked)zenOff();sync()};})();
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
 $('endbody').innerHTML=`<div class="charlist">`+ENDG.map((e,i)=>{const r=R[e.id];return`<button class="chr eg${i==EG.i?' on':''}" data-i="${i}"><span class="ce">${r?`<span class="chkd" style="background:${r.help?'#d4a017':'#2f7d4f'}">✓</span>`:'♜'}</span><span><b>${esc(e.t)}</b><small>Ziel: ${e.goal=='mate'?`Matt in höchstens ${e.lim} Zügen`:e.goal=='promote'?'Bauer umwandeln':`Remis halten (${e.lim} Züge)`} · du spielst ${e.fen.split(' ')[1]=='w'?'Weiß':'Schwarz'}</small></span></button>`}).join('')+`</div>`;
 $('endbody').querySelectorAll('.eg').forEach(b=>b.onclick=()=>{EG.i=+b.dataset.i;ls.set('ot-egi',String(EG.i));renderEnd();endStart();window.scrollTo({top:0,behavior:'smooth'})})}
function endStart(){const e=ENDG[EG.i];EG.g=new Chess(e.fen);EG.my=EG.g.turn();EG.state='try';EG.hinted=false;EG.msg='';EG.arrow=null;EG.plies=0;flip=EG.my=='b';hintSq=null;sel=null;draw()}
function endArrows(){return EG.arrow?[['b',EG.arrow.slice(0,4)]]:[]}
function endCard(){const e=ENDG[EG.i],n=Math.ceil(EG.plies/2);
 $('otitle').textContent='♜ '+e.t;$('oprogtx').textContent=EG.state=='try'||EG.state=='think'?`Zug ${n}/${e.lim}`:'';$('otrack').innerHTML='';
 $('onum').textContent='';$('olabel').textContent=EG.state=='win'?'✓ Geschafft!':EG.state=='lost'?'Nicht geschafft':e.goal=='mate'?'Setz matt':e.goal=='promote'?'Wandle den Bauern um':'Halte Remis';
 $('oside').textContent=EG.my=='w'?'du Weiß':'du Schwarz';{const t=(EG.msg?EG.msg+'<br>':'')+`<small>${esc(e.tx)}</small>`;$('otext').innerHTML=coOnL()?coBubHTML(t,EG.state=='win'?'praise':EG.state=='lost'?'crit':''):t}
 extRow(EG.state=='try'?'Tipp':'—','Neu starten');$('prepa').disabled=EG.state!='try'}
function endFinish(ok,t){EG.state=ok?'win':'lost';EG.msg=t;coFly(ok?'begeistert':'besorgt',lastTo(EG.g),{text:String(t||'').replace(/<[^>]+>/g,'').slice(0,40)});if(ok){try{hjCount('end')}catch(e){stErr(e)}try{const hs=hjTrainSay('end');if(hs)EG.msg+=' '+hs}catch(e){stErr(e)}const R=egRes(),e=ENDG[EG.i],prev=R[e.id];R[e.id]={help:EG.hinted&&(!prev||prev.help)};ls.set('ot-endg',JSON.stringify(R));try{stPush('endg')}catch(x){}renderEnd()}draw()}
function endCheck(){const e=ENDG[EG.i],g=EG.g;
 if(g.in_checkmate()){if(g.turn()!=EG.my){endFinish(e.goal=='mate'||e.goal=='promote',e.goal=='draw'?'Matt – das ist mehr als Remis!':'Matt!');}else endFinish(false,'Du bist matt.');return true}
 if(g.in_draw()||g.in_stalemate()||g.insufficient_material()||g.in_threefold_repetition()){endFinish(e.goal=='draw',e.goal=='draw'?'Remis – gut verteidigt!':g.in_stalemate()?'Patt! Der König hatte kein Feld mehr.':'Remis – das reicht hier nicht.');return true}
 const h=g.history({verbose:true}),last=h[h.length-1];
 if(last&&last.flags.includes('p')){const mine=last.color==EG.my;if(e.goal=='promote'&&mine){endFinish(true,'Umgewandelt – gewonnen!');return true}if(e.goal=='draw'&&!mine){endFinish(false,'Der Bauer ist durch.');return true}}
 if(Math.ceil(EG.plies/2)>=e.lim&&g.turn()==EG.my){endFinish(e.goal=='draw',e.goal=='draw'?`${e.lim} Züge gehalten – Remis!`:'Zu viele Züge gebraucht.');return true}
 return false}
async function endTap(n){if(EG.state!='try')return;const r=extSel(n);if(!r)return;
 mvUci(EG.g,r.u);EG.plies++;EG.arrow=null;hintSq=null;EG.msg='';if(endCheck())return;
 EG.state='think';draw();const e0=EG.g;const a=await evalPos(EG.g.fen(),500);if(EG.g!==e0||mode!='endg')return;
 if(a&&a.best){mvUci(EG.g,a.best);EG.plies++}EG.state='try';if(!endCheck())draw()}
async function endA(){if(EG.state!='try')return;EG.hinted=true;EG.msg='Stockfish schlägt vor …';draw();const a=await evalPos(EG.g.fen(),600);if(a&&a.best){EG.arrow=a.best;EG.msg=`Tipp: ${de(uciSan(EG.g,a.best))}`}else EG.msg='Kein Tipp verfügbar.';draw()}
function endB(){endStart()}

async function liveInfo(){if(!window.__SERVER||typeof api!='function'){$('liveacc').textContent='';return}
 try{const j=await api('/api/me');const a=[];if(j.user.lichess)a.push('Lichess: '+j.user.lichess);if(j.user.chesscom)a.push('Chess.com: '+j.user.chesscom);
  $('liveacc').innerHTML=a.length?`Deine Konten: ${esc(a.join(' · '))}. Nach dem Spielen unter Üben → Deine Partien → Import „Partien holen“ tippen.`:'Trag deine Benutzernamen unter Üben → Deine Partien → Import → Konten ein, dann holt der Trainer deine Live-Partien mit einem Tipp.'}catch(e){stErr(e)}}


/* ---------- Eröffnungen im Listen-Stil (wie Taktik/Endspiele) ---------- */
function lmGet(){try{return JSON.parse(ls.get('ot-lm','{}'))||{}}catch(e){return{}}}
let lastDone='';
/* Wiederholung nach Vergessenskurve (Leitner): Kästchen 0–5, Abstände in Tagen */
const SRS_D=[0,1,3,7,14,30],DAY=86400000;
function srsDue(e){return !e||!e.due||e.due<=Date.now()}
function srsLbl(e){if(!e)return T('srs.new');if(srsDue(e))return T('srs.due');const d=Math.ceil((e.due-Date.now())/DAY);return d<=1?T('srs.tom'):T('srs.in',{n:d})}
function srsCount(){const m=lmGet();return REP.filter(r=>srsDue(m[r.line.name])).length}
function lineDone(clean){const key=reqId+'|'+line.name;if(lastDone==key)return;lastDone=key;try{hjCount('line')}catch(e){stErr(e)}const m=lmGet(),k=line.name,e=m[k]||{n:0,clean:false};e.n++;if(clean)e.clean=true;
 const was=srsDue(e);if(!clean){e.box=1}else if(was){e.box=Math.min(5,(e.box||0)+1)}if(!clean||was)e.due=Date.now()+SRS_D[e.box||1]*DAY-3600000;
 m[k]=e;ls.set('ot-lm',JSON.stringify(m));try{stPush('lm')}catch(x){}renderRepList()}
function renderRepList(){
 if(!$('replist'))return;const m=lmGet(),mark=(e,f)=>e?`<span class="chkd" style="background:${e.clean?'#2f7d4f':'#d4a017'}" title="${e.clean?'ohne Fehler geschafft':'geschafft, mit Fehlern'}">✓</span>`:f;
 const curRep=view=='auto'?REP.findIndex(r=>r.line===line):-1;
 $('replist').innerHTML=REP.map((r,i)=>{const e=m[r.line.name];return`<button class="chr eg${i==curRep?' on':''}" data-r="${i}"><span class="ce">${mark(e,r.side=='w'?'♔':'♚')}</span><span><b>${esc(r.line.name)}</b><small>${r.side=='w'?'du Weiß':'du Schwarz'} · ${srsDue(e)?`<span class="srsd">${esc(srsLbl(e))}</span>`:esc(srsLbl(e))}${e?` · ${e.n}×`:''}</small></span></button>`}).join('')+
  `<button class="chr eg${view=='man'?' on':''}" data-r="custom"><span class="ce">${view=='man'?mark(m[line.name],'✎'):'✎'}</span><span><b>${view=='man'?esc(line.name):'Individuell'}</b><small>${view=='man'?'aus dem Katalog · tippen zum Ändern':`Eine der ${DATA.reduce((a,d)=>a+d.lines.length,0)} Varianten aus dem Katalog wählen`}</small></span></button>`;
 $('replist').querySelectorAll('.chr').forEach(b=>b.onclick=()=>{const v=b.dataset.r;if(v=='custom'&&view=='man'){pickOpen(true);$('manbox').scrollIntoView({behavior:'smooth',block:'start'});return}$('rep').value=v;$('rep').onchange();if(v=='custom')setTimeout(()=>$('manbox').scrollIntoView({behavior:'smooth',block:'start'}),100);else window.scrollTo({top:0,behavior:'smooth'})});
 const clean=REP.filter(r=>m[r.line.name]&&m[r.line.name].clean).length;
 const due=srsCount();$('ostat').innerHTML=`<b>Repertoire: ${REP.length} Varianten</b> · ${due?`<span class="srsd">${esc(T('srs.today',{n:due}))}</span>`:esc(T('srs.none'))} · ${clean} ohne Fehler geschafft`;
}


/* ================= Einheitliche Gegnerliste + „Hinzufügen“ (Spielen und Üben → Gegner) ================= */
const OF={spiel:ls.get('ot-of-spiel','all'),gegner:ls.get('ot-of-gegner','all')};
const OFS=[['all','Alle'],['fav','Favoriten'],['bot','Nachgebaut'],['own','Eigene'],['std','Eingebaut']];
function oppFilter(c,f){return f=='all'||(f=='fav'&&FAVS.has(c.id))||(f=='bot'&&c.bot)||(f=='own'&&c.custom)||(f=='std'&&!c.bot&&!c.custom)}
function oTab(ctx,t){const p=ctx=='spiel'?'so':'go';$(p+'tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));$(p+'-list').classList.toggle('hide',t!='list');$(p+'-add').classList.toggle('hide',t!='add');if(ctx=='spiel'){$('so-live').classList.toggle('hide',t!='live');if(t=='live')liveInfo();$('so-friends').classList.toggle('hide',t!='friends');if(t=='friends')mtList();else if(mode=='match'){mtStop();setMode('play',true)}}if(t=='add'){$(p+'-add').appendChild($('addopp'));$('botmake').classList.toggle('hide',!window.__SERVER);$('botmakeoff').classList.toggle('hide',!!window.__SERVER);renderBuild()}}
$('sotabs').querySelectorAll('button').forEach(b=>b.onclick=()=>oTab('spiel',b.dataset.t));
$('gotabs').querySelectorAll('button').forEach(b=>b.onclick=()=>oTab('gegner',b.dataset.t));
$('newchar2').onclick=()=>openEditor(null);
function oppRow(c,ctx,curId){
 if(hjLocked(c.id))return `<div class="chr orow lockd"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo?`<span class="elo">≈ ${c.elo}</span>`:''}<small>${esc(hjLockTx(c.id))}</small></span></div>`;
 const busy=c.bot&&c.status!='ready',st=FAVS.has(c.id),res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,8);
 return `<div class="chr orow${c.id==curId?' on':''}${busy?' busy':''}" data-c="${c.id}" role="button" tabindex="0"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="otx"><b>${esc(c.n)}</b>${c.elo?`<span class="elo">≈ ${c.elo}</span>`:''}`+
  (busy?`<small>${c.status=='error'?'⚠️ '+esc(c.msg||'Fehler'):esc(c.msg||'Wartet …')}</small>${c.status=='error'?`<small><button class="btn sm" data-rebuild="${c.bot}" style="margin-top:6px">Neu bauen</button></small>`:`<div class="bprog"><i style="width:${c.progress||0}%"></i></div>`}`
  :`<small>${esc(c.sub||c.d||'')}</small><small class="cfav">Mag: ${esc((c.fav&&c.fav.length?c.fav:[...(c.ow||[]),...(c.ob||[])]).slice(0,4).join(', ')||'–')}</small>`)+
  (res.length?`<span class="rres" title="Deine analysierten Partien gegen ${esc(c.n)}">${res.map(chkDot).join('')}</span>`:'')+
  `</span><span class="oact">${busy?'':`<button class="star${st?' on':''}" data-star="${c.id}" aria-label="Favorit">${st?'★':'☆'}</button><button class="cedit" data-edit="${c.id}" aria-label="Bearbeiten">✎</button>`}${c.bot&&c.status!='running'&&c.status!='queued'?`<button class="bdel" data-bdel="${c.bot}" aria-label="Löschen">🗑</button>`:''}</span></div>`;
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
 if(!c)return`<div class="ocur"><span class="oav big">?</span><div style="flex:1;min-width:0"><div class="gplayers">Noch kein Gegner gewählt</div><div class="hint">${ctx=='spiel'?'Such dir einen Gegner aus – eingebaut, selbst erstellt oder einen echten Spieler nachgebaut.':'Wähle, auf wen du dich vorbereiten willst.'}</div></div></div><div class="zbtns"><button class="btn pri" data-pick="1">Gegner wählen</button></div>`;
 const res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,10);
 return `<div class="ocur sm"><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><div style="flex:1;min-width:0"><div class="gplayers">${esc(c.n)} <span class="elo">≈ ${c.elo}</span></div><div class="hint oline" title="${esc(c.d||'')}">${esc(c.d||c.sub||(c.custom?'Eigener Gegner':''))}</div></div><button class="oswap" data-pick="1" aria-label="Gegner wechseln" title="Gegner wechseln">⇄</button></div>`+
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
  return`<button class="g2r${c.id==cur?' on':''}${lk?' lockd':''}" data-g2="${esc(c.id)}"${lk?' disabled':''}><span class="oav"${hjAv(c.id)}>${esc(c.e)}</span><span class="g2t"><b>${esc(c.n)}</b><small>${lk?'🔒 '+esc(hjLockTx(c.id)):(c.elo?'≈ '+c.elo:'')+(won?' · ✓':'')}</small></span></button>`};
 const R=G_REISE.map(id=>all.find(c=>c.id==id)||CHARS.find(c=>c.id==id)).filter(c=>c&&(!c.hid||!hjLocked(c.id))&&!(c.id=='frost'&&typeof HJ_SEASON=='function'&&!HJ_SEASON())),
  S=all.filter(c=>!G_REISE.includes(c.id)&&!c.hid);
 el.innerHTML=`<div class="g2col"><p class="gl-h">🗺️ ${de?'Reise':'Journey'}</p>${R.map(row).join('')}</div><div class="g2col"><p class="gl-h">✨ ${de?'Spezial':'Special'}</p>${S.map(row).join('')||`<p class="hint">${de?'Baue echte Spieler von Lichess oder Chess.com nach – oder erstelle eigene Gegner.':'Rebuild real players or create your own.'}</p>`}</div>`;
 el.querySelectorAll('[data-g2]').forEach(b=>b.onclick=()=>{if(b.disabled)return;closePicker();const id=b.dataset.g2;if(ctx=='spiel'){try{ls.set('ot-spsave','')}catch(e){stErr(e)}SP.c=id;ls.set('ot-char',id);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})}else{openPrep(id);window.scrollTo({top:0,behavior:'smooth'})}});}
function engHint(){if(!window.__SERVER||typeof api!='function'||engHint.done)return;engHint.done=1;api('/api/me').then(m=>{const ok=m&&m.engine&&m.engine.remote;const h=$('botengoff');if(h)h.classList.toggle('hide',!!ok)}).catch(()=>{})}
function renderBuild(){try{engHint()}catch(e){stErr(e)}const b=SP.bots.filter(x=>x.status!='ready');
 $('bbuild').innerHTML=b.length?'<h4>Im Bau</h4>'+b.map(x=>`<div class="bb"><b>${esc(x.name)}</b> <small>${x.site=='lichess'?'Lichess':'Chess.com'}</small><br><small>${x.status=='error'?'⚠️ '+esc(x.msg||'Fehler'):esc(x.msg||'Wartet …')}</small>${x.status=='error'?'':`<div class="bprog"><i style="width:${x.progress||0}%"></i></div>`}</div>`).join(''):''}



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
$('playan').onclick=()=>{
 if(!game||thinking)return;
 if(game.history().length<4){msg('Spiel erst ein paar Züge – dann lohnt sich die Analyse.','bad');return}
 const hu=side=='w',body=game.pgn().replace(/\[.*\]\n?/g,'').trim();
 const opp=view=='spiel'?oppLabel(curChar()):'Computer',ev=view=='spiel'?`Partie gegen ${curChar().n}`:`Trainer-Partie: ${line.name}`;
 const pgnTxt=`[Event "${ev}"]\n[White "${hu?'Ich':opp}"]\n[Black "${hu?opp:'Ich'}"]\n`+(view=='spiel'?'':`[Opening "${line.name}"]\n`)+`[Result "*"]\n\n${body} *\n`;
 const mySide=side;mode='learn';game=null;
 setView('game');
 const err=loadGame(pgnTxt);if(err){msg(err,'bad');return}
 GV.my=mySide;GV.myKnown=true;GV.showImport=false;$('gpgn').value=pgnTxt;log('Import','Partie aus „Spielen“ übernommen');if(window.__SERVER)srvAddCurrent('trainer');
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
const coach=()=>COACHES.find(c=>c.id==CO.id&&!hjLocked(c.id))||COACHES.find(c=>!hjLocked(c.id))||COACHES[0];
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
  const pool=(LDE()&&COF_ME[id]&&COF_ME[id][mood])||(LDE()?COF_TX_DE[mood]:trRaw(COF_TX_EN[mood]))||[''],tx=o.text!=null?(blitz?'':o.text):quiet?'':pool[Math.floor(Math.random()*pool.length)];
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
  el.innerHTML=`<div class="cofveil" style="left:${bl}px;top:${bt}px;width:${br.width}px;height:${br.height}px"></div><div class="cofpan${above?' up':''}"><span class="cofav"></span><div class="cofbx"><b>${esc(c.n)}</b><p${text.length>120?' class="long"':''}>${esc(text)}</p><div class="cofbt"></div></div></div>`;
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
 const H=o.li&&o.li.hist;if(H&&H.length){const now=Date.now(),from=now-92*864e5,col={Rapid:'var(--ok)',Blitz:'#3a7dd6',Classical:'#8e6cc9',Puzzles:'#e07b39'},nm={Rapid:T('tv.r.rapid'),Blitz:T('tv.r.blitz'),Classical:T('tv.r.classical'),Puzzles:T('tv.r.puzzle')};
  const ser=H.map(x=>{const pts=x.p.map(([y,m,d,r])=>[Date.UTC(y,m,d),r]);const before=pts.filter(p=>p[0]<from).pop(),inn=pts.filter(p=>p[0]>=from);const a=(before?[[from,before[1]]]:[]).concat(inn);if(a.length)a.push([now,a[a.length-1][1]]);return{n:x.n,a}}).filter(x=>x.a.length>1);
  if(ser.length){const all=ser.flatMap(x=>x.a.map(p=>p[1])),lo=Math.floor((Math.min(...all)-30)/50)*50,hi=Math.ceil((Math.max(...all)+30)/50)*50,W=900,Hh=170,X=t=>40+(t-from)/(now-from)*(W-50),Y=r=>Hh-20-(r-lo)/(hi-lo)*(Hh-30);
   let sv=`<svg class="tvch2" viewBox="0 0 ${W} ${Hh}">`;for(let r=lo;r<=hi;r+=Math.max(50,Math.round((hi-lo)/4/50)*50)){sv+=`<line x1="40" x2="${W-10}" y1="${Y(r)}" y2="${Y(r)}" class="gl"/><text x="34" y="${Y(r)+4}" text-anchor="end">${r}</text>`}
   [0,1,2,3].forEach(i=>{const t=from+i*(now-from)/3,d=new Date(t);sv+=`<text x="${X(t)}" y="${Hh-4}" text-anchor="middle">${d.toLocaleDateString(LANG=='zh'?'zh-CN':LANG,{day:'numeric',month:'numeric'})}</text>`});
   ser.forEach(x=>{let pth='';x.a.forEach((p,i)=>{const px=X(p[0]).toFixed(1),py=Y(p[1]).toFixed(1);pth+=i?` H${px} V${py}`:`M${px} ${py}`});sv+=`<path d="${pth}" fill="none" stroke="${col[x.n]}" stroke-width="2"${x.n=='Blitz'?' stroke-dasharray="6 4"':x.n=='Puzzles'?' stroke-dasharray="2 3"':''}/>`});
   sv+='</svg>';h+=`<div class="tvleg">${ser.map(x=>`<span><i style="background:${col[x.n]}"></i>${nm[x.n]} ${x.a[x.a.length-1][1]}</span>`).join('')}<small>${T('tv.r.last3m')}</small></div>`+sv}}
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
 if(TVA.run)h+=`<div class="bprog"><i style="width:${TVA.tot?Math.min(100,TVA.done/TVA.tot*100):0}%"></i></div><div class="tvsyb"><small>${T(TVA.mode=='srv'?'tv.run.srv':'tv.run.web',{a:TVA.done,b:TVA.tot})}</small><button class="btn sm" id="tvstop">${T('tv.stop')}</button></div>`;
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
function tvSkills(){
 const D=TV.data||{},all=D.games||[],per=all.filter(g=>g.summary).map(g=>g.summary),Tc=D.tac,lm=lmGet(),Rg=egRes();
 const W=tvWin(per.slice(0,30)),P=per.length>=40?tvWin(per.slice(30,60)):null;
 const tried=REP.filter(r=>lm[r.line.name]),clean=tried.filter(r=>lm[r.line.name].clean),egd=ENDG.filter(e=>Rg[e.id]);
 const drill=tried.length?10*(clean.length+.4*(tried.length-clean.length))/REP.length:null,egv=egd.length?10*egd.reduce((x,e)=>x+(Rg[e.id].help?.6:1),0)/ENDG.length:null;
 const pz=(()=>{const rs=[];if(Tc&&Tc.n)rs.push([Tc.rating,Tc.n]);const lp=TV.rt&&TV.rt.li&&TV.rt.li.puzzle;if(lp)rs.push([lp.r,lp.n]);const tn=rs.reduce((x,[r,n])=>x+n,0);return tn>=5?tvCl((rs.reduce((x,[r,n])=>x+r*n,0)/tn-500)/200):null})();
 const calc=w=>{const mg=w.motG>=3&&w.moves;return{
  open:tvCl(tvMix([w.o&&tvSc(w.o.r,TVREF.ph),drill])),mid:tvCl(w.m&&tvSc(w.m.r,TVREF.ph)),end:tvCl(tvMix([w.e&&tvSc(w.e.r,TVREF.ph),egv])),
  tac:tvCl(tvMix([mg?tvSc((w.mot.mate+w.mot.other)/w.moves,TVREF.tac):null,pz])),safe:tvCl(mg?tvSc((w.mot.hang+w.mot.mated)/w.moves,TVREF.safe):null)}};
 const cur=calc(W),pre=P?calc(P):null,sk={W,P,pz};
 const n={open:(W.o?W.o.g:0)+tried.length,mid:W.m?W.m.g:0,end:(W.e?W.e.g:0)+egd.length,tac:W.motG+(pz!=null?5:0),safe:W.motG};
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
function tvTacPlan(th,which){
 const sk=TV.sk||tvSkills(),m=(sk.W&&sk.W.mot)||{hang:0,mate:0,mated:0,other:0},games=sk.W?sk.W.motG:0,D=TV.data||{};
 const r=(TV.rt&&TV.rt.li&&TV.rt.li.puzzle&&TV.rt.li.puzzle.r)||(D.tac&&D.tac.n?D.tac.rating:0)||1000;
 if(which=='safe'){
  if(games>=3&&m.hang+m.mated>=2)return m.hang>=m.mated?{theme:'hangingPiece',why:T('tv.mot.hang',{n:m.hang})}:{theme:'defensiveMove',why:T('tv.mot.mated',{n:m.mated})};
  return{theme:'hangingPiece',why:T('tv.mot.default',{r})}}
 if(th)return{theme:th[0],why:T('tv.mot.app',{t:`<strong>${esc(tvTheme(th[0],th[1]))}</strong>`,ok:th[1].ok,n:th[1].n})};
 if(games>=3&&m.mate>=2&&m.mate>=m.other/2)return{theme:r<1200?'mateIn1':'mateIn2',why:T('tv.mot.mate',{n:m.mate})};
 if(games>=3&&m.other>=2)return{theme:'fork',why:T('tv.mot.other',{n:m.other})};
 return{theme:r<1300?'hangingPiece':r<1700?'fork':'discoveredAttack',why:T('tv.mot.default',{r})};
}
function tvTheme(k,o){const t=T('theme.'+k);return t=='theme.'+k?(o&&o.name)||k:t}
const TVICO={open:'♞',mid:'⚔️',end:'♚',tac:'🧩',safe:'🛡️'};
function tvRow(name,meta,v,go,ico){const w=v==null?0:Math.max(3,v*10),c=v==null?'':v>=6.5?'':v>=4?'mid':'low';
 const col=v==null?['#b4b2a9','#5f5e5a']:v>=6.5?['#6fb37f','#1f5c33']:v>=4?['#d9a84a','#7a5410']:['#d9705a','#7a2410'];
 const ic=ico||(go&&go.startsWith('games')?'📊':go&&go.startsWith('mist')?'⚠️':go&&go.startsWith('repi')?'♞':go==null&&TV.f=='open'?'📖':TVICO[TV.f]||'♟');
 let cr='';try{cr=hjCrest({ico:ic,col,ok:true},true)}catch(e){stErr(e)}
 return`<div class="tvr tvrt${go?' go':''}"${go?` data-go="${esc(go)}"`:''}>${cr}<div class="tvrx"><div class="tvrh"><b>${esc(name)}</b><span>${v==null?'–':Math.round(v*10)+' %'}</span></div><div class="tvb"><i class="${c}" style="width:${w}%"></i></div><small>${meta}</small></div></div>`}
function tvFilter(f){TV.f=f;ls.set('ot-tvf',f);tvList()}
function tvList(){
 const D=TV.data||{},all=D.games||[],Tc=D.tac,f=TVK.includes(TV.f)?TV.f:'open',sk=TV.sk||tvSkills(),W=sk.W,P=sk.P;let h='';
 $('tvf').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f==f));
 const win=`<p class="tvh">${T('tv.l.window',{n:W.g})}</p>`;
 const phRow=k=>{const w=W[k],p=P&&P[k];if(!w)return'';const v=tvSc(w.r,TVREF.ph),pv=p?tvSc(p.r,TVREF.ph):null;
  return tvRow(T('tv.l.phase'),T('tv.l.rateline',{b:NF(w.b/w.n*10),m:NF(w.m/w.n*10),i:NF(w.i/w.n*10),n:w.n})+(pv!=null?' · '+T('tv.l.before',{v:Math.round(pv*10)+' %'}):''),v,'games')};
 const motRow=(k,ref)=>{if(!W.motG)return'';const c=W.mot[k],r=W.moves?c/W.moves:0;return tvRow(T('tv.l.mot.'+k)+' – '+T('own.practise')+' →',T('tv.l.motmeta',{n:c,r:NF(r*10)}),tvSc(r,ref),'mist:'+k)};
 if(f=='open'){const lm=lmGet();h+=win+phRow('o');
  {const due=srsCount();h+=`<p class="tvh">${T('tv.l.rep')}${due?' · <span class="srsd">'+esc(T('srs.today',{n:due}))+'</span>':''}</p>`}
  h+=REP.map((r,i)=>{const e=lm[r.line.name];return tvRow(r.line.name,`${T(r.side=='w'?'tv.l.white':'tv.l.black')} · ${esc(srsLbl(e))}${e?' · '+T('tv.l.practised',{n:e.n}):''}`,e?Math.min(10,2+2*(e.box||(e.clean?1:0))):null,'repi:'+i)}).join('');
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
 $('tvlist').innerHTML=h;
 $('tvlist').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>tvGo(b.dataset.go));
}
function tvGo(k){
 if(k.startsWith('mist:')){TC.own={t:k.slice(5),list:null,i:0};ls.set('ot-lsub','taktik');if(view=='taktik')tacOpen();else guard(()=>setView('taktik'));return}
 if(k=='sync'){tvResync();return}if(k=='quick'){tvAnalyzeAll();return}
 if(k.startsWith('tac:')){TC.own=null;const t=k.slice(4);TC.theme=t;ls.set('ot-tth',t);TC.level='auto';ls.set('ot-tlv','auto');ls.set('ot-lsub','taktik');guard(()=>setView('taktik'));return}
 if(k=='tac'){ls.set('ot-lsub','taktik');guard(()=>setView('taktik'));return}
 if(k=='end'){ls.set('ot-lsub','endspiel');guard(()=>setView('endspiel'));return}
 if(k.startsWith('repi:')){const i=k.slice(5);guard(()=>{if(view!='auto')setView('auto');$('rep').value=i;$('rep').onchange()});return}
 if(k=='rep'||k=='open'){guard(()=>setView(ls.get('ot-openmode','auto')=='man'?'man':'auto'));return}
 if(k=='games'){ls.set('ot-usub','game');guard(()=>setView('game'));return}
 if(k=='spiel'){guard(()=>setView('spiel'));return}
}
/* ================= Fortschritt über Wochen ================= */
function tvSpark(pts,o){const W=300,H=74,pd=6;if(pts.length<2)return'';const ys=pts.map(p=>p[1]),mn=Math.min(...ys),mx=Math.max(...ys),rg=Math.max(o.minRange||1,mx-mn),lo=mn-(rg-(mx-mn))/2;
 const X=i=>pd+i*(W-2*pd)/(pts.length-1),Y=v=>H-pd-(v-lo)/rg*(H-2*pd);
 const d=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' '),a=d+` L${X(pts.length-1).toFixed(1)} ${H} L${X(0).toFixed(1)} ${H}Z`;
 const last=pts[pts.length-1][1],first=pts[0][1],dl=last-first;
 return`<div class="tvpg"><div class="tvpgh"><span>${esc(o.title)}</span><b>${o.fmt(last)}</b><small class="${dl>0==!o.lowGood?'up':dl==0?'':'dn'}">${dl>0?'+':''}${o.fmt(dl)}</small></div>
 <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(o.title)}"><path d="${a}" class="ar"/><path d="${d}" class="ln"/><circle cx="${X(pts.length-1)}" cy="${Y(last)}" r="3.5" class="pt"/></svg>
 <div class="tvpgx"><span>${esc(pts[0][0])}</span><span>${esc(pts[pts.length-1][0])}</span></div></div>`}
function tvProg(){const el=$('tvprog');if(!el)return;const D=TV.data||{},out=[];
 const wk=t=>{const d=new Date(t*1000);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()};
 const by={};(D.games||[]).forEach(g=>{const a=g.summary&&g.summary.acc;if(a==null||!g.played_at)return;const k=wk(g.played_at);(by[k]=by[k]||[]).push(a)});
 const ks=Object.keys(by).map(Number).sort((a,b)=>a-b).slice(-12),fd=t=>new Date(t).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'});
 if(ks.length>=2)out.push(tvSpark(ks.map(k=>[fd(k),Math.round(by[k].reduce((x,y)=>x+y,0)/by[k].length)]),{title:T('prog.acc'),fmt:v=>Math.round(v)+(Math.abs(v)>=0?' %':''),minRange:10}));
 const h=(D.tac&&D.tac.hist)||{},hk=Object.keys(h).sort().slice(-90);
 if(hk.length>=2)out.push(tvSpark(hk.map(k=>[new Date(k).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'}),h[k]]),{title:T('prog.tac'),fmt:v=>String(Math.round(v)),minRange:40}));
 try{const eh=(HJ.s.eloH||[]).slice(-40);if(eh.length>=2)out.unshift(tvSpark(eh.map(x=>[new Date(x.t).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'}),x.r]),{title:'Elo · Schachtrainer',fmt:v=>String(Math.round(v)),minRange:40}))}catch(e){stErr(e)}
 el.innerHTML=out.length?`<p class="tvh">${esc(T('prog.head'))}</p>`+out.join(''):`<p class="hint">${esc(T('prog.none'))}</p>`}
function tvCoSel(){const el=$('tvcosel');if(!el)return;const c=coach();
 el.innerHTML=`<div class="tvcorow"><span class="tvcol0">${esc(LANG=='de'||!LANG?'Dein Trainer':'Your coach')}</span><span class="coav"${hjAv(c.id)}>${c.e}</span><b>${esc(c.n)}</b><button class="lnk" id="tvcochg">${esc(LANG=='de'||!LANG?'ändern':'change')}</button></div>`;
 $('tvcochg').onclick=()=>openCoaches()}
function tvRender(){
 const co=coach(),D=TV.data;
 if(D)try{tvProg()}catch(e){stErr(e)}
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
try{tvCoSel()}catch(e){stErr(e)}
 $('tvhello').innerHTML=coBubHTML(t,'',`<div class="cobtns">${btn.map(([k,l,p])=>`<button class="btn${p?' pri':''}" data-tvgo="${k}">${esc(l)}</button>`).join('')}</div>`);
 {const p=$('tvhello').querySelector('p.clamp');if(p)p.classList.remove('clamp')}
 $('tvhello').querySelectorAll('[data-tvgo]').forEach(b=>b.onclick=()=>tvGo(b.dataset.tvgo));
 $('tvrate').innerHTML=tvRateHTML();tvSync();try{if(!TV.soL){TV.soL=1;soLoad()}}catch(e){stErr(e)}try{wmTiles();if(!TV.wmScan){TV.wmScan=1;wmScanImported()}}catch(e){stErr(e)}
 tvNet(sk);tvList();try{tvCompact()}catch(e){stErr(e)}
}
$('tvf').querySelectorAll('button').forEach(b=>b.onclick=()=>tvFilter(b.dataset.f));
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
function coMenu(){{const t=document.getElementById('swtr');if(t){let a='';try{a=hjAv(coach().id)}catch(x){}t.innerHTML=`<span class="tabav"${a}>${coach().e}</span> `;const x=document.createElement('span');x.className='tabtx';x.textContent=T('tab.trainer');t.appendChild(x)}}const b=document.getElementById('zcoach');if(b){const c=coach();b.textContent=CO.on?T('menu.coach',{c:`${c.e} ${c.n}`}):T('menu.coach.off')}}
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
  <span class="bars"><span>Lob</span><span class="bar l"><i style="width:${c.lob}%"></i></span><span>Kritik</span><span class="bar k"><i style="width:${c.krit}%"></i></span><span></span><small>${c.hints>=99?'Tipps ohne Limit':c.hints?c.hints+(c.hints==1?' Tipp':' Tipps')+' pro Partie':'keine Tipps'} · ${c.take?'Zurücknehmen erlaubt':'kein Zurücknehmen'}</small></span></button>`).join('');
 $('colist').querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>{CO.id=b.dataset.co;CO.on=true;ls.set('ot-coach',CO.id);ls.set('ot-coach-on','1');closeCoaches();coSay(`${coach().n} schaut dir ab jetzt über die Schulter.`,'');coPrefetch();draw();coMenu();if(view=='coach')try{tvRender()}catch(e){stErr(e)}});
}
function openCoaches(){renderCoaches();$('coachw').classList.remove('hide');document.body.classList.add('modal-on')}
function closeCoaches(){$('coachw').classList.add('hide');document.body.classList.remove('modal-on');coUi()}
$('coon').onchange=e=>{if(e.target.checked){e.target.checked=CO.on;openCoaches()}else{CO.on=false;ls.set('ot-coach-on','0');CO.arrows=[];CO.wait=false;coSay('');draw()}};
$('zexpo').onclick=()=>{$('zmenu').classList.add('hide');$('expw').classList.remove('hide');document.body.classList.add('modal-on')};$('expx').onclick=()=>{$('expw').classList.add('hide');document.body.classList.remove('modal-on')};$('expw').onclick=e=>{if(e.target.id=='expw')$('expx').click()};
$('cochg').onclick=openCoaches;$('zcoach').onclick=()=>{$('zmenu').classList.add('hide');openCoaches()};coMenu();$('cowx').onclick=closeCoaches;$('cowoff').onclick=()=>{CO.on=false;ls.set('ot-coach-on','0');closeCoaches();coSay('');draw();coMenu()};
$('cohint').onclick=async()=>{const c=coach();if(!game||game.turn()!=side||CO.used>=c.hints)return;CO.used++;coSay(`${c.n} überlegt …`,'think');coUi();const f=game.fen(),e=await evalPos(f,500);if(!game||game.fen()!=f)return;
 if(e&&e.best){CO.arrows=[['b',e.best]];coSay(coPick(c.hi).replace('{best}',de(uciSan(new Chess(f),e.best))),'')}else coSay('Mir fällt gerade nichts ein.','');draw()};

$('newgame').onclick=()=>{if(view=='spiel'&&chosen()){newBotGame(curChar());return}guard(()=>{reqId++;thinking=false;setMode('play',true)})};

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
 if(sel+n==mv.slice(0,4)){sel=null;hintSq=null;ply++;msg('Richtig: '+de(line.san[ply-1]),'ok');draw();busy=true;setTimeout(()=>{busy=false;autoDrill()},550)}
 else{errs++;errSq=n;sel=null;msg('Nicht die Hauptvariante – versuch es nochmal.','bad');draw();coFly('nachdenklich',n,{text:L2('Nicht die Hauptvariante – nochmal!','Not the main line – try again!')})}
}

/* ---------- PGN ---------- */
function pgn(){
 const t=new Date(),dt=t.getFullYear()+'.'+String(t.getMonth()+1).padStart(2,'0')+'.'+String(t.getDate()).padStart(2,'0'),c=x=>x.replace(/<[^>]+>/g,'').replace(/[{}]/g,'');
 if(mode=='play'&&game){
  const hu=side=='w';let res='*';if(game.in_checkmate())res=game.turn()=='w'?'0-1':'1-0';else if(game.in_draw()||game.in_stalemate())res='1/2-1/2';
  return `[Event "Testpartie: ${line.name}"]\n[Site "Eröffnungstrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${hu?'Ich':'Computer'}"]\n[Black "${hu?'Computer':'Ich'}"]\n[Result "${res}"]\n[Opening "${line.name}"]\n\n${game.pgn().replace(/\[.*\]\n?/g,'').trim()} ${res}\n`}
 return pgnLine(line,dt);
}

function shapes(l,i){if(!l.ann||!l.ann[i])return'';const C={a:'R',p:'G',l:'B'};const cal=l.ann[i].filter(x=>x[0]!='k').map(x=>C[x[0]]+x[1]),csl=l.ann[i].filter(x=>x[0]=='k').map(x=>'Y'+x[1]);return(cal.length?`[%cal ${cal.join(',')}]`:'')+(csl.length?`[%csl ${csl.join(',')}]`:'')}
function pgnLine(l,dt){
 const c=x=>x.replace(/<[^>]+>/g,'').replace(/[{}]/g,''),d=DATA.find(d=>d.lines.includes(l));
 let mv='';l.san.forEach((s,i)=>{if(i%2==0)mv+=(i/2+1)+'. ';else if(l.ch)mv+=(Math.floor(i/2)+1)+'... ';mv+=s+' ';if(l.ch)mv+='{'+shapes(l,i)+' '+c(l.ch.m[i])+'} '});
 const wn=l.vs?l.vs[0]:'Weiß',bn=l.vs?l.vs[1]:l.name;
 const intro=l.ch?c(l.ch.intro):'Strategie: '+c(l.strat);
 const outro=`Weiß achtet auf: ${c(l.w)} Schwarz achtet auf: ${c(l.b)}`+(l.ch?' Merksätze: '+l.ch.merk.map(c).join(' | '):'')+(l.nm?' Namen: '+l.nm.map(c).join(' '):'');
 return `[Event "Eröffnungstraining: ${l.name}"]\n[Site "Eröffnungstrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${wn}"]\n[Black "${bn}"]\n[Result "*"]\n[Opening "${l.name}"]\n\n{${c(l.name)} (${d.label} ${d.name}). ${intro}} ${mv}{${outro}} *\n`;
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
function loadGame(txt){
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
const CL={best:['Bester Zug','#2f7d4f'],good:['Gut','#6b8f71'],inacc:['Ungenau','#d4a017'],mist:['Fehler','#e07b39'],blun:['Patzer','#c0392b'],mmate:['Matt verpasst','#c0392b']};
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
  if(ready){const c=countMine();$('gstats').innerHTML=['mmate','blun','mist','inacc'].map(k=>`<span><i style="background:${CL[k][1]}"></i>${CL[k][0]}: <b>${c[k]||0}</b></span>`).join('')}
 else $('gstats').innerHTML='';
 zSync();
}
function countMine(){const c={};GV.cls.forEach((x,i)=>{if(x&&myMove(i))c[x.k]=(c[x.k]||0)+1});return c}

/* ---- Schlüsselmomente: deine Fehler + starke Züge ---- */
const BADGE={book:['T','#3a7dd6'],mmate:['#','#c0392b'],blun:['??','#c0392b'],mist:['?','#e07b39'],inacc:['?!','#d4a017'],great:['!','#2f7d4f'],best:['★','#2f7d4f'],good:['✓','#6b8f71']};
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
 const best=a&&a.best?sanNum(fen,pvSan(fen,[a.best],1)):null,line=a?sanNum(fen,pvSan(fen,a.pv,5)):'';
 const reply=b&&b.best?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv,1)):null;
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
 const data=`Zug des Nutzers: ${sanNum(fen,[GV.san[k]])} – Analyse: ${LABEL[kd]}.\nStellung vor dem Zug (FEN): ${fen}\n${asciiBoard(fen)}\nStockfish vor dem Zug: ${fmtEval(a)} (Sicht Weiß), beste Fortsetzung ${sanNum(fen,pvSan(fen,a.pv,5))}\nStockfish nach dem Zug: ${fmtEval(b)}, beste Antwort des Gegners ${b&&b.pv?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv,3)):'–'}\nLetzte Züge: ${sanNum(GV.fens[Math.max(0,k-6)],GV.san.slice(Math.max(0,k-6),k))}${bookInfo}`;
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
function zSetMode(m){Z.mode=m;if(typeof renderList=='function'&&window.__SERVER)setTimeout(renderList,0);$('zen').classList.toggle('plain',m=='plain');$('zx').style.visibility=m=='puzzle'?'visible':'hidden';$('ztitletx').textContent=m=='puzzle'?'Fehler-Puzzle':m=='analysis'?'Partieanalyse':'Partie';$('gstart').classList.toggle('on',m=='analysis');$('gpuzzle').classList.toggle('on',m=='puzzle')}
function openZen(passive){
 if(!GV.cls.length){zPlain();return}
 zSetMode('analysis');$('zeval').style.visibility='visible';Z.open=view=='game';Z.flip=GV.my=='b';Z.prev=null;
 const keys=keyMoves();if(passive){Z.open=true;goPos(0);Z.open=view=='game';return}goMove(keys.length?keys[0]:GV.san.length-1);
 log('Fokus','Fehleranalyse geöffnet');
}
function closeZen(){
 if(chatAbort)chatAbort.abort();
 P.busy=false;sheet(null);if(GV.cls.length&&GV.myKnown)openZen(true);else zPlain();gRender();
}
function goMove(k){Z.hinted=false;Z.why=false;Z.hint=null;Z.st='view';Z.k=k;Z.i=k+1;Z.sel=null;Z.tries=0;Z.msg='';Z.fen=null;renderZen();if(isErr(k)||kind(k)=='great')claudeComment(k);if(Z.solve&&Z.mode=='analysis'&&isErr(k))zBetter()}
function zNavLbl(){if(ZV){$('zprev').disabled=false;$('zfirst').disabled=false;$('znext').disabled=true;$('zlast').disabled=false;$('zvlbl').textContent=T('var.lbl',{n:ZV.g.history().length});return}$('zfirst').disabled=$('zprev').disabled;$('zlast').disabled=$('znext').disabled;
 let t='';if(Z.mode=='puzzle'){const N=(P.list||[]).length;t=N?`Puzzle ${P.n+1} / ${N}`:''}else{const i=Z.i||0;t=i?`${Math.floor((i-1)/2)+1}${(i-1)%2?'…':'.'} ${de(GV.san[i-1]||'')}`:'Start'}
 $('zvlbl').textContent=t}
function goPos(i){ZV=null;Z.hinted=false;Z.hint=null;i=Math.max(0,Math.min(GV.san.length,i));Z.st='view';Z.i=i;Z.k=i>0?i-1:null;Z.sel=null;Z.msg='';Z.fen=null;renderZen()}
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
 cgRender($('zboard'),{fen,flip:Z.flip,last,onTap:n=>{if(has&&GV.myKnown&&!GV.busy)zVarTap(n)}});
 $('zov').innerHTML='';$('zevaltx').textContent=has?`${Z.i}/${n}`:'';$('zevalfill').style.width='0';
 const ic=$('zicon'),num=$('znum'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc');ic.textContent='';ic.style.background='transparent';$('zev').textContent='';src.textContent='';tx.className='ztext';
 num.textContent=has&&Z.i>0?GV.fens[Z.i-1].split(' ')[5]+(GV.fens[Z.i-1].split(' ')[1]=='w'?'.':'…'):'';
 if(!has){lb.textContent='Noch keine Partie geöffnet';tx.innerHTML='Tippe oben auf <b>⋯ → Partien importieren</b>, um Partien von Lichess oder Chess.com zu holen, eine PGN einzufügen oder eine Datei zu laden'+(window.__SERVER?' – oder wähle eine Partie aus deiner Liste.':'.')}
 else if(!GV.myKnown){lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Welche Farbe hattest du?';tx.innerHTML=`${Z.i>0?'Welche Farbe hattest du? ':''}Dann analysiert Stockfish deine Züge.<div class="zplainbtns"><button class="btn" data-zc="w">♔ Weiß</button><button class="btn" data-zc="b">♚ Schwarz</button></div>`;
  tx.querySelectorAll('[data-zc]').forEach(b=>b.onclick=()=>{const t=$('gcolor').querySelector(`[data-c=${b.dataset.zc}]`);if(t)t.click()})}
 else if(GV.busy){lb.textContent='Stockfish analysiert …';tx.textContent='Das dauert beim ersten Mal ca. 30–60 Sekunden. Den Fortschritt siehst du unten.'}
 else{lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Startstellung';tx.innerHTML=`Mit ‹ › gehst du durch die Partie.<div class="zplainbtns"><button class="btn pri" data-za="a">Fehleranalyse starten</button><button class="btn" data-za="p">Fehler-Puzzle</button></div>`;
  tx.querySelectorAll('[data-za]').forEach(b=>b.onclick=()=>$(b.dataset.za=='a'?'gstart':'gpuzzle').click())}
 $('ztrack').innerHTML=`<i class="zline"></i>`+(has?`<span class="zcur" style="left:${n?Z.i/n*100:0}%"></span>`:'');
 $('zprev').disabled=!has||Z.i==0;$('znext').disabled=!has||Z.i==n;zNavLbl();
}
function zFen(){return Z.fen||GV.fens[Z.i]}
function zLast(){if(Z.st=='try')return null;if(Z.st=='show'||Z.st=='solved')return Z.u;return Z.i>0?GV.uci[Z.i-1]:null}
function renderZen(){
 if(ZV&&Z.open&&Z.mode!='puzzle'){renderVar();return}
 if(Z.open&&!chatAbort&&!$('zsheet').classList.contains('hide')&&Z.mode!='puzzle'){const i=ctxIdx();if(i!=null&&i!==GV.i){GV.i=i;setTimeout(()=>renderChat(),0)}}
 if(!Z.open)return;
 if(Z.mode=='plain'){renderPlain();return}
 if(!$('zsheet').classList.contains('hide')){GV.i=Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k);renderChat()}
 if(Z.mode=='puzzle'){renderPuzzle();return}
 const fen=zFen(),B=parse(fen.split(' ')[0]),last=zLast();
 // Brett
 const badgeSq=(Z.st=='view'&&Z.k!==null)?GV.uci[Z.k].slice(2,4):null,bk=Z.k!==null?kind(Z.k):null;const bdg={};if(badgeSq&&bk&&BADGE[bk]&&bk!='good')bdg[badgeSq]=`<span class="badge" style="background:${BADGE[bk][1]}">${BADGE[bk][0]}</span>`;
 const mk={};if(Z.hint)mk[Z.hint]='hint';
 cgRender($('zboard'),{fen,flip:Z.flip,last,sel:Z.sel,marks:mk,badges:bdg,onTap:zTap});const zb=$('zboard');
 zAnimate();
 // Pfeile
 let arrows=[];
 if(Z.st=='show'&&Z.k!==null)arrows=[['x',GV.uci[Z.k].slice(0,4)],['b',tgt(Z.k).slice(0,4)]];
 const sv=$('zov');
 sv.innerHTML=arrows.length?'<defs>'+['x','b'].map(k=>`<marker id="z${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL[k]}"/></marker>`).join('')+'</defs>'+arrows.map(([k,v])=>{const p=s=>{const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(Z.flip?7-f:f)+.5,(Z.flip?r:7-r)+.5]};const[x1,y1]=p(v.slice(0,2)),[x2,y2]=p(v.slice(2,4)),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);return`<line x1="${x1}" y1="${y1}" x2="${x2-dx/L*.3}" y2="${y2-dy/L*.3}" stroke="${COL[k]}" stroke-width=".14" stroke-linecap="round" opacity=".85" marker-end="url(#z${k})"/>`}).join(''):'';
 // Bewertung (aus deiner Sicht)
 const e=Z.st=='try'?GV.an[Z.k]:GV.an[Z.i];
 if(e){const v=pov(e,GV.my);$('zevalfill').style.width=((v+1)/2*100)+'%';const mine={cp:e.cp===null||e.cp===undefined?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate===null||e.mate===undefined?null:(GV.my=='w'?e.mate:-e.mate)};$('zevaltx').textContent=fmtEval(mine)}
 // Karte
 zCard();
 // Zeitleiste
 const n=GV.san.length,keys=keyMoves();
 $('ztrack').innerHTML=`<i class="zline"></i>`+keys.map(k=>`<button class="zdot" data-k="${k}" style="left:${(k+1)/n*100}%;background:${BADGE[kind(k)][1]}" aria-label="Zug ${GV.fens[k].split(' ')[5]}: ${LABEL[kind(k)]}"></button>`).join('')+`<span class="zcur" style="left:${Z.i/n*100}%"></span>`;
 $('ztrack').querySelectorAll('.zdot').forEach(b=>b.onclick=()=>goMove(+b.dataset.k));
 // Knöpfe
 const err=isErr(Z.k);
 $('zshow').disabled=!(err&&Z.st!='solved'&&!Z.busy);
 $('zshow').textContent=Z.st=='show'?(Z.solve?'Nochmal':'Zurück'):Z.st=='try'?(Z.hinted?'Lösung':'Tipp'):(Z.solve?'Tipp':'Besser');
 $('zbetter').classList.add('hide');$('zsolvet').textContent=Z.solve?T('menu.solve.off'):T('menu.solve.on');
 $('zgo').textContent=nextKey()===null?'Fertig':'Weiter';
 $('zprev').disabled=Z.st!='view'||Z.i==0;$('znext').disabled=Z.st!='view'||Z.i==n;zNavLbl();
}
function zCard(){
 const k=Z.k,ic=$('zicon'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc'),num=$('znum'),ev=$('zev');
 if(k===null){ic.textContent='';ic.style.background='transparent';num.textContent='';lb.textContent='Startstellung';tx.textContent='Mit › gehst du Zug für Zug, mit „Weiter“ springst du zum nächsten wichtigen Moment.';src.textContent='';ev.textContent='';return}
 const kd=kind(k)||'good',fen=GV.fens[k],mine=myMove(k);
 num.textContent=fen.split(' ')[5]+(fen.split(' ')[1]=='w'?'.':'…');
 ic.textContent=BADGE[kd][0];ic.style.background=BADGE[kd][1];
 lb.textContent=mine?LABEL[kd]:'Zug des Gegners';
 ev.textContent=Z.st=='view'&&GV.an[k+1]?fmtEval({cp:GV.an[k+1].cp===null?null:(GV.my=='w'?GV.an[k+1].cp:-GV.an[k+1].cp),mate:GV.an[k+1].mate===null?null:(GV.my=='w'?GV.an[k+1].mate:-GV.an[k+1].mate)}):'';
 if(Z.st=='try'){lb.textContent='Finde den besseren Zug';tx.textContent=(Z.msg||`In der Partie hast du ${de(GV.san[k])} gespielt. Welcher Zug ist besser?`);src.textContent=Z.tries?`${Z.tries} Versuch${Z.tries>1?'e':''}`:'';tx.className='ztext'+(Z.msgBad?' bad':'');return}
 tx.className='ztext';
 if(Z.st=='solved'||Z.st=='show'){const a=GV.an[k];if(Z.st=='solved'){lb.textContent='Gelöst';ic.textContent='✓';ic.style.background='#2f7d4f'}renderComment(tx,{label:isBook(k)?'Theorie':'',kurz:Z.msg||(isBook(k)?'So geht die Theorie:':'So geht es besser:'),besser:isBook(k)?theoryLine(k,4):sanNum(fen,pvSan(fen,a.pv,4)),warum:''});src.textContent='Stockfish';return}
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
  const t=document.createElement('button');t.className='zwhy';t.textContent=open?'Weniger':'Warum?';t.onclick=()=>{Z.why=!Z.why;renderComment(el,c)};if(open){el.appendChild(w);el.appendChild(t)}else{el.appendChild(t);el.appendChild(w)}}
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
 if(!isErr(Z.k))return;
 if(Z.st=='try'){if(Z.hinted){zShow();return}const b=tgt(Z.k);Z.hinted=true;Z.hint=b.slice(0,2);Z.msg='Tipp: Diese Figur zieht. Nochmal tippen zeigt die Lösung.';Z.msgBad=false;renderZen();return}
 if(Z.st=='show'){goMove(Z.k);return}
 Z.hinted=false;if(!Z.solve){Z.solve=true;ls.set('ot-zsolve','1')}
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
 const e=await evalPos(g.fen(),500);Z.busy=false;
 if(!e||e.src=='keine'||(e.depth<8&&e.src!='Regel')){Z.msg='Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';Z.msgBad=true;log('Üben','Prüfung unsicher → nicht gewertet');renderZen();return}
 const drop=pov(a,me)-pov(e,me),ok=isMateFor(a,me)?(isMateFor(e,me)||e.mate===0):drop<0.08;
 if(ok){zSolved(u,'Auch gut – fast so stark wie der beste Zug.');return}
 Z.msg=`${de(m.san)} ist nicht besser (${fmtEval(e)}). Versuch es nochmal${Z.tries>=2?' oder nimm einen Tipp':''}.`;Z.msgBad=true;renderZen();
}
function zRecord(k,r){if(!puzzleList().includes(k))return;loadPRes();P.res[k]=r;savePRes()}
function zSolved(u,text){zRecord(Z.k,Z.hinted||Z.tries>1?'retry':'ok');Z.hint=null;const g=new Chess(GV.fens[Z.k]);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});Z.st='solved';Z.u=u;Z.fen=g.fen();Z.msg=text+(Z.tries>1?` (${Z.tries} Versuche)`:'');log('Üben',`Zug ${Z.k+1}: gelöst nach ${Z.tries} Versuch(en)`);renderZen()}
/* Bodenblätter: Chat, Protokoll */
function sheet(id){$('zlogsheet').classList.toggle('hide',id!='zlogsheet');$('zsheet').classList.toggle('hide',id!='zsheet');$('zen').classList.toggle('chat-on',id=='zsheet');$('zmenu').classList.add('hide');if(id=='zlogsheet'){renderLog();if(window.__SERVER)srvUsage()}if(id=='zsheet')renderChat();}

/* ================= Fehler-Puzzle (gleicher Fokus-Rahmen wie die Analyse) ================= */
const P={list:[],n:0,res:{},k:null,fen:null,pv:[],step:0,state:'try',tries:0,hint:null,usedHelp:false,sel:null,busy:false,msg:'',bad:false,last:null,anim:null,why:false};
function puzzleList(){return GV.cls.map((c,k)=>k).filter(k=>myMove(k)&&GV.cls[k]&&(isBook(k)||(!GV.cls[k].unsure&&['mmate','blun','mist'].includes(kind(k))&&GV.an[k]&&GV.an[k].best)))}
function loadPRes(){try{P.res=JSON.parse(ls.get('ot-pz-'+GV.id,'{}'))||{}}catch(e){P.res={}}}
function savePRes(){ls.set('ot-pz-'+GV.id,JSON.stringify(P.res));if(window.__SERVER)srvSave({puzzles:P.res,summary:srvSummary()})}
function openPuzzle(onlyFailed){
 if(!GV.cls.length)return;
 loadPRes();let L=puzzleList();if(onlyFailed){const f=L.filter(k=>P.res[k]!='ok');if(f.length)L=f}
 if(!L.length){$('gstarthint').textContent='Keine Fehler-Puzzles – in dieser Partie gibt es keine klaren Fehler.';return}
 zSetMode('puzzle');Z.open=true;Z.flip=GV.my=='b';
 P.list=L;startP(0);log('Puzzle',`${L.length} Puzzles gestartet${onlyFailed?' (nur nicht gelöste)':''}`);
}
function startP(n){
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
  const e=await evalPos(g.fen(),500);P.busy=false;
  if(!e||e.src=='keine'||(e.depth<8&&e.src!='Regel')){P.msg='Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';P.bad=true;log('Puzzle','Prüfung unsicher → nicht gewertet');renderPuzzle();return}
  const me=pMe(),ref=P.step==0?GV.an[P.k]:null;
  if(pMate())ok=isMateFor(e,me)||e.mate===0;
  else if(ref)ok=pov(ref,me)-pov(e,me)<0.08;
  if(ok){P.pv=P.pv.slice(0,P.step).concat([u]).concat(e.pv||[])}
 }
 if(!ok){P.tries++;P.msg=`${de(m.san)} ist nicht der richtige Zug.${P.tries>=2?' Nimm einen Tipp.':' Versuch es nochmal.'}`;P.bad=true;renderPuzzle();coFly('nachdenklich',m.to,{board:$('zboard'),flip:Z.flip,text:L2(`${de(m.san)} ist es nicht – nochmal?`,`${m.san} isn't it – again?`)});return}
 const r=pApply(u);P.step++;P.msg='';P.bad=false;P.hint=null;
 if(!pMate()||r.g.in_checkmate()||P.step>=P.pv.length){pDone(true);return}
 // Antwort des Gegners
 P.busy=true;P.msg='Richtig! Der Gegner antwortet …';renderPuzzle();
 setTimeout(async()=>{
  let rep=P.pv[P.step];if(!rep){const e=await evalPos(P.fen,400);rep=e.best;P.pv=P.pv.concat(e.pv||[])}
  if(rep){pApply(rep);P.step++}
  P.busy=false;P.msg='Und jetzt?';renderPuzzle();
 },550);
}
function pDone(solved){
 P.state=solved?'solved':'failed';P.why=false;try{const last=(P.pv[Math.max(0,P.step-1)]||'').slice(2,4);if(last)setTimeout(()=>coFly(solved?(P.tries||P.usedHelp?'stolz':'begeistert'):'besorgt',last,{board:$('zboard'),flip:Z.flip,text:solved?(P.tries||P.usedHelp?L2('Gelöst – mit Anlauf.','Solved – eventually.'):L2('Auf Anhieb! Stark.','First try! Strong.')):L2('So wär’s gegangen.','This is how it works.')}),80)}catch(e){stErr(e)}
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
 const tick=()=>{if(i>=steps.length||!Z.open||Z.mode!='puzzle'){P.busy=false;pDone(false);return}if(!pApply(steps[i])){P.busy=false;pDone(false);return}P.step++;i++;renderPuzzle();setTimeout(tick,650)};
 tick();
}
function pNext(){if(P.n+1<P.list.length)startP(P.n+1);else{P.state='done';renderPuzzle();log('Puzzle','Runde beendet')}}
function renderPuzzle(){
 if(!Z.open||Z.mode!='puzzle')return;
 if(!$('zsheet').classList.contains('hide'))renderChat();
 const done=P.state=='done',fen=done?GV.fens[P.list[P.list.length-1]]:P.fen,B=parse(fen.split(' ')[0]);
 const bdg={};if((P.state=='solved'||P.state=='failed')&&P.last)bdg[P.last.slice(2,4)]=`<span class="badge" style="background:${P.state=='solved'?'#2f7d4f':'#c0392b'}">${P.state=='solved'?'✓':'✗'}</span>`;
 const mk={};if(P.hint)mk[P.hint]='hint';
 cgRender($('zboard'),{fen,flip:Z.flip,last:!done&&P.last?P.last:null,sel:P.sel,marks:mk,badges:bdg,onTap:pTap});const zb=$('zboard');$('zov').innerHTML='';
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
  ic.textContent='🏁';ic.style.background='#2f7d4f';num.textContent='';lb.textContent='Runde geschafft';
  renderCommentP(tx,{kurz:`${ok} von ${N} auf Anhieb gelöst${retry?`, ${retry} mit Hilfe`:''}.`,besser:'',warum:''});src.textContent='';
 }else{
  num.textContent=`${P.n+1}/${N}`;const me=pMe()=='w'?'Weiß':'Schwarz';
  if(P.state=='try'){
   ic.textContent='?';ic.style.background='#3a7dd6';lb.textContent=`${me} am Zug`;
   const a=GV.an[P.k],mate=pMate()&&a.mate?Math.abs(a.mate):0;
   renderCommentP(tx,{kurz:P.msg||(isBook(P.k)?`Finde den Theoriezug (${GV.op.line.name}).`:mate?`Finde das Matt in ${mate}.`:'Finde den besten Zug.'),bad:P.bad,besser:'',warum:`In deiner Partie hast du hier ${sanNum(GV.fens[P.k],[GV.san[P.k]])} gespielt – ${LABEL[kind(P.k)]}.`});
   src.textContent=P.tries?`${P.tries} Fehlversuch${P.tries>1?'e':''}`:'';
  }else{
   const s=P.state=='solved';ic.textContent=s?'✓':'✗';ic.style.background=s?'#2f7d4f':'#c0392b';
   lb.textContent=s?(P.res[P.k]=='ok'?'Gelöst!':'Gelöst'):'Lösung angesehen';
   const c=GV.cm[P.k],cc=c&&c.src=='claude'?c:autoComment(P.k),fen0=GV.fens[P.k];
   renderCommentP(tx,{kurz:cc.kurz,besser:sanNum(fen0,pvSan(fen0,P.pv,pMate()?P.step:3)),warum:cc.warum});
   src.textContent=c&&c.src=='claude'?'Kommentar: Claude · geprüft mit Stockfish':GV.cmPending===P.k?'Claude schreibt einen Kommentar …':'Automatischer Kommentar aus Stockfish-Daten';
  }
 }
 // Fortschritt
 const col={ok:'#2f7d4f',retry:'#d4a017',fail:'#c0392b'};
 $('ztrack').innerHTML=`<i class="zline"></i>`+P.list.map((k,i)=>`<button class="zdot pz" data-n="${i}" style="left:${N==1?50:(i/(N-1))*100}%;background:${col[P.res[k]]||'var(--mute)'};opacity:${P.res[k]?1:.35}" aria-label="Puzzle ${i+1}"></button>`).join('')+(done?'':`<span class="zcur" style="left:${N==1?50:(P.n/(N-1))*100}%"></span>`);
 $('ztrack').querySelectorAll('.zdot').forEach(b=>b.onclick=()=>{if(!P.busy)startP(+b.dataset.n)});
 $('zprev').disabled=done||P.n==0||P.busy;$('znext').disabled=done||P.n>=N-1||P.busy;zNavLbl();
 // Knöpfe
 const t=P.state=='try';
 $('zshow').textContent=done?'Alle nochmal':(P.hinted?'Lösung':'Tipp');$('zbetter').textContent=done?'Nur ungelöste':'Chat';$('zgo').textContent=done?'Schließen':(t?'Überspringen':(P.n+1<N?'Nächstes':'Fertig'));
 $('zbetter').classList.toggle('hide',!done);$('zshow').disabled=!done&&(!t||P.busy);$('zbetter').disabled=!done&&!SAMPLE;$('zbetter').classList.toggle('on',!done&&!$('zsheet').classList.contains('hide'));$('zgo').disabled=P.busy;
 $('zgo').classList.toggle('pri',!t||done);
}
function renderCommentP(el,c){
 el.innerHTML='';const p=document.createElement('p');p.className='zk'+(c.bad?' bad':'');p.textContent=c.kurz;el.appendChild(p);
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
 $('gt-imp').classList.toggle('hide',tb!='imp');$('gt-exp').classList.toggle('hide',tb!='exp');$('gt-sync').classList.toggle('hide',tb!='sync');
 $('imptitle').textContent=tb=='sync'?T('menu.sync'):tb=='imp'?'Partien importieren':'Partien exportieren';
 if(tb=='sync')syncOpen();
 $('impw').classList.remove('hide');document.body.classList.add('modal-on');
 if(tb=='imp'){$('gerr').textContent='';}
}
/* Mehrere Partien in einem PGN trennen (z. B. White-Pawn-Export) */
function splitPgn(txt){
 const out=[];let cur=[],moves=false,tags=new Set();
 const flush=()=>{const s=cur.join('\n').trim();if(s)out.push(s);cur=[];moves=false;tags=new Set()};
 for(const ln of String(txt).replace(/\r/g,'').split('\n')){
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
 if(window.__SERVER&&src)srvAddCurrent(src);return true;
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
   $('gimpmsg').textContent=m;log('Import',m);await loadList(true);if(j.new||j.dup)gTab('list');$('glmsg').textContent=m}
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
 $('zgo').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done'){closeZen();return}if(P.state=='try')P.res[P.k]=P.res[P.k]||'fail',savePRes();pNext();return}const nx=nextKey();if(nx===null){goPos(GV.san.length);$('ztext').textContent='Fehleranalyse abgeschlossen – du hast alle wichtigen Momente gesehen.';return}goMove(nx)};
 $('zfirst').onclick=()=>{if(ZV){zVarExit();return}if(Z.mode=='puzzle'){if(!P.busy)startP(0);return}goPos(0)};$('zlast').onclick=()=>{if(ZV){zVarExit();return}if(Z.mode=='puzzle'){if(!P.busy&&P.list)startP(P.list.length-1);return}goPos(GV.san.length)};
$('zprev').onclick=()=>{if(ZV){ZV.g.undo();ZV.ev=null;ZV.sel=null;if(!ZV.g.history().length){zVarExit();return}zVarEval();renderZen();return}if(Z.mode=='puzzle'){if(P.n>0&&!P.busy)startP(P.n-1);return}goPos(Z.i-1)};$('znext').onclick=()=>{if(Z.mode=='puzzle'){if(P.n<P.list.length-1&&!P.busy)startP(P.n+1);return}goPos(Z.i+1)};
 $('zshow').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done')openPuzzle(false);else pHint();return}zBetter()};$('zbetter').onclick=()=>{if(Z.mode=='puzzle'){if(P.state=='done')openPuzzle(true);else{GV.i=P.k;sheet($('zsheet').classList.contains('hide')?'zsheet':null);renderPuzzle()}return}GV.i=Z.st=='view'?Z.i:Z.k;sheet($('zsheet').classList.contains('hide')?'zsheet':null);renderZen()};
 $('zsolvet').onclick=()=>{Z.solve=!Z.solve;ls.set('ot-zsolve',Z.solve?'1':'0');$('zmenu').classList.add('hide');if(Z.mode!='analysis')return;if(!Z.solve&&Z.k!==null&&Z.st!='view')goMove(Z.k);else if(Z.solve&&Z.st=='view'&&isErr(Z.k))zBetter();else renderZen()};
Z.solve=ls.get('ot-zsolve','0')=='1';
function tapZone(el,prev,next){el.addEventListener('click',e=>{if(e.target.closest('button,a,summary,input,select,textarea,label,details,.confirm'))return;if(getSelection&&String(getSelection()).length)return;const r=el.getBoundingClientRect(),b=$(e.clientX-r.left<r.width/2?prev:next);if(b&&!b.disabled&&!b.closest('.hide'))b.click()})}
tapZone($('ocard'),'bp','bn');tapZone(document.querySelector('#zen .zcard'),'zprev','znext');
$('zchatb').onclick=()=>{GV.i=Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k);sheet($('zsheet').classList.contains('hide')?'zsheet':null);if(Z.mode=='puzzle')renderPuzzle()};
 $('zmenub').onclick=e=>{e.stopPropagation();const gm=!$('gmain').classList.contains('hide');['zsolvet','zflip','zlog'].forEach(id=>$(id).classList.toggle('hide',!gm));$('zexpo').classList.toggle('hide',gm||view=='spiel'||view=='gegner');$('zmenu').classList.toggle('hide')};
 document.addEventListener('click',e=>{if(!e.target.closest('#zmenu')&&!e.target.closest('#zmenub'))$('zmenu').classList.add('hide')});
 $('zimp').onclick=()=>gTab('imp');$('zsync').onclick=()=>gTab('sync');if(typeof api!='function')$('zsync').classList.add('hide');$('zexp').onclick=()=>gTab('exp');$('impx').onclick=()=>gTab('list');$('impw').onclick=e=>{if(e.target.id=='impw')gTab('list')};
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
 const title=opp?`gegen ${esc(opp[0]||'?')}${opp[1]?' ('+esc(opp[1])+')':''}`:`${esc(g.white||'Weiß')} – ${esc(g.black||'Schwarz')}`;
 let res=g.result||'';if(me&&res){res=res=='1/2-1/2'?'Remis':((res=='1-0')==(me=='w')?'Sieg':(res=='*'?'offen':'Niederlage'))}
 const d=g.played_at?new Date(g.played_at*1000).toLocaleDateString('de-DE'):'';
 const s=g.summary;let badge='<span class="gl-na">noch nicht analysiert</span>';
 if(s){const parts=[['mmate','#'],['blun','??'],['mist','?'],['inacc','?!']].filter(([k])=>s[k]).map(([k,sym])=>`<span class="gl-b" style="background:${CL[k][1]}">${s[k]} ${sym}</span>`);
  if(s.book)parts.push(`<span class="gl-b" style="background:#3a7dd6">Theorie Zug ${esc(String(s.book))}</span>`);
  badge=parts.length?parts.join(''):'<span class="gl-ok">fehlerfrei</span>'}
 const sel=GV.loaded&&GV.srvId==g.id,mode=sel&&typeof Z!='undefined'&&Z.open?(Z.mode=='puzzle'?' · Fehler-Puzzle':Z.mode=='analysis'?' · Fehleranalyse':''):'';
 return `<div class="gl-row${sel?' sel':''}" data-id="${g.id}"><div class="mbw">${miniBoard(g.thumb,me=='b')}${chkOverlay(g.summary)}</div><div class="gl-tx">${sel?`<span class="gl-cur">Ausgewählt${mode}</span>`:''}<div class="gl-t">${title}</div>
  <div class="gl-s"><span class="gl-res ${res=='Sieg'?'win':res=='Niederlage'?'loss':''}">${esc(res)}</span> · ${esc(g.opening||'Eröffnung unbekannt')}</div>
  <div class="gl-s">${esc(d)} · ${esc(SRC[g.source]||g.source)}${g.time_control?' · '+esc(g.time_control):''}</div>
  <div class="gl-bs">${badge}</div>${opp&&opp[0]&&(g.source=="lichess"||g.source=="chesscom")?`<button class="gl-prep" data-pname="${esc(opp[0])}" data-psite="${g.source}">Gegner vorbereiten</button>`:""}</div><button class="gl-del" aria-label="Optionen" data-del="${g.id}">⋯</button></div>`;
}
async function loadList(reset){
 if(L.busy)return;L.busy=true;if(reset){L.offset=0;L.rows=[];L.show=3}
 $('glmsg').textContent=reset?'Lade Partien …':'';
 try{const j=await api(`api/games?offset=${L.offset}&limit=20&source=${L.source}`);L.total=j.total;L.rows=L.rows.concat(j.games);L.offset+=j.games.length;$('glmsg').textContent=L.total?'':'Noch keine Partien gespeichert. Über ⋯ → „Partien importieren“ holst du deine Lichess- und Chess.com-Partien oder lädst PGN-Dateien.'}
 catch(e){$('glmsg').textContent='Liste nicht verfügbar: '+e.message+' – Analyse per PGN funktioniert trotzdem.'}
 L.busy=false;renderList();
}
function renderList(){
 $('glcount').textContent=L.total?`(${L.total})`:'';$('gempty').classList.toggle('hide',GV.loaded);
 let vis=L.rows.slice(0,L.show);const cur=L.rows.find(g=>GV.loaded&&g.id==GV.srvId);if(cur&&!vis.includes(cur))vis=[cur,...vis];
 $('glrows').innerHTML=vis.map(rowHTML).join('');
 $('glmore').classList.toggle('hide',L.show>=L.rows.length&&L.offset>=L.total);
 $('glrows').querySelectorAll('.gl-prep').forEach(b=>b.onclick=e=>{e.stopPropagation();prepFromList(b.dataset.psite,b.dataset.pname)});
 $('glrows').querySelectorAll('.gl-row').forEach(r=>r.onclick=e=>{if(e.target.closest('.gl-del')||e.target.closest('.gl-conf'))return;openSrvGame(+r.dataset.id)});
 $('glrows').querySelectorAll('.gl-del').forEach(b=>b.onclick=e=>{e.stopPropagation();const row=b.closest('.gl-row');
  const old=document.querySelector('.gl-menu');if(old){const same=old.parentNode==row;old.remove();if(same)return}
  if(row.querySelector('.gl-conf'))return;const id=+b.dataset.del,g=L.rows.find(x=>x.id==id)||{};
  const mn=document.createElement('div');mn.className='gl-menu';
  mn.innerHTML=(g.summary?'<button data-a="re">Neu analysieren</button>':'')+(g.my_color?`<button data-a="col">Ich hatte ${g.my_color=='w'?'Schwarz':'Weiß'}</button>`:'')+'<button data-a="del" class="dang">Löschen</button>';
  row.appendChild(mn);mn.onclick=async ev=>{ev.stopPropagation();const a=ev.target.dataset.a;if(!a)return;mn.remove();
   if(a=='re'||a=='col'){if(GV.srvId!=id||!GV.loaded)await openSrvGame(id);if(GV.srvId!=id)return;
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
  GV.srvId=id;GV.showImport=false;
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
let saveT=null,savePart={};
function srvSave(part){
 if(!GV.srvId)return;Object.assign(savePart,part);clearTimeout(saveT);
 saveT=setTimeout(async()=>{const body=savePart;savePart={};try{await api('api/games/'+GV.srvId,{method:'PUT',body:JSON.stringify(body)})}catch(e){log('Speichern','fehlgeschlagen: '+e.message);msg('Speichern auf dem Server fehlgeschlagen – lokal bleibt alles erhalten.','bad')}},700);
}
function srvSummary(){const c=countMine();const s={mmate:c.mmate||0,blun:c.blun||0,mist:c.mist||0,inacc:c.inacc||0};
 {const L=puzzleList(),r=P.res||{};s.pz=L.length;s.ok=L.filter(k=>r[k]=='ok').length;s.retry=L.filter(k=>r[k]=='retry').length;s.fail=L.filter(k=>r[k]=='fail').length}
 if(GV.op&&GV.op.dev!==null&&myMove(GV.op.dev))s.book=GV.fens[GV.op.dev].split(' ')[5];
 try{const ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},acc=[];
  const phase=i=>{if(i<20)return'o';const b=GV.fens[i].split(' ')[0];return(b.match(/[qrbnQRBN]/g)||[]).length<=6?'e':'m'};
  for(let i=0;i<GV.san.length;i++){if(!myMove(i))continue;const p=ph[phase(i)],x=GV.cls[i];p[3]++;
   if(x&&(x.k=='blun'||x.k=='mmate'))p[0]++;else if(x&&x.k=='mist')p[1]++;else if(x&&x.k=='inacc')p[2]++;
   const a=GV.an[i],b=GV.an[i+1];if(a&&b){const d=Math.max(0,pov(a,GV.my)-pov(b,GV.my))*50;acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)))}}
  s.ph=ph;if(acc.length)s.acc=Math.round(acc.reduce((x,y)=>x+y,0)/acc.length)}catch(e){stErr(e)}
 return s}
function srvAfterAnalysis(){
 const keys=keyMoves().filter(k=>isErr(k));const thumb=keys.length?GV.fens[keys[0]]:GV.fens[GV.fens.length-1];
 srvSave({analysis:{an:GV.an,eng:GV.engineName},summary:srvSummary(),thumb:thumb.split(' ')[0]});
 setTimeout(()=>loadList(true),1200);
}
async function srvAddCurrent(source){
 try{const pgn=source=='trainer'?$('gpgn').value:$('gpgn').value;const j=await api('api/games',{method:'POST',body:JSON.stringify({pgn,source,my_color:GV.myKnown?GV.my:null})});GV.srvId=j.id;ls.set('ot-lastsrv',String(j.id));
  const g=await api('api/games/'+j.id);
  if(!GV.an.length&&g.analysis&&g.analysis.an&&g.analysis.an.length==GV.fens.length){GV.an=g.analysis.an;GV.engineName=g.analysis.eng||'';classify();gRender()}
  loadList(true)}
 catch(e){log('Speichern','Partie nicht gespeichert: '+e.message)}
}
async function srvUsage(){try{const j=await api('api/me');$('glogn').textContent=`Claude heute: ${j.claude.used}/${j.claude.limit} Anfragen · ${j.claude.tokens_in} Token rein · ${j.claude.tokens_out} Token raus`}catch(e){stErr(e)}}
async function srvInit(){
 $('gld').classList.remove('hide');$('gsrvimp').classList.remove('hide');$('gexpsrv').classList.remove('hide');
 try{const j=await api('api/me');$('gli').value=j.user.lichess||'';$('gcc').value=j.user.chesscom||'';$('gluser').textContent=j.user.name;
  window.__MYNAMES=[j.user.lichess,j.user.chesscom].filter(Boolean);
  if(!j.user.lichess&&!j.user.chesscom)$('glset').classList.remove('hide')}catch(e){stErr(e)}
 // Zuletzt geöffnete Partie vom Server holen (mit Farbe und Ergebnissen), statt nur die lokale Kopie zu zeigen
 {const last=+ls.get('ot-lastsrv','0');if(last){try{await openSrvGame(last)}catch(e){ls.set('ot-lastsrv','')}}}
 $('glsettings').onclick=()=>$('glset').classList.toggle('hide');
 $('glsave').onclick=async()=>{try{await api('api/settings',{method:'PUT',body:JSON.stringify({lichess:$('gli').value.trim(),chesscom:$('gcc').value.trim()})});$('glsetmsg').textContent='Gespeichert ✓';setTimeout(()=>$('glset').classList.add('hide'),900)}catch(e){$('glsetmsg').textContent=e.message}};
 $('glimport').onclick=async()=>{if(L.importing)return;L.importing=true;$('glimport').textContent='Importiere …';$('glmsg').textContent='Hole Partien von Lichess und Chess.com …';
  try{const j=await api('api/import',{method:'POST'});const parts=Object.entries(j.new).map(([k,v])=>`${SRC[k]}: ${v} neu`);const errs=Object.entries(j.errors).map(([k,v])=>`${SRC[k]}: ${v}`);
   $('glmsg').textContent=[parts.join(' · '),errs.join(' · ')].filter(Boolean).join(' – ')||'Keine neuen Partien.';log('Import',$('glmsg').textContent);await loadList(true);gTab('list');if(errs.length)$('glmsg').textContent=errs.join(' · ')}
  catch(e){$('glmsg').textContent='Import fehlgeschlagen: '+e.message}
  L.importing=false;$('glimport').textContent='Partien holen'};
 $('glmore').onclick=()=>{if(L.show<L.rows.length){L.show+=10;renderList()}else{L.show+=10;loadList(false)}};
 $('glfilter').querySelectorAll('button').forEach(b=>b.onclick=()=>{L.source=b.dataset.s;$('glfilter').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));loadList(true)});
 loadList(true);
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
$('hint').onclick=()=>{if(!myDrill())return;const m=line.uci[ply];hintSq=hintSq==m.slice(0,2)?m.slice(2,4):m.slice(0,2);msg('Tipp: Das blau markierte Feld.');draw()};
$('restart').onclick=()=>setMode('drill',true);
$('rnd').onclick=()=>{const r=REP[Math.floor(Math.random()*REP.length)];$('rep').value=REP.indexOf(r);W=r.w;line=r.line;side=r.side;info();setMode('drill',true)};
$('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m==mode)return;guard(()=>setMode(m,true))});
$('col').querySelectorAll('button').forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(c==side)return;guard(()=>{side=c;setMode(mode,true)})});
const curRep=()=>view=='man'?'custom':String(Math.max(0,REP.findIndex(r=>r.line===line)));
$('rep').onchange=()=>{const v=$('rep').value;$('rep').value=curRep();guard(()=>{$('rep').value=v;if(v=='custom'){setView('man');pickOpen(true);return}ls.set('ot-rep',v);if(view!='auto'){setView('auto');return}const r=REP[+v];W=r.w;line=r.line;side=r.side;info();setMode(mode,true)})};
$('pickedit').onclick=()=>pickOpen(true);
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

{const b=document.getElementById('zshare');if(b&&window.__SERVER){b.classList.remove('hide');b.onclick=()=>{try{soShareOpen()}catch(e){stErr(e)}}}}
function setView(v){try{zenOff()}catch(e){stErr(e)}return setView0(v)}
function setView0(v){
 try{if(view=='spiel'&&v!='spiel')spSave()}catch(e){stErr(e)}
 view=v;ls.set('ot-view',v);if(v=='auto'||v=='man')ls.set('ot-openmode',v);
 const tab=tabOf(v);if(tab=='lernen')ls.set('ot-lsub',v=='auto'||v=='man'?'open':v);if(tab=='ueben')ls.set('ot-usub',v);
 const gm=v=='game',sp=v=='spiel',hv=v=='held',tv=v=='coach'||hv;$('tview').classList.toggle('hide',v!='coach');$('hview').classList.toggle('hide',!hv);
 $('sw').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==tab));subSel();
 infoBlocks(v);closeTrainer();$('preprow').classList.add('hide');PR.drill=null;$('prepa').disabled=false;$('prepb').disabled=false;
 document.body.classList.toggle('spielv',sp||['taktik','endspiel'].includes(v));
 $('autobox').classList.add('hide');$('manbox').classList.toggle('hide',v!='man');
 if(v=='man'){$('rep').value='custom';const pk=ls.get('ot-pick','');W=Math.max(0,DATA.findIndex(d=>d.lines.includes(line)));if(pk&&BOOT){const[k,n]=pk.split('|');const wi=DATA.findIndex(d=>d.key==k);if(wi>=0){const l=DATA[wi].lines.find(x=>x.name==n);if(l){W=wi;line=l}}}$('manbox').dataset.init=1}
 else if(v=='auto'&&$('rep').value=='custom')$('rep').value='0';
 $('gmain').classList.toggle('hide',!gm);$('zen').classList.toggle('hide',!gm);if(!gm){Z.open=false;sheet(null)}document.querySelector('.note').classList.toggle('hide',v!='auto'&&v!='man');$('grid').classList.toggle('hide',gm||tv);$('head').classList.toggle('game',gm);$('info').classList.toggle('hide',gm||tv);
 if(tv){if(mode=='game')mode='learn';reqId++;thinking=false;busy=false;document.querySelector('.note').classList.add('hide');BOOT=false;if(hv)hjOpen();else tvOpen();return}
 if(gm){mode='game';reqId++;thinking=false;busy=false;game=null;sel=null;hintSq=errSq=null;prevKey=null;
  ['colrow','drillrow','playrow','promo','confirm'].forEach(id=>$(id).classList.add('hide'));$('nav').classList.remove('hide');
  msg('');trace('');flip=GV.my=='b';BOOT=false;gRender();draw();return}
 if(mode=='game'){mode='learn';prevKey=null}
 if(sp){oTab('spiel','list');loadCust();renderChars();loadBots();loadOppResults();BOOT=false;{const R=spLoad();if(R){SP.c=R.c;ls.set('ot-char',R.c);side=R.side;SP.resume=R;try{renderChars()}catch(e){stErr(e)}}}setMode('play',true);return}
 if(v=='gegner'){oTab('gegner','list');$('botmake').classList.toggle('hide',!window.__SERVER);$('botmakeoff').classList.toggle('hide',!!window.__SERVER);loadCust();BOOT=false;openPrep(ls.get('ot-gegner',SP.c));loadBots();return}
 if(v=='taktik'){BOOT=false;tacOpen();return}
 if(v=='endspiel'){BOOT=false;endOpen();return}
 if(v=='auto'){const r=REP[+$('rep').value||0];W=r.w;line=r.line;side=r.side}
 allB=false;info();renderWhite();renderBlack();if(v=='man')pickOpen(BOOT?!ls.get('ot-pick',''):true);repLabel();BOOT=false;setMode(['drill','learn'].includes(mode)?mode:'learn',true);
}
$('sw').querySelectorAll('button').forEach(b=>b.onclick=()=>goTab(b.dataset.v));
document.addEventListener('keydown',e=>{if(mode=='tactic'||Z.open||$('nav').classList.contains('hide')||e.target.tagName=='TEXTAREA'||e.target.tagName=='INPUT'||e.target.tagName=='SELECT')return;if(e.key=='ArrowRight'){$('bn').click();e.preventDefault()}if(e.key=='ArrowLeft'){$('bp').click();e.preventDefault()}});

{const sel=$('zlang');sel.innerHTML=L10N.langs.map(l=>`<option value="${l}"${l==LANG?' selected':''}>${esc((L10N.t['lang.name']||{})[l]||l)}</option>`).join('');sel.onclick=e=>e.stopPropagation();sel.onchange=()=>{ls.set('ot-lang',sel.value);location.reload()}}
document.documentElement.lang=LANG;applyT();
(async()=>{if(!window.__SERVER||typeof api!='function')return;try{const o=await api('/api/l10n');const j=JSON.stringify(o||{});if(j!=ls.get('ot-l10o','{}')){ls.set('ot-l10o',j);L10O=o||{};applyT();try{coMenu()}catch(e){stErr(e)}if(view=='coach')tvRender()}}catch(e){stErr(e)}})();
gInit();
if(window.__SERVER)srvInit();
{const s0=ls.get('ot-rep','0');if(REP[+s0])$('rep').value=s0}
if(window.__NC){const g=$('zmenub');if(g)g.classList.add('hide');const zn=$('znav');if(zn&&!$('zflip2')){const b=document.createElement('button');b.className='zarr';b.id='zflip2';b.setAttribute('aria-label',T('menu.flip'));b.title=T('menu.flip');b.innerHTML='<svg class="ic" viewBox="0 0 24 24"><path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/></svg>';b.onclick=()=>$('zflip').click();zn.appendChild(b)}}
setView(['man','game','spiel','gegner','taktik','endspiel','coach','held'].includes(ls.get('ot-view','auto'))?ls.get('ot-view','auto'):'auto');
{const m=/match=(\d+)/.exec(location.hash);if(m)setTimeout(()=>mtOpen(+m[1]),300)}
{const m=/go=([a-z]+)/.exec(location.hash);if(m)setTimeout(()=>{try{const g=m[1];
 if(['imp','sync','exp'].includes(g)){if(view!='game')setView('game');setTimeout(()=>$(g=='imp'?'zimp':g=='sync'?'zsync':'zexp').click(),200)}
 else if(g=='expo')$('zexpo').click();
 else if(g=='reset'){try{stgResetAsk()}catch(e){stErr(e)}}
 else if(g=='inbox'){goTab('trainer');setTimeout(async()=>{await soLoad();soInbox()},600)}
 else if(g=='daily'){(async()=>{await soLoad();soDaily()})()}
 else if(g=='log'){if(view!='game')setView('game');setTimeout(()=>sheet('zlogsheet'),200)}
 history.replaceState(null,'',location.pathname+location.search)}catch(e){stErr(e)}},400)}
