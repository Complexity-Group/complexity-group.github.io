// The organisms in the Environmental Challenges network. The pictures are in the organisms folder and face right.
// size: relative size. move: how it moves. "tail" waves the back, "hang" the lower part and "stem" the upper part. "wings" opens and closes. "still" barely moves.
// hover: how far it drifts up and down. turn: tilt in radians. amount and speed set the strength and pace of the movement.
const ORGANISMS={
bee:{size:.98,move:"still",hover:2.6,turn:-.5},butterfly:{size:1.08,move:"wings",hover:2,turn:.3,amount:.2,speed:4},dragonfly:{size:1.12,move:"still",hover:2.6,turn:.35},
songbird:{size:1.15,move:"still"},heron:{size:1.4,move:"still"},owl:{size:1.22,move:"still"},
fish:{size:1.25,move:"tail",hover:.8,amount:.035,speed:3.4},whale:{size:1.75,move:"tail",hover:.7,amount:.03,speed:1.6},jellyfish:{size:1.3,move:"hang",hover:1,amount:.045,speed:1.8},
turtle:{size:1.2,move:"wings",hover:.8,turn:-.3,amount:.05,speed:1.6,axis:"y"},crab:{size:1.12,move:"still"},coral:{size:1.25,move:"still"},kelp:{size:1.35,move:"stem",amount:.05,speed:1.5},
frog:{size:1.02,move:"still"},wolf:{size:1.4,move:"still"},bear:{size:1.5,move:"still"},snail:{size:1.02,move:"still"},
mushroom:{size:1.12,move:"still"},cactus:{size:1.25,move:"still"},conifer:{size:1.45,move:"stem",amount:.012,speed:1.3},flower:{size:1.3,move:"stem",amount:.02,speed:1.5}};
// Each picture is kept in three sizes so that small organisms stay smooth.
for(const name in ORGANISMS){const o=ORGANISMS[name],im=new Image;o.pics=[];im.onload=()=>{let from=im,w=im.naturalWidth,h=im.naturalHeight;for(let k=0;k<3;k++){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(from,0,0,c.width,c.height);o.pics.push(c);from=c;w/=2;h/=2}dispatchEvent(new Event('organism'))};im.src='organisms/'+name+'.webp'}
