import * as T from 'three';

// Hand-drawn seaside mural on the exhibition pavilion's curved ceramic wall.
function mural(){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
 const g=canvas.getContext('2d'),sky=g.createLinearGradient(0,0,0,412);
 sky.addColorStop(0,'#277184');sky.addColorStop(.58,'#efa56d');sky.addColorStop(1,'#fbdb9c');g.fillStyle=sky;g.fillRect(0,0,2048,512);
 const poly=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 for(const x of [225,1280]){g.fillStyle='#ffdf98';g.beginPath();g.ellipse(x,215,32,76,0,0,Math.PI*2);g.fill();}
 for(let k=0;k<2;k++){
  const y=262+k*24,points=[[0,512]];
  for(let x=0;x<=2048;x+=16)points.push([x,y-32*Math.sin(x*.008+k)-15*Math.sin(x*.022+k*1.7)-21*Math.cos(x*.004+k)]);
  poly([...points,[2048,512]],k?'#527f79':'#bd8e78');
 }
 g.fillStyle='#378a88';g.fillRect(0,303,2048,209);
 for(let i=0;i<64;i++){const x=i*193%2048,y=308+i*37%150;g.fillStyle=i%3?'#619b8c':'#d9b685';g.fillRect(x,y,18+(i*19)%72,1+(i%3));}
 for(const [x,y,size] of [[320,350,55],[1110,330,38],[1560,359,65],[680,332,27]]){
  poly([[x,y],[x,y-size],[x-size*.50,y-4]],'#fff0c8');poly([[x+3,y-3],[x+3,y-size*.77],[x+size*.32,y-3]],'#e7a370');
  poly([[x-size*.56,y+2],[x+size*.4,y+2],[x+size*.29,y+7],[x-size*.34,y+7]],'#284e57');
 }
 // Tall palms frame the view in the outer panels; the center stays quiet.
 for(const x of [90,840,1715,1965]){
  const y=310,h=155+x%50,top=x+23;poly([[x-6,y],[x+6,y],[top+2,y-h],[top-3,y-h]],'#345e60');
  for(let i=0;i<10;i++){const a=i*.68,len=48+(i%3)*15,dx=Math.cos(a)*len,dy=Math.sin(a)*len*.47;
   const bx=top,by=y-h;g.fillStyle='#365f5c';g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+dx*.5,by-32+dy,bx+dx,by+dy+9);g.quadraticCurveTo(bx+dx*.55,by-11+dy,bx,by);g.fill();}
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
export function furnishPavilion(room,lib){
 const floor=lib.material(0x39716c),brass=lib.material(0xd9ae68,'metal'),plaster=lib.material(0xf1d3a6);
 const disk=new T.Mesh(new T.CylinderGeometry(21,21,.35,96),floor);disk.position.y=-1.52;room.add(disk);
 const wall=new T.Mesh(new T.CylinderGeometry(18,18,8.5,72,1,true),new T.MeshBasicMaterial({map:mural(),side:T.BackSide}));wall.position.y=2.7;room.add(wall);
 for(const y of [-.35,6.91]){const rail=new T.Mesh(new T.TorusGeometry(17.91,.068,8,90),brass);rail.rotation.x=Math.PI/2;rail.position.y=y;room.add(rail);}
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9,post=new T.Mesh(new T.CylinderGeometry(.13,.21,8.55,9),plaster);
  post.position.set(17.85*Math.sin(a),2.72,17.85*Math.cos(a));room.add(post);
 }
 for(const r of [3.83,3.90,4.72]){
  const ring=new T.Mesh(new T.RingGeometry(r,r+.019,96),brass);ring.rotation.x=-Math.PI/2;ring.position.y=.008;room.add(ring);
 }
}
