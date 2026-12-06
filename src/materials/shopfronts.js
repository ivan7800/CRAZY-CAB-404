import * as T from 'three';

// Six shop-window illustrations share one 3 x 2 sheet. Interior objects are
// composed at window scale so the street retains detail even on LOW.
export function paintShopfronts(){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=512;
 const g=canvas.getContext('2d'),rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,c,turn=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,turn,0,Math.PI*2);g.fill();};
 const line=(x,y,xx,yy,c,width)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();};
 const pot=(x,y,s)=>{
  for(let i=0;i<7;i++){const a=i*.78;line(x,y,x+Math.cos(a)*25*s,y-(14+Math.abs(Math.sin(a))*47)*s,'#5e8a71',3*s);oval(x+Math.cos(a)*24*s,y-(17+Math.abs(Math.sin(a))*45)*s,6*s,15*s,i%2?'#7d9f71':'#507b68',Math.cos(a)*.5);}
  rect(x-12*s,y,24*s,20*s,'#b67a54');rect(x-14*s,y,28*s,5*s,'#ddb284');
 };
 const lamp=(x,y)=>{line(x,0,x,y,'#bda57a',2);oval(x,y,15,7,'#efca89');rect(x-13,y,26,3,'#ffdea2');};
 for(let district=0;district<6;district++){
  g.save();g.translate(district%3*512,Math.floor(district/3)*256);g.beginPath();g.rect(0,0,512,256);g.clip();
  const wall=g.createLinearGradient(0,0,0,256);wall.addColorStop(0,'#1c363e');wall.addColorStop(.7,['#987764','#ba805e','#ae9266','#72857d','#b39772','#58787a'][district]);wall.addColorStop(1,'#466164');g.fillStyle=wall;g.fillRect(0,0,512,256);
  rect(0,183,512,73,'#476169');
  for(const x of [57,249,441])lamp(x,43+(x%3)*8);
  if(district===0||district===1){
   for(const x of [28,174,327]){rect(x,72,111,60,'#bea47a');rect(x+4,76,103,52,'#476773');oval(x+46,100,12,12,'#e3bf82');rect(x+4,111,103,17,'#528581');}
   for(const x of [88,310]){rect(x,149,82,20,'#a85440');rect(x-4,164,92,27,'#c27a56');rect(x,188,6,9,'#354644');rect(x+76,188,6,9,'#354644');}
   pot(236,172,1.15);pot(467,169,.85);
  }else if(district===2){
   for(const x of [23,177,331]){rect(x,67,137,126,'#334e50');for(let j=0;j<3;j++){const y=89+j*34;rect(x+2,y+12,133,4,'#c89560');for(let i=0;i<7;i++){const c=['#dba148','#b85b45','#7d9c67','#dfc987'][(i+j)%4];oval(x+12+i*18,y,9,10,c);oval(x+9+i*18,y-3,2,2,'#ead6a4');}}}
  }else if(district===3){
   for(const x of [34,194,365]){rect(x,75,97,62,'#d0ba8e');rect(x+4,79,89,54,'#426574');rect(x+8,111,80,5,'#adc6ba');rect(x-9,157,127,7,'#d1a878');rect(x-4,165,5,39,'#344c51');rect(x+102,165,5,39,'#344c51');}
   pot(265,171,.75);
  }else if(district===4){
   for(let i=0;i<6;i++){const x=46+i*65,a=(i-2)*.12;g.save();g.translate(x,139);g.rotate(a);oval(0,0,13,65,['#dda956','#e1cf9f','#ba614c','#68a19a'][i%4]);rect(-2,-59,3,118,'#486f6d');g.restore();}pot(468,173,.92);
  }else{
   for(let i=0;i<6;i++){const x=20+i*78;rect(x,140,68,51,'#ab865a');rect(x+4,144,60,43,'#836c50');line(x+4,144,x+64,187,'#c6a378',5);rect(x+21,118,36,22,'#697d75');}
   for(const x of [112,360]){oval(x,77,24,24,'#c97148');oval(x,77,14,14,'#344e53');}
  }
  g.globalAlpha=.13;
  for(const x of [29,166,418]){g.fillStyle='#c9e5d8';g.beginPath();g.moveTo(x+45,0);g.lineTo(x+87,0);g.lineTo(x-21,256);g.lineTo(x-65,256);g.fill();}
  g.globalAlpha=1;
  for(const x of [0,127,255,383,508]){rect(x,0,5,256,'#28464a');rect(x+5,0,2,256,'#b9b59c');}
  rect(0,0,512,8,'#2f5052');rect(0,242,512,14,'#2b4a4b');g.restore();
 }
 const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;return atlas;
}
