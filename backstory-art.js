// Artwork for backstory.js, fetched only once someone finds the door.
// Every scene is 640 × 320 and one line crosses all nine at y = 180: phone wire,
// crayon, page divider, hillside, x-axis, earbud cord, queue rope, baseline, string lights.
window.backstoryArt = (() => {
  const W = 640, H = 320, L = 180;
  const SANS = "'IBM Plex Sans',Arial,sans-serif", HELV = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  const TIMES = "'Times New Roman',Times,serif", TAHOMA = "Tahoma,Verdana,'IBM Plex Sans',sans-serif";
  const times = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const box = (x,y,w,h,c,r=0,more='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;
  const dot = (x,y,r,c,more='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
  const oval = (x,y,rx,ry,c,more='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${more}/>`;
  const path = (d,c,more='') => `<path d="${d}" fill="${c}" ${more}/>`;
  const line = (d,c,w=1,more='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const type = (x,y,t,c,s,f=SANS,more='') => `<text x="${x}" y="${y}" font-family="${f}" font-size="${s}" fill="${c}" ${more}>${t}</text>`;
  const g = (transform,body,more='') => `<g transform="${transform}" ${more}>${body}</g>`;
  const stops = colors => colors.map((c,i) => {
    const [color, at = i/(colors.length-1), alpha = 1] = [].concat(c);
    return `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`;
  }).join('');
  const grad = (id,colors,across) => `<linearGradient id="bs-${id}" x2="${across?1:0}" y2="${across?0:1}">${stops(colors)}</linearGradient>`;
  const glow = (id,colors) => `<radialGradient id="bs-${id}">${stops(colors)}</radialGradient>`;
  const use = id => `url(#bs-${id})`;
  const mid = 'text-anchor="middle"', bold = 'font-weight="700"';
  const svg = body => `<svg aria-hidden="true" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // A small bitmap painter for the scenes that should have real pixels.
  function pixels(w, h, paint, zoom = 4) {
    const canvas = Object.assign(document.createElement('canvas'), {width:w, height:h});
    const c = canvas.getContext('2d', {willReadFrequently:true});
    const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const p = {
      box(x,y,w,h,color) { c.fillStyle = color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); },
      // Ordered dithering: `amount` is the share of pixels, or a function of x and y.
      dither(x,y,w,h,color,amount) {
        for (let j=y;j<y+h;j++) for (let i=x;i<x+w;i++) {
          const a = typeof amount === 'function' ? amount(i,j) : amount;
          if (a > (bayer[(j&3)*4+(i&3)]+.5)/16) p.box(i,j,1,1,color);
        }
      },
      stroke(points, color, size = 1) {
        for (let k=1;k<points.length;k++) {
          const [ax,ay] = points[k-1], [bx,by] = points[k];
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))));
          for (let i=0;i<=n;i++) p.box(ax+(bx-ax)*i/n-size/2, ay+(by-ay)*i/n-size/2, size, size, color);
        }
      },
      poly(points, color) {
        const ys = points.map(q => q[1]);
        for (let y=Math.min(...ys);y<=Math.max(...ys);y++) {
          const hit = [];
          points.forEach(([ax,ay],i) => {
            const [bx,by] = points[(i+1)%points.length];
            if ((ay<=y && by>y) || (by<=y && ay>y)) hit.push(ax+(y-ay)*(bx-ax)/(by-ay));
          });
          hit.sort((a,b)=>a-b);
          for (let i=0;i+1<hit.length;i+=2) p.box(hit[i],y,Math.max(1,hit[i+1]-hit[i]),1,color);
        }
      },
      disc(x,y,r,color) { for (let j=-r;j<=r;j++) { const s=Math.round(Math.sqrt(r*r-j*j+r*.6)); p.box(x-s,y+j,2*s+1,1,color); } },
      text(x,y,t,color,font) {
        const s = Object.assign(document.createElement('canvas'), {width:w, height:h}).getContext('2d');
        s.font = font; s.fillText(t,x,y);
        const data = s.getImageData(0,0,w,h).data;
        for (let i=0;i<w*h;i++) if (data[i*4+3] > 110) p.box(i%w,Math.floor(i/w),1,1,color);
      }
    };
    paint(p);
    const big = Object.assign(document.createElement('canvas'), {width:w*zoom, height:h*zoom});
    const b = big.getContext('2d');
    b.imageSmoothingEnabled = false;
    b.drawImage(canvas,0,0,big.width,big.height);
    return big.toDataURL();
  }
  const image = (src,x=0,y=0,w=W,h=H) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  const curve = (n, fn) => Array.from({length:n+1}, (_,i) => fn(i/n));

  // 1. Sixteen colors, as the PCjr had. A house, a modem and somebody else's house.
  function call() {
    const [K,B,G,C,R,,O,S,D,V,,Y,P,,E,X] = '000 00a 0a0 0aa a00 a0a a50 aaa 555 55f 5f5 5ff f55 f5f ff5 fff'.split(' ').map(c=>'#'+c);
    const r = rand(11);
    const art = pixels(320,160,p => {
      p.box(0,0,320,160,K);
      p.dither(0,20,320,120,B,(x,y)=>(y-20)/95);
      for (let i=0;i<75;i++) p.box(r()*320,r()*88,1,1,[X,S,Y,V][i%4]);
      p.disc(290,24,10,E); p.disc(285,21,9,K);
      // Hills
      for (let x=0;x<320;x++) {
        const y = Math.round(114-9*Math.sin((x-150)/52)-3*Math.sin(x/17));
        p.box(x,y,1,46,K); p.dither(x,y,1,46,G,.22);
        p.box(x,138+Math.sin(x/9),1,30,K); p.dither(x,138,1,22,G,(a,b)=>.7-(b-138)/45);
      }
      // The other house
      p.box(262,99,28,19,D); p.dither(262,99,28,19,K,.5);
      p.poly([[257,100],[276,86],[295,100]],R); p.dither(257,86,38,14,K,(x,y)=>y>87?.25:0);
      p.box(267,104,8,7,E); p.box(270,104,1,7,O); p.box(280,105,5,13,O);
      // Cutaway house
      p.box(22,58,150,82,D);
      p.box(26,58,142,78,B); p.dither(26,58,142,78,K,(x,y)=>Math.min(.85,Math.hypot(x-98,(y-92)*1.2)/88));
      p.dither(26,58,142,78,V,(x,y)=>.55-Math.hypot(x-98,(y-88)*1.2)/85);
      p.poly([[10,60],[97,12],[184,60]],R);
      for (let j=16;j<60;j+=5) p.dither(10,j,175,1,K,(x)=>Math.abs(x-97)<(j-12)*1.8?.6:0);
      p.box(10,59,175,3,O); p.box(128,10,14,24,R); p.dither(128,10,14,24,K,.3); p.box(126,8,18,3,O);
      p.box(22,136,150,5,O); p.box(22,136,150,1,E);
      // Poster and shelf
      p.box(34,68,20,25,X); p.box(35,69,18,23,K); p.disc(44,78,5,P); p.box(36,86,16,1,Y); p.box(38,89,12,1,Y);
      p.box(142,82,24,2,O);
      [[143,R],[146,C],[149,E],[153,G],[156,P],[160,Y]].forEach(([x,c],i)=>p.box(x,72+i%3,2+i%2,10-i%3,c));
      // Desk
      p.box(52,118,100,3,O); p.box(52,118,100,1,E); p.box(55,121,3,15,O); p.box(146,121,3,15,O);
      // PCjr and its monitor
      p.box(64,107,68,11,S); p.box(64,107,68,1,X); p.box(64,117,68,1,D);
      p.box(69,110,26,5,D); p.box(71,112,22,1,K); p.box(100,110,12,3,D); p.box(115,110,12,3,D); p.box(128,115,2,1,G);
      p.box(66,64,64,42,S); p.box(66,64,64,1,X); p.box(129,65,1,41,D); p.box(66,105,64,1,D);
      p.box(70,68,56,33,K); p.box(71,69,54,31,V);
      p.box(71,91,54,9,G); p.box(71,95,54,2,C);
      p.disc(117,75,3,E);
      p.box(84,79,27,13,S); p.box(82,75,6,17,S); p.box(107,75,6,17,S); p.box(93,72,9,20,S);
      [82,86,107,111,93,96,100].forEach((x,i)=>p.box(x,i<4?73:70,2,2,S));
      p.box(95,84,5,8,K); p.box(96,83,3,1,K); p.box(84,79,2,3,K); p.box(109,79,2,3,K); p.box(97,75,1,3,K);
      p.box(97,65,1,5,X); p.box(98,69,5,2,R); p.box(95,92,5,8,O);
      // Modem
      p.box(136,112,15,6,D); p.box(136,112,15,1,S);
      // Somebody at the keyboard, seen from behind
      p.box(82,119,34,3,X); p.dither(82,119,34,3,S,.5);
      p.poly([[79,137],[81,121],[87,115],[110,115],[116,121],[118,137]],R);
      p.dither(79,115,40,22,K,(x)=>Math.abs(x-98)>13?.35:.08);
      p.disc(98,107,8,O); p.disc(98,104,9,K); p.box(89,104,19,6,K); p.box(94,112,9,4,O);
      p.dither(89,95,19,6,V,(x,y)=>y<97?.6:0);
      p.box(84,130,30,3,D); p.box(97,133,3,6,D); p.box(90,138,17,2,D);
      // The line: dots from the timeline, then a phone wire
      for (let x=1;x<22;x+=5) p.box(x,89,2,2,Y);
      p.stroke([[24,90],[30,90],[30,133],[56,133]],Y);
      p.stroke([[151,115],[160,115],[160,95],[171,95],[171,68]],Y);
      const pole = (x,y,b) => { p.box(x,y,3,b-y,O); p.box(x+2,y,1,b-y,K); p.box(x-7,y+4,17,2,O); p.box(x-6,y+2,2,2,Y); p.box(x+7,y+2,2,2,Y); };
      pole(210,58,140); pole(248,66,126); pole(301,75,122);
      const sag = (a,b,d) => p.stroke(curve(24,t=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t+d*4*t*(1-t)]),Y);
      sag([171,68],[205,60],7); sag([218,60],[243,68],5); sag([256,68],[296,77],6); sag([309,77],[320,90],2);
      sag([296,77],[289,99],3);
    });
    return image(art)+times(3,i=>`<g class="blink" style="animation-delay:${i*.37}s">${box(278+i*7,228,4,4,i?'#f55':'#5f5')}</g>`);
  }

  // 2. One-bit desktop, a paint program and a kid who doesn't stop at the edge.
  function paint() {
    const hue = ['#e8112d','#ff8a00','#ffdf00','#12a43a','#0a6cf0','#8a2bd8'];
    const r = rand(5);
    const art = pixels(320,160,p => {
      const F = "500 10px 'IBM Plex Sans'";
      p.box(0,0,320,160,'#9a9ad6'); p.dither(0,0,320,160,'#8080c0',.5);
      p.box(0,0,320,12,'#fff'); p.box(0,12,320,1,'#000');
      ['File','Edit','Goodies','Toy Chest'].forEach((t,i)=>p.text([20,46,74,120][i],9,t,'#000',F));
      p.disc(9,6,3,'#000');
      const win = (x,y,w,h,title) => {
        p.box(x+2,y+2,w,h,'#000'); p.box(x,y,w,h,'#000'); p.box(x+1,y+1,w-2,h-2,'#fff');
        for (let i=0;i<5;i++) p.box(x+3,y+3+i*2,w-6,1,'#000');
        p.box(x+7,y+2,9,10,'#fff'); p.box(x+8,y+3,7,8,'#000'); p.box(x+9,y+4,5,6,'#fff');
        const tw = title.length*5.4+8; p.box(x+w/2-tw/2,y+2,tw,10,'#fff'); p.text(x+w/2-tw/2+5,y+11,title,'#000',F);
        p.box(x,y+13,w,1,'#000');
      };
      win(22,19,232,134,'Kid Pix');
      // Tools
      for (let i=0;i<14;i++) {
        const x=24+i%2*14, y=34+(i>>1)*14;
        p.box(x,y,13,13,'#000'); p.box(x+1,y+1,11,11,i===0?'#ffdf00':'#ddd');
      }
      p.stroke([[28,43],[34,37]],'#000',2); p.stroke([[42,43],[48,37]],'#0a6cf0');
      p.box(28,52,6,5,'#000'); p.box(29,53,4,3,'#fff'); p.disc(45,54,3,'#000'); p.disc(45,54,2,'#fff');
      p.poly([[27,69],[31,65],[35,69],[31,73]],'#8a2bd8'); p.stroke([[41,72],[44,65],[47,72]],'#000'); p.box(43,70,4,1,'#000');
      p.disc(31,83,2,'#e8112d'); p.disc(29,80,1,'#e8112d'); p.disc(33,80,1,'#e8112d'); p.box(42,79,7,7,'#12a43a');
      p.stroke([[28,93],[34,99]],'#000'); p.stroke([[34,93],[28,99]],'#000'); p.box(42,93,6,4,'#ff8a00'); p.box(44,97,2,4,'#000');
      p.box(28,107,6,7,'#777'); p.box(29,108,4,2,'#fff'); p.disc(45,110,3,'#e8112d');
      p.poly([[28,127],[31,120],[34,127]],'#0a6cf0'); p.disc(45,124,3,'#000'); p.box(44,120,2,2,'#ff8a00');
      p.box(52,33,1,100,'#000'); p.box(23,133,230,1,'#000');
      ['#000','#555','#999','#fff','#7a4215','#ffb0d0',...hue,'#7ad0ff','#b8f060','#004080'].forEach((c,i)=>{
        p.box(25+i*15,136,14,14,'#000'); p.box(26+i*15,137,12,12,c); });
      // The drawing. Wobble keeps it by hand.
      const w = a => (r()-.5)*a;
      const scribble = (x,y,ww,h,c,s=2) => { for (let i=0;i<h;i+=s+.7) p.stroke([[x+w(3),y+i+w(1)],[x+ww+w(4),y+i+s*.6+w(1)]],c,s); };
      const crayon = (pts,c,s=2) => p.stroke(pts.map(([x,y])=>[x+w(1.4),y+w(1.4)]),c,s);
      const inside = fn => { fn(); };
      inside(()=>{
        scribble(55,119,194,13,'#5fd04a',2);
        for (let i=0;i<30;i++) { const x=57+r()*190; crayon([[x,121],[x+w(4),114]],'#12a43a',1); }
        hue.forEach((c,i)=>crayon(curve(34,t=>[172-Math.cos(Math.PI*t)*(61-i*5),120-Math.sin(Math.PI*t)*(72-i*5)]),c,4));
        p.disc(72,50,9,'#ffdf00');
        for (let i=0;i<9;i++) { const a=i*.7; crayon([[72+12*Math.cos(a),50+12*Math.sin(a)],[72+18*Math.cos(a),50+18*Math.sin(a)]],'#ff8a00',2); }
        // House
        scribble(68,97,31,24,'#7ad0ff',2);
        crayon([[66,96],[66,122],[101,122],[101,96],[66,96]],'#000');
        crayon([[60,97],[83,77],[107,97],[60,97]],'#e8112d',3); scribble(74,88,18,7,'#e8112d',2);
        crayon([[79,122],[79,108],[89,108],[89,122]],'#7a4215',2);
        // Computer-headed person
        crayon([[128,104],[128,117],[123,126]],'#000'); crayon([[128,117],[133,126]],'#000');
        crayon([[119,107],[128,110],[138,103]],'#000');
        p.box(119,88,19,16,'#000'); p.box(121,90,15,11,'#7ad0ff'); p.box(124,93,2,2,'#000'); p.box(131,93,2,2,'#000');
        p.stroke([[124,97],[126,99],[131,99],[133,97]],'#000');
        // Letter stamps from typing practice
        [...'ASDF'].forEach((t,i)=>p.text(150+i*13,113-(i%2)*4,t,hue[(i*2+4)%6],"600 15px 'Space Grotesk'"));
        for (let i=0;i<5;i++) { const x=182+i*14,y=126-(i%2)*4; [[0,-2],[2,0],[0,2],[-2,0]].forEach(([a,b])=>p.box(x+a,y+b,2,2,hue[(i+4)%6])); p.box(x,y,2,2,'#ffdf00'); }
      });
      win(190,38,116,42,'Mail');
      p.box(200,57,25,17,'#000'); p.box(201,58,23,15,'#ffdf70'); p.stroke([[201,58],[212,67],[223,58]],'#000');
      p.disc(224,57,3,'#e8112d');
      p.text(231,64,'You’ve got',"#000",F); p.text(231,75,'mail!',"#000",F);
      // The line, in crayon, right off the canvas
      const sq = t => [320*t, 90+7*Math.sin(t*26)*Math.sin(Math.PI*t)];
      p.stroke(curve(200,sq),'#0a6cf0',3);
      for (let i=0;i<260;i++) { const [x,y]=sq(r()); p.box(x+w(3),y+w(3),1,1,'#5b9cff'); }
      // Arrow
      const at=[286,89];
      p.poly([[0,0],[0,17],[4,13],[7,20],[10,19],[7,12],[12,12]].map(([x,y])=>[at[0]+x,at[1]+y]),'#fff');
      p.stroke([[0,0],[0,17],[4,13],[7,20],[10,19],[7,12],[12,12],[0,0]].map(([x,y])=>[at[0]+x,at[1]+y]),'#000');
    });
    return image(art);
  }

  // 3. Two homepages with a divider between them.
  function homepage() {
    const r = rand(77);
    const bolt = (x,y,s,c='#ffe100') => g(`translate(${x} ${y}) scale(${s})`,path('M12 0L0 20H9L4 38L24 13H14L22 0Z',c,'stroke="#7a3b00" stroke-width="2"'));
    const wordart = (y,t,size,fill,edge) => times(6,i=>type(320+5-i,y+5-i,t,edge,size,TIMES,mid+' font-weight="700"'))+
      type(320,y,t,fill,size,TIMES,mid+' font-weight="700" stroke="#000" stroke-width=".6"');
    const stripes = (x,w) => `<svg x="${x}" y="283" width="${w}" height="16">`+box(0,0,w,16,'#ffd800')+times(16,i=>path(`M${i*20-10} 16l12 -16h10l-12 16Z`,'#111'))+'</svg>';
    return svg(
      grad('gold',['#fffbc0','#ffd21e','#c97a00'])+grad('pika',['#fff36b','#ffcb05'])+
      `<filter id="bs-soft" x="-20%" y="-400%" width="140%" height="900%"><feGaussianBlur stdDeviation="7"/></filter>`+
      box(0,0,W,H,'#02030f')+
      times(170,i=>{const s=r()<.12?2.2:1.1;return box(r()*W,r()*L,s,s,['#fff','#9db8ff','#ffe9b0'][i%3]);})+
      times(6,i=>{const x=[60,128,520,588,30,612][i],y=[92,36,30,96,28,48][i];return line(`M${x-6} ${y}h12M${x} ${y-6}v12`,'#dfe8ff',1.3)}) +
      dot(82,142,54,'#c98d4e')+path('M31 126Q80 146 134 128Q138 150 131 160Q80 176 33 162Q27 146 31 126Z','#a9692f','opacity=".6"')+
      path('M82 88A54 54 0 1 1 82 196Q134 178 118 130Q108 100 82 88Z','#02030f','opacity=".5"')+
      wordart(66,'Episode I Tribute Page',45,use('gold'),'#7c3a00')+
      type(330,101,'Best viewed at 800 × 600','#7fe7ff',17,TIMES,mid+' font-style="italic"')+
      type(330,130,'Home &#160;|&#160; Pictures &#160;|&#160; Links &#160;|&#160; E-mail me','#8f9bff',18,TIMES,mid+' text-decoration="underline"')+
      // Fan-site half, on a tiled background
      box(0,L,W,H-L,'#d8202c')+
      times(60,i=>{const x=(i%15)*46+(Math.floor(i/15)%2)*23-8,y=196+Math.floor(i/15)*36;return dot(x,y,9,'#e63a42')+path(`M${x-9} ${y}a9 9 0 0 0 18 0Z`,'#c41522')+dot(x,y,2.6,'#d8202c')})+
      wordart(238,'Pikachu’s Pokémon Center',42,use('pika'),'#22408f')+
      bolt(22,202,1.15)+bolt(590,202,1.15)+
      stripes(40,180)+stripes(420,180)+
      box(228,257,184,48,'#c0c0c0')+path('M228 305V257H412L408 261H232V301Z','#fff')+path('M412 257V305H228L232 301H408V261Z','#707070')+
      type(320,276,'You are visitor number','#000',14,TIMES,mid)+
      times(6,i=>box(270+i*17,281,16,18,'#000')+type(278+i*17,296,'000042'[i],'#39ff3c',15,'monospace',mid+' font-weight="700"'))+
      // The line: a divider GIF from a galaxy far, far away
      box(-20,L-8,W+40,16,'#ff1a2c',8,'filter="url(#bs-soft)"')+box(-20,L-5,W+40,10,'#ff4050',5)+box(-20,L-2.5,W+40,5,'#fff',2.5)+
      box(262,L-9,116,18,'#2b2e35',3)+box(262,L-9,116,5,'#c9ced8',2)+times(4,i=>box(276+i*8,L-9,4,18,'#0c0d10'))+times(4,i=>box(336+i*8,L-9,4,18,'#0c0d10'))+
      box(314,L-11,12,22,'#8c929e',2)+dot(320,L,3,'#ff2030')
    );
  }

  // 4. A hillside everybody knew, and everybody on it.
  function online() {
    const win = (x,y,w,h,t,body) => g(`translate(${x} ${y})`,
      box(5,7,w,h,'#0a254b',9,'opacity=".28"')+path(`M0 ${h}V9Q0 0 9 0H${w-9}Q${w} 0 ${w} 9V${h}Z`,'#0a4fd6')+
      path(`M1.5 28V9Q1.5 1.5 9 1.5H${w-9}Q${w-1.5} 1.5 ${w-1.5} 9V28Z`,use('xp'))+
      box(4,28,w-8,h-32,'#ece9d8')+type(11,20,t,'#fff',14,TAHOMA,bold)+
      times(3,i=>box(w-66+i*21,5,18,18,i===2?use('shut'):'#2a6cf0',3,'stroke="#fff" stroke-width="1.2"'))+
      line(`M${w-61} 18h8M${w-41} 10h10v8h-10ZM${w-19} 10l8 8M${w-11} 10l-8 8`,'#fff',2)+body);
    const buddies = [['LiveJournal'],['Xanga'],['MySpace'],['AWABA'],['Graal Online']];
    // 16 × 16 favicons, more or less as each site drew them
    const head = (x,y,k,c,d) => g(`translate(${x} ${y}) scale(${k})`,path('M-4.6 10C-4.6 4.6 -3 3.4 0 3.4S4.6 4.6 4.6 10Z',c,`stroke="${d}" stroke-width=".8"`)+dot(0,0,3,c,`stroke="${d}" stroke-width=".8"`)+dot(-.9,-1,1,'#fff','opacity=".6"'));
    const icons = [
      dot(8,8.5,7,'#e9f4fb','stroke="#0c5a86"')+g('translate(3.2 13.2) rotate(-45)',path('M0 0L3.6 -2.1H13.4V2.1H3.6Z','#1f8fc9','stroke="#0a4a70" stroke-width=".8"')+path('M0 0L3.6 -2.1V2.1Z','#f7d9a6','stroke="#0a4a70" stroke-width=".6"')+box(11.2,-2.1,2.4,4.2,'#e8748a')+line('M4 -.7H11','#a9ddf7',.9)),
      box(.7,.7,14.6,14.6,use('xanga'),2.5,'stroke="#123a7a" stroke-width=".9"')+line('M4.8 4.4L11.2 11.8M11.2 4.4L4.8 11.8','#fff',2.3),
      head(3.6,5.6,.72,'#4c86d9','#143a7c')+head(12.4,5.6,.72,'#4c86d9','#143a7c')+head(8,4.6,1.02,'#1c4fa6','#0b2656'),
      dot(8,8,7.2,use('globe'),'stroke="#0d3f73" stroke-width=".8"')+path('M4 3.4C6.4 1.8 8.4 3.2 7.6 5C6.8 6.8 4.6 6 4.2 8C3.8 9.4 2.4 8.8 1.8 7.6C1.8 5.8 2.8 4.2 4 3.4ZM9.6 7.4C11.8 6.4 14 7.4 14 9C13.6 11.4 11.6 13.4 10.2 13C8.8 12 10 10.4 9 9.4C8.6 8.4 8.8 7.8 9.6 7.4Z','#5cb545','stroke="#2b7422" stroke-width=".4"')+oval(5.8,4,3,1.7,'#fff','opacity=".45"'),
      path('M2 1.6Q8 3 14 1.6V8C14 12 11 14.4 8 15.6C5 14.4 2 12 2 8Z',use('shield'),'stroke="#4d3208" stroke-width=".9"')+path('M8 3.4L9.1 5V10H6.9V5Z','#f3f6fa','stroke="#4a5260" stroke-width=".5"')+box(5,9.6,6,1.4,'#5d3c10',.5)+box(7.3,11,1.4,2.6,'#5d3c10',.5)
    ];
    const chat = [['buddy','hey'],['me','hey'],['buddy','whats up'],['me','nm u']];
    return svg(
      grad('xp',['#7ab4ff',['#1f6ff0',.12],['#0a56e4',.6],'#0b44bd'])+grad('shut',['#ff9c7a','#d6330c'])+
      grad('xanga',['#7db4ee','#1d56b0'])+grad('shield',['#ffe07a','#c8811c'])+glow('globe',['#a7dcff','#2a7fcf'])+
      grad('task',['#5a9bff',['#245edb',.15],['#1f55cc',.85],'#163f9c'])+grad('start',['#7ccb6a',['#3c9a32',.2],'#2c7c25'])+
      // Composite of two photos, credited in images/CREDITS.txt. The line is the crest of the hill.
      image('images/xp-hill.webp')+
      win(64,24,186,252,'Buddy List',
        box(9,34,168,36,'#fff')+path('M0 0l7 5l7 -5v12h-14Z','#ffce2e','transform="translate(18 45)" stroke="#8a6500"')+type(42,56,'I am available ▾','#123',12.5,TAHOMA)+
        box(9,75,168,168,'#fff',0,'stroke="#7f9db9"')+type(17,94,'▾ Everyone (5/5)','#111',13,TAHOMA,bold)+
        buddies.map(([t],i)=>g(`translate(26 ${102+i*23})`,icons[i])+type(48,115+i*23,t,'#111',13.5,TAHOMA)).join('')+
        type(17,233,'▸ Offline (0/0)','#777',13,TAHOMA,bold))+
      win(278,58,300,206,'buddy – Instant Message',
        box(9,34,282,92,'#fff',0,'stroke="#7f9db9"')+
        chat.map(([who,t],i)=>type(18,54+i*20,who+':',who==='me'?'#0b36c5':'#c9100f',14,TAHOMA,bold)+type(who==='me'?46:66,54+i*20,t,'#111',14,TAHOMA)).join('')+
        type(14,144,'<tspan font-weight="700">B</tspan> &#160;<tspan font-style="italic">I</tspan> &#160;<tspan text-decoration="underline">U</tspan>','#222',14,TIMES)+
        dot(80,139,7,'#ffd72e','stroke="#906b00"')+dot(77.6,137,1,'#222')+dot(82.4,137,1,'#222')+line('M76.5 141Q80 145 83.5 141','#222',1.1)+
        box(9,152,210,44,'#fff',0,'stroke="#7f9db9"')+type(16,171,'brb','#111',14,TAHOMA)+`<g class="blink">${box(42,158,1.6,16,'#111')}</g>`+
        box(228,156,62,34,'#f6f4ea',4,'stroke="#1d3f77" stroke-width="1.3"')+type(259,178,'Send','#111',14,TAHOMA,mid))+
      box(0,292,W,28,use('task'))+path('M0 292H84Q96 306 86 320H0Z',use('start'))+type(20,312,'start','#fff',18,TAHOMA,'font-weight="700" font-style="italic"')+
      times(2,i=>box(104+i*128,296,120,20,i?'#1a45a8':'#4a86f0',3)+type(114+i*128,310,i?'buddy':'Buddy List','#fff',12,TAHOMA))+
      box(546,292,94,28,'#1290e8')+type(625,311,'11:42 PM','#fff',12.5,TAHOMA,'text-anchor="end"')
    );
  }

  // 5. A 96 × 64 screen, on top of the homework.
  function calculator() {
    const lcd = pixels(96,64,p => {
      const on='#1d2a24', ghost='#94a57e';
      p.box(0,0,96,64,'#a3b38b'); p.dither(0,0,96,64,'#9dae85',.5);
      for (let j=0;j<4;j++) for (let i=0;i<8;i++) if (![9,13,18,19,22,25,26,27,29,30].includes(j*8+i)) {
        p.box(1+i*12,10+j*5,10,3,on); if (j%2) p.box(2+i*12,11+j*5,8,1,'#a3b38b'); }
      const small = {S:'74717',C:'74447',O:'75557',R:'75655',E:'74647',1:'26227',8:'75757',0:'75557'};
      [...'SCORE 180'].forEach((t,i)=>[...(small[t]||'')].forEach((row,j)=>[4,2,1].forEach((bit,k)=>(row&bit)&&p.box(1+i*4+k,2+j,1,1,on))));
      p.box(80,2,3,3,on); p.box(85,2,3,3,on); p.box(90,2,3,3,on);
      [[40,52],[44,48],[48,44]].forEach(([x,y])=>p.box(x,y,2,2,ghost)); p.box(52,40,3,3,on);
      p.box(44,59,18,2,on); p.box(38,59,5,2,ghost);
    },8);
    const key = (x,y,t,c,f='#fff',w=40) => box(x,y+3,w,17,'#07080d',5)+box(x,y,w,17,c,5)+box(x+2,y+1,w-4,5,'#fff',3,'opacity=".14"')+type(x+w/2,y+12.3,t,f,9.6,SANS,mid+' font-weight="600"');
    return svg(
      grad('case',['#23253a',['#4b4e6b',.05],['#2e3048',.5],['#3b3e59',.94],'#15161f'],1)+
      box(0,0,W,H,'#fbfaf2')+
      times(41,i=>box(i*16,0,.8,H,'#b9d3e6')+(i<21?box(0,i*16+4,W,.8,'#b9d3e6'):''))+
      box(56,0,1.4,H,'#ef8f8a')+times(3,i=>dot(26,46+i*114,8,'#d9dccf')+dot(27,47+i*114,7,'#8a93a0','opacity=".35"'))+
      // The line is the x-axis
      line(`M0 ${L}C160 178 420 182 ${W} ${L}`,'#1f3fae',3)+
      times(5,i=>line(`M${464+i*32} ${L-5}v10`,'#1f3fae',2))+line('M528 40Q526 170 528 302M523 48L528 38L533 48','#1f3fae',2.4)+
      line('M454 58C478 216 506 276 528 276S578 216 602 58','#1f3fae',3)+
      type(556,46,'y = x² − 3','#1f3fae',19,SANS,'font-style="italic" transform="rotate(-3 556 46)"')+
      path('M473 180C490 238 510 276 528 276S566 238 583 180Z','#1f3fae','opacity=".1"')+
      line('M560 216l22 16M582 232l-2 -9M582 232l-9 1','#d5202c',2)+type(588,250,'area?','#d5202c',17,SANS,'font-style="italic" '+mid)+
      g('rotate(-2 80 90)',[': getKey→K',': If K=24',': X−4→X',': If K=26',': X+4→X'].map((t,i)=>type(68,72+i*20,t,'#48505e',15,'monospace','font-weight="600"')).join(''))+
      type(68,216,'(not calculus)','#d5202c',16,SANS,'font-style="italic" transform="rotate(-4 68 216)"')+
      g('translate(196 14) rotate(2 120 150)',
        box(9,12,246,420,'#1a2238',26,'opacity=".25"')+path('M0 26Q0 0 28 0H218Q246 0 246 26L238 420H8Z',use('case'))+
        path('M4 26Q4 4 28 4H218Q242 4 242 26','none','stroke="#8b8fae" stroke-width="1.5" opacity=".6"')+
        type(20,24,'TEXAS INSTRUMENTS','#d8dbe6',9.5,SANS,'letter-spacing=".6"')+type(226,25,'TI-83','#fff',15,SANS,'text-anchor="end" font-weight="700"')+
        box(13,33,220,158,'#0e1017',10)+box(20,40,206,144,'#7f8d6b',3)+image(lcd,24,43,198,138)+
        path('M24 43H222L170 181H24Z','#fff','opacity=".07"')+
        times(5,i=>key(15+i*44.5,200,['Y=','WIND','ZOOM','TRACE','GRAPH'][i],'#55596f','#fff',38))+
        key(15,227,'2nd','#f0b53a','#1a1400')+key(61,227,'MODE','#43475c')+key(107,227,'DEL','#43475c')+
        key(15,254,'ALPHA','#6db85c','#0b2005')+key(61,254,'X,T,θ','#43475c')+key(107,254,'STAT','#43475c')+
        times(4,i=>key(15+i*46,281,['MATH','MATRX','PRGM','VARS'][i],'#43475c'))+
        g('translate(192 250)',dot(0,0,27,'#12131b')+dot(0,0,8,'#2a2d40')+
          times(4,i=>g(`rotate(${i*90})`,path('M-11 -11Q0 -24 11 -11L6 -6H-6Z','#7c98c9')+path('M-4 -13L0 -18L4 -13Z','#fff'))))
      )
    );
  }

  // 6. The white cord runs from the listener to the band.
  function music() {
    const K='#0d0a10';
    const limb = (d,w) => line(d,K,w);
    return svg(
      grad('mini',['#5b94bd',['#bfe4fa',.2],['#8dc4e8',.6],'#4c84ac'],1)+
      box(0,0,322,H,'#f0207f')+box(322,0,162,H,'#9ed32c')+box(484,0,156,H,'#ffb21c')+
      // Listener
      path('M92 212C96 192 90 176 82 160C62 126 66 72 104 50C140 30 184 44 194 78C197 88 194 96 196 103L207 124C209 129 203 131 198 132L200 141L195 145L198 151C196 155 195 157 195 162C194 174 182 176 166 173C158 182 158 200 166 212C190 226 224 228 240 252C250 270 254 296 256 320H2C4 274 18 238 50 226C66 220 86 222 92 212Z',K)+
      path('M196 90C176 88 160 78 150 66C152 82 146 92 140 100C142 120 128 136 118 150C112 160 104 176 84 186C90 176 78 178 66 176C74 168 66 156 60 150C66 148 58 130 58 112C52 78 78 40 112 38C120 28 140 26 152 32C178 34 198 54 200 74C202 82 200 88 196 90Z',K)+
      // Guitarist
      g('translate(808 0) scale(-1 1)',
        oval(410,72,20,24,K)+path('M388 78C382 52 392 40 412 42C434 42 438 60 432 84C430 70 422 62 408 62C398 62 392 68 388 78Z',K)+box(402,90,17,22,K)+
        path('M378 112C390 102 432 102 444 112C452 122 448 170 444 214L450 320H418L410 246L394 320H360L378 214C374 170 370 124 378 112Z',K)+
        g('translate(414 196) rotate(27)',
          path('M-42 -12C-52 -32 -26 -36 -14 -22C-6 -16 4 -22 10 -30C18 -36 30 -30 26 -18C24 -10 24 0 30 8C32 20 16 26 8 20C-4 14 -8 22 -18 28C-34 36 -56 26 -48 8C-46 0 -40 -4 -42 -12Z','#fff','transform="scale(-1 1)"')+
          box(-98,-5,90,8,'#fff',1)+path('M-98 -7L-116 -11L-120 0L-98 5Z','#fff')+times(7,i=>box(-90+i*9,-5,1.2,8,K))+
          box(-2,-10,5,18,K,1)+box(10,-10,5,18,K,1)+dot(28,12,2.5,K)+dot(22,18,2.5,K))+
        limb('M440 120C464 152 462 182 444 194C436 198 428 198 420 196',18)+
        limb('M382 122C364 150 346 176 342 190C338 192 340 178 346 164',16)+dot(346,163,8.5,K))+
      // Drummer
      limb('M556 146C534 154 524 166 512 178M590 146C610 140 618 122 610 98',15)+line('M514 178L496 192M610 98L592 62',K,4)+
      oval(573,96,19,23,K)+path('M553 100C548 72 560 66 576 68C594 68 598 84 593 102C590 88 582 84 572 86C562 86 556 90 553 100Z',K)+
      path('M548 142C556 126 590 126 600 142C608 164 606 200 604 230H544C542 200 540 164 548 142Z',K)+
      dot(574,274,50,K)+dot(574,274,43,'#ffb21c')+dot(574,274,38,K)+
      box(536,204,34,22,K,4)+box(596,206,46,30,K,4)+box(536,209,34,3,'#ffb21c')+box(596,212,46,3,'#ffb21c')+line('M622 236V320',K,4)+
      oval(508,196,26,3.5,K)+oval(508,202,26,3.5,K)+line('M508 186V320',K,3)+oval(626,142,30,4,K,'transform="rotate(10 626 142)"')+
      // The line: earbud, iPod, guitar lead
      line(`M0 ${L}C22 ${L} 32 214 58 200C92 182 96 140 130 124`,'#fff',3.4)+
      line('M136 128C146 190 128 262 176 284C222 304 262 292 268 236','#fff',3.4)+
      box(126,120,8,20,'#fff',4)+dot(134,120,8,'#fff')+dot(136,120,3.5,'#d7d7dd')+
      // Hand and iPod
      limb('M238 330C262 300 276 268 280 236',34)+
      g('translate(238 92) rotate(9 36 66)',
        box(4,20,72,112,K,20)+box(0,0,72,134,use('mini'),9)+box(0,0,72,134,'none',9,'stroke="#fff" stroke-opacity=".5"')+
        box(9,10,54,40,'#33495c',4)+box(11,12,50,36,'#dfe9dc',2)+type(36,21,'Now Playing','#1b2a33',7.5,SANS,mid)+box(12,24,48,.8,'#1b2a33')+
        type(16,34,'♫ 1 of 9','#1b2a33',7,SANS)+box(15,40,42,4,'none',0,'stroke="#1b2a33" stroke-width=".8"')+box(15,40,18,4,'#1b2a33')+
        dot(36,90,27,'#f7f7f5')+dot(36,90,10.5,'#9fcdea')+type(36,73,'MENU','#8a93a0',6,SANS,mid+' font-weight="700"')+
        path('M14 90l5 -3.5v7ZM19 90l5 -3.5v7ZM58 90l-5 -3.5v7ZM53 90l-5 -3.5v7Z','#8a93a0')+path('M32 106l5 3l-5 3ZM39 106h1.6v6H39Z','#8a93a0')+
        times(3,i=>box(-9,70+i*18,22,14,K,7))+path('M62 62Q84 58 82 84L70 96Q62 84 62 62Z',K))+
      line(`M300 226C320 306 352 306 372 270C388 240 420 262 440 224`,'#fff',3.4)+
      line(`M440 222C470 260 482 190 520 188C566 186 600 ${L} ${W} ${L}`,'#fff',3.4)
    );
  }

  // 7. Glossy black, wet-floor reflection, and a very long line.
  function queue() {
    const floor = 266;
    const person = (x,s,tone,o={}) => g(`translate(${x} ${floor}) scale(${o.flip?-s:s} ${s})`,
      (o.sit
        ? line('M-22 0L16 -44M16 0L-22 -44M-24 -44H18M-24 -44L-30 -88','#59627a',3.5)+path('M-20 -46C-24 -70 -22 -92 -6 -94C10 -94 14 -74 12 -58L34 -56C40 -54 40 -48 38 -42L36 0H24L24 -38L-10 -40Z',tone)+dot(-2,-109,12,tone)
        : path('M-17 -122C-10 -130 10 -130 17 -122C24 -106 23 -84 20 -68L18 0H4L1 -58L-4 0H-18L-20 -68C-23 -84 -24 -106 -17 -122Z',tone)+box(-4,-134,8,12,tone)+oval(0,-145,11.5,13.5,tone))+
      (o.cap?path('M-12 -148C-12 -164 12 -164 12 -149L24 -147V-144H-12Z',o.cap):'')+
      (o.hair?path('M-13 -138C-17 -166 14 -168 13 -146C6 -154 -4 -152 -6 -146L-7 -130C-12 -130 -14 -134 -13 -138Z',o.hair):'')+
      (o.pack?box(-31,-118,16,44,o.pack,7):'')+(o.arms||''));
    const night = i => ['#39435a','#2c354a','#434e68','#333c52'][i%4];
    const crowd =
      person(18,1.02,night(0),{pack:'#5b4a63'})+person(66,.95,night(1),{hair:'#151a26'})+person(112,1.05,night(2),{cap:'#7a3440'})+
      person(172,1,night(3),{sit:1})+person(232,1.08,night(0),{pack:'#3c5a5c',hair:'#131824'})+person(282,.94,night(2),{hair:'#5a4630'})+
      person(334,1.02,night(1),{cap:'#2f5d80',flip:1});
    const me = person(392,1.04,'#2e6bff',{hair:'#10172c',arms:line('M15 -114C28 -100 36 -96 44 -104','#2e6bff',12)+dot(46,-108,6.5,'#f2c4a0')});
    const face = oval(392,floor-151,12,14,'#f2c4a0')+path(`M379 ${floor-146}C374 ${floor-174} 410 ${floor-176} 406 ${floor-152}C398 ${floor-160} 390 ${floor-158} 387 ${floor-151}L385 ${floor-138}C380 ${floor-138} 379 ${floor-142} 379 ${floor-146}Z`,'#10172c');
    const bill = g('translate(424 126) rotate(-14)',box(0,0,58,27,'#d9ecd0',2)+box(3,3,52,21,'none',1,'stroke="#3f7d4c" stroke-width="1.4"')+oval(29,13.5,8,9,'#8dbb8f')+type(29,18,'100','#1f5a30',12,TIMES,mid+' font-weight="700"')+type(6,11,'$','#1f5a30',7,TIMES,bold)+type(48,22,'$','#1f5a30',7,TIMES,bold));
    const icon = ['#5ad13c','#e9ecf2','#f3b53b','#7b8796','#8a5a3c','#1f3a5c','#e6c77a','#4aa3ea','#22252c','#f28a24','#f3d66a','#8f96a3'];
    const phone = g('translate(512 42)',
      box(0,0,112,224,use('bezel'),20)+box(3,3,106,218,'#050609',17)+box(44,14,24,4,'#2c3038',2)+
      box(9,32,94,148,'#000')+box(9,32,94,10,'#b9c2cd')+type(56,40,'6:00 PM','#111',7,HELV,mid+' font-weight="700"')+
      icon.map((c,i)=>box(14+i%4*22,48+Math.floor(i/4)*26,17,17,c,4)+path(`M${14+i%4*22} ${52+Math.floor(i/4)*26}q0 -4 4 -4h9q4 0 4 4v3q-8 4 -17 0Z`,'#fff','opacity=".4"')).join('')+
      box(9,150,94,30,use('dock'))+['#46c52c','#2f8cf0','#4b9ff5','#f58a1f'].map((c,i)=>box(14+i*22,154,17,17,c,4)+path(`M${14+i*22} 158q0 -4 4 -4h9q4 0 4 4v3q-8 4 -17 0Z`,'#fff','opacity=".4"')).join('')+
      dot(56,201,12,'#14161c','stroke="#3a3f4a"')+box(51,196,10,10,'none',2.5,'stroke="#8d95a3" stroke-width="1.3"')+
      path('M20 3H92Q109 3 109 20V86L3 146V20Q3 3 20 3Z','#fff','opacity=".09"'));
    const posts = [44,146,258,366,476];
    const rope = `M-60 ${L-14}`+[...posts,690].map((x,i)=>{const a=i?posts[i-1]:-66;return `Q${(a+x)/2} ${L+(i===5?18:20)} ${x} ${L-14}`}).join('');
    const ropes = posts.map(x=>box(x-3,L-18,6,floor-L+18,use('brass'),2)+dot(x,L-20,6,use('brass'))+oval(x,floor,15,4,'#8b7440')).join('')+
      // Meets both edges at the shared height
      line(`M0 ${L}Q24 ${L+8} 44 ${L-10}`+posts.slice(1).map((x,i)=>`Q${(posts[i]+x)/2} ${L+24} ${x} ${L-10}`).join('')+`Q560 ${L+22} ${W} ${L}`,'#c3142f',7)+
      line(`M0 ${L-1.5}Q24 ${L+6.5} 44 ${L-11.5}`+posts.slice(1).map((x,i)=>`Q${(posts[i]+x)/2} ${L+22.5} ${x} ${L-11.5}`).join('')+`Q560 ${L+20.5} ${W} ${L-1.5}`,'#ff6a78',1.6);
    const all = crowd+me+face+bill+ropes+phone;
    return svg(
      grad('bezel',['#fff','#7d838e','#e6e9ee','#565c67','#c9ced6'])+grad('dock',['#8d95a3','#3b404b'])+grad('brass',['#8c6a24','#f7dc8b','#a37a2b'],1)+
      grad('room',['#04060b',['#111a2c',.55],['#22304c',.83],['#070a12',.832],'#030408'])+glow('spot',[['#a9c6ff',0,.55],['#3d62b0',.5,.2],['#0a1020',1,0]])+glow('cash',[['#c9ffd0',0,.55],['#5fd07a',1,0]])+
      grad('fade',[['#fff',0,.32],['#fff',.8,0]])+`<mask id="bs-wet">${box(0,floor,W,H-floor,use('fade'))}</mask>`+
      box(0,0,W,H,use('room'))+oval(566,150,190,190,use('spot'))+dot(452,134,70,use('cash'))+
      type(30,54,'June 29, 2007','#e9eefb',27,HELV,'font-weight="300" letter-spacing="-.5"')+
      `<g mask="url(#bs-wet)">${g(`translate(0 ${2*floor}) scale(1 -1)`,all)}</g>`+all
    );
  }

  // 8. Three films, one baseline.
  function design() {
    const ink='#141414', paper='#f1eee4', red='#e4261b', A=214, B=428;
    const mm = (x,y,w,t) => line(`M${x} ${y-4}v8M${x+w} ${y-4}v8M${x} ${y}h${w}`,'#fff',1)+type(x+w/2,y-5,t,'#fff',8.5,HELV,mid);
    const tower = [[440,46,24],[466,92,20],[488,118,16],[506,68,30],[538,136,18],[558,104,26],[586,40,18],[606,82,26]];
    const r = rand(21);
    return svg(
      grad('lid',['#e9ebee','#b7bbc2'])+grad('deck',['#f4f5f7',['#a6abb3',.5],'#6f757e'])+
      box(0,0,A,H,paper)+box(A,0,B-A,H,red)+box(B,0,W-B,H,ink)+
      // Type
      line(`M0 62H${A}M0 94H${A}M0 214H${A}`,red,.8,'stroke-dasharray="3 4"')+
      type(16,L,'Rg',ink,164,HELV,'font-weight="700" letter-spacing="-9"')+
      type(8,57,'cap height',red,9,HELV)+type(8,L+13,'baseline',red,9,HELV)+type(8,225,'descender',red,9,HELV)+
      // Object
      path(`M${A+36} 164V66Q${A+36} 58 ${A+44} 58H${B-44}Q${B-36} 58 ${B-36} 66V164Z`,use('lid'))+box(A+44,66,126,90,'#16181d',1)+
      box(A+48,70,118,82,'#8fb3d9')+path(`M${A+48} 152C${A+80} 90 ${A+110} 150 ${B-48} 84V152Z`,'#dbe8f5','opacity=".8"')+path(`M${A+48} 122C${A+90} 72 ${A+130} 128 ${B-48} 70V84C${A+120} 150 ${A+88} 92 ${A+48} 146Z`,'#fff','opacity=".5"')+
      path(`M${A+20} 164H${B-20}V171Q${B-20} ${L} ${B-30} ${L}H${A+30}Q${A+20} ${L} ${A+20} 171Z`,use('deck'))+box(A+92,164,30,3.5,'#8b9098',1.5)+
      mm(A+20,206,174,'')+mm(A+36,42,142,'')+
      // City: elevation above the line, plan below it
      tower.map(([x,y,w],i)=>box(x,y,w,L-y,i%3===1?'#8a867b':paper)+times(Math.floor((L-y-8)/9),j=>times(Math.floor((w-4)/6),k=>r()<.66?box(x+4+k*6,y+6+j*9,3,4.5,ink):''))).join('')+
      line('M595 40V22',paper,2)+
      times(4,j=>times(9,i=>{const x=B+12+i*23,y=192+j*13;return (i===5&&j<3)||j===3&&i>6?'':box(x,y,19,9.5,i===2&&j===1?'#4f9d57':'#55524b');}))+
      line(`M${B+4} 243L${W} 190`,ink,5)+dot(561,212,10,ink)+dot(561,212,6.5,'#55524b')+
      // Titles
      type(14,288,'Helvetica',ink,30,HELV,'font-weight="700" letter-spacing="-1.2"')+type(A+14,288,'Objectified','#fff',30,HELV,'font-weight="700" letter-spacing="-1.2"')+type(B+14,288,'Urbanized',paper,30,HELV,'font-weight="700" letter-spacing="-1.2"')+
      type(15,305,'2007',ink,11,HELV)+type(A+15,305,'2009','#fff',11,HELV)+type(B+15,305,'2011',paper,11,HELV)+
      // The line is the baseline
      line(`M0 ${L}H${A}`,red,3)+line(`M${A} ${L}H${B}`,'#fff',3)+line(`M${B} ${L}H${W}`,red,3)
    );
  }

  // 9. No screens. The string lights pick up the dotted line and carry it home.
  function santaFe() {
    const r = rand(4);
    const ridge = (y,amp,seed,c,step=5) => path(`M0 ${H}`+times(W/step+1,i=>{const x=i*step;return `L${x} ${(y-amp*(.55*Math.sin(x/97+seed)+.3*Math.sin(x/41+seed*2.3)+.12*Math.sin(x/17+seed*5)+.06*Math.sin(x/6.3+seed))).toFixed(1)}`})+`V${H}Z`,c);
    const adobe = (x,y,w,h,face,side,body='') => g(`translate(${x} ${y})`,
      path(`M${w-3} 3L${w+13} 9V${h}H${w-3}Z`,side)+path(`M0 ${h}V6Q0 0 7 0Q${w/2} 2.5 ${w-7} 0Q${w} 0 ${w} 6V${h}Z`,face)+
      times(Math.max(2,Math.floor(w/15)),i=>dot(9+i*(w-18)/(Math.max(2,Math.floor(w/15))-1),12,2.1,'#3a1c2c')+line(`M${9+i*(w-18)/(Math.max(2,Math.floor(w/15))-1)} 13l3 6`,'#3a1c2c',1.2,'opacity=".5"'))+body);
    const lit = (x,y,w=11,h=13) => box(x-2,y-2,w+4,h+4,'#4a2232',1)+box(x,y,w,h,'#ffc765')+line(`M${x+w/2} ${y}v${h}M${x} ${y+h/2}h${w}`,'#8a4a2c',1.3);
    const tree = (x,y,s) => g(`translate(${x} ${y}) scale(${s})`,line('M0 40C-2 20 2 8 0 -8M0 6L-14 -10M0 2L13 -14','#2a1731',5)+
      times(46,i=>{const a=i*2.4,d=Math.sqrt(i/46);return dot(Math.cos(a)*d*(30+i%4*3),-24+Math.sin(a)*d*(21+i%3*3),6+i*7%5,'#3b2140')})+
      times(34,i=>{const a=i*2.4,d=Math.sqrt(i/34);return oval(6+Math.cos(a)*d*30,-31+Math.sin(a)*d*19,2.6,1.5,i%2?'#7d4256':'#5f3350',`transform="rotate(${i*31} ${6+Math.cos(a)*d*30} ${-31+Math.sin(a)*d*19})"`)}));
    const person = (x,s,c,hair) => g(`translate(${x} 190) scale(${s})`,path('M-12 0C-13 -22 -11 -31 0 -32C11 -31 13 -22 12 0Z',c)+dot(0,-41,8,'#7c4338')+path('M-9 -39C-10 -53 10 -53 9 -39C8 -33 -8 -33 -9 -39Z',hair));
    return svg(
      grad('dusk',['#2b2a5e',['#6a4486',.22],['#c45f86',.4],['#f58a6c',.52],['#ffc477',.64],'#ffe2a0'])+glow('sun',[['#fff6cf',0,1],['#ffdd8d',.18,.75],['#ffb067',1,0]])+
      grad('mts',['#7a3f74','#a7566f'])+grad('wall',['#d5805a',['#b35f4c',.3],'#6f3543'])+glow('candle',[['#fff3b8',0,.95],['#ffbe55',.3,.5],['#ff9a3c',1,0]])+
      box(0,0,W,H,use('dusk'))+
      times(26,()=>dot(r()*W,r()*62,.5+r()*.7,'#fff3d6','opacity=".8"'))+
      dot(410,128,150,use('sun'))+dot(410,126,21,'#fffbe6')+
      times(13,i=>{const x=r()*W,y=38+r()*68,w=50+r()*110;return path(`M${x-w} ${y}Q${x-w*.3} ${y-6} ${x} ${y-3}T${x+w} ${y+1}Q${x+w*.2} ${y+5} ${x-w} ${y}Z`,i%2?'#ff9d7c':'#ffc79a',`opacity="${.35+r()*.3}"`)})+
      ridge(124,34,2.1,'#9a5a8c')+ridge(141,24,5.2,use('mts'))+ridge(156,13,.7,'#6d3560')+
      times(70,()=>oval(r()*W,163+r()*22,3+r()*4,2+r()*2,'#4b2549'))+
      // Town
      adobe(30,116,76,90,'#b8654f','#6b3347',lit(14,28)+lit(48,28))+adobe(4,146,62,60,'#cf7a57','#7c3c49',lit(30,24,10,11))+
      adobe(92,132,92,74,'#d98560','#83404a',lit(14,24)+box(46,24,18,50,'#4a2232',1)+box(48,26,14,48,'#2f7f8f')+lit(72,24,9,12))+
      line('M150 190L166 116M162 190L176 116M153 176h12M156 162h12M159 148h12M162 134h12','#5a2c33',2.6)+
      adobe(500,138,88,68,'#c97354','#74394a',lit(16,24)+lit(56,24))+adobe(556,114,70,92,'#a95a4f','#5d2d45',lit(24,30))+
      tree(222,160,1)+tree(478,166,.72)+
      // The corner Steve Jobs put on a slide: Technology St. and Liberal Arts Ave.
      box(275,56,4.5,136,'#3b2a45',1)+box(276,56,1.2,136,'#8f7290')+dot(277.2,54,3.6,'#5a4263')+
      [['TECHNOLOGY',62,-2.5,118],['LIBERAL ARTS',86,2,122]].map(([t,y,a,w])=>g(`rotate(${a} 277 ${y+10})`,
        box(277-w/2,y,w,20,'#0f6b4a',2.5)+box(277-w/2+1.6,y+1.6,w-3.2,16.8,'none',1.6,'stroke="#f4fff6" stroke-width="1.1"')+
        type(277,y+14.6,t,'#f4fff6',12.5,SANS,mid+' font-weight="700" letter-spacing=".7"'))).join('')+
      person(326,1.42,'#2f3f7d','#23152c')+person(366,1.3,'#a03a4d','#3a2030')+
      // Garden wall
      path(`M0 ${L+9}Q160 ${L+6} 320 ${L+9}T${W} ${L+9}V${H}H0Z`,use('wall'))+line(`M0 ${L+10}Q160 ${L+7} 320 ${L+10}T${W} ${L+10}`,'#f0a878',3,'opacity=".8"')+
      times(220,()=>{const x=r()*W,y=200+r()*118;return line(`M${x} ${y}q${4+r()*10} ${r()*4-2} ${10+r()*20} 0`,r()<.5?'#e79a72':'#5a2a3a',1,'opacity=".22"')})+
      path('M274 320V248Q274 212 320 212T366 248V320Z','#54263a')+path('M280 320V249Q280 218 320 218T360 249V320Z','#24717f')+times(4,i=>line(`M${296+i*16} ${i%3?219:226}V320`,'#174f5e',1.6))+dot(350,276,3,'#ffcf7a')+
      times(2,k=>line(`M${k?390:250} 216v7`,'#4a2232',2)+times(30,i=>{const x=(k?390:250)+Math.sin(i*2.1)*6*(1-i/50),y=224+i*2;return path(`M${x} ${y}q5 2 3 11q-6 -3 -3 -11Z`,i%3?'#b3192b':'#d8323a')}))+
      times(9,i=>{const x=[60,84,104,520,548,574,602,130,496][i];return times(9,j=>line(`M${x} 320Q${x+(j-4)*3} ${292-j%3*7} ${x+(j-4)*6} ${280-(4-Math.abs(j-4))*7}`,j%2?'#3f3a4e':'#6d6a66',2))})+
      // The line: a string of bulbs, one every 20 units, hung from posts along the wall
      times(5,i=>box(78+i*120,L-14,4,26,'#4a2232',1))+
      line(`M-40 ${L-10}`+times(6,i=>`Q${20+i*120} ${L+2} ${80+i*120} ${L-10}`),'#3a1c2c',1.6)+
      times(32,i=>{const x=10+i*20,t=((x+40)%120)/120,y=L-10+24*t*(1-t);return dot(x,y+6,17,use('candle'))+box(x-1.8,y-1,3.6,4,'#3a1c2c',1)+oval(x,y+6.5,3.6,4.6,'#ffe39a')+oval(x,y+6.5,1.7,2.6,'#fffdf0')})
    );
  }

  const first = call();
  return [svg(first), svg(paint()), homepage(), online(), calculator(), music(), queue(), design(), santaFe()];
})();
