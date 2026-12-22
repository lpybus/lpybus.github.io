// A detour at the far end of the career rail.
window.careerStory = function (rail, next, update) {
  // Titles and copy. The matching scenes, in the same order, are in backstory-art.js.
  const chapters = [
    ['The computer makes a call', 'You found the long version of my story. It all began with an IBM PCjr and a modem. The games I wanted were on bulletin board systems, so my computer had to phone somebody else’s computer and wait for it to pick up.'],
    ['Learning the controls', 'Mario Teaches Typing got me using the keyboard. Kid Pix got me using the mouse. Then AOL gave me an email address, and for the first time the computer had a person on the other end.'],
    ['Under construction', 'After The Phantom Menace came out, I built it a tribute page on GeoCities. I also ran a fan site called Pikachu’s Pokémon Center. Nobody was clamoring for either, but it gave me an excuse to learn HTML. And soon, anybody with a modem could drop by.'],
    ['Everybody’s online', 'Then everyone I knew showed up. We talked on AIM, kept journals on LiveJournal and Xanga, and rearranged the Top 8 on our MySpace pages. In virtual spaces like AWABA/Ameriworld and Graal Online, I got to know people I’d only ever met on a screen.'],
    ['Show your work', 'In calculus, I wrote games on my TI-83. From a few desks away, that looks exactly like doing calculus. I went to the Math Olympics, too, for the JavaScript event. By then I liked making a game as much as playing one.'],
    ['Now playing', 'My first iPod was a Mini. Last.fm kept a running list of everything I listened to, and it could point me to people whose lists looked like mine. That’s how I would end up meeting some good friends who would later become bandmates.'],
    ['The $100 iPhone', 'I waited in line for the first iPhone, but I went home without one. A customer from work had paid me $100 to keep his place. I’m counting it as my first paid work in tech.'],
    ['Somebody decided that', 'I got my first PowerBook, secondhand, in 2008. Then Gary Hustwit’s films got me looking at type, everyday objects and whole cities. Somebody had decided how all of it should work. How could they tell if they’d got it right?'],
    ['It had a name', 'Around the same time, on vacation in Santa Fe, I learned about human factors, a whole field devoted to how people use the things we make. It sat at the intersection Steve Jobs talked about, where technology meets the liberal arts. I’d been circling that block since the PCjr. It had a name, and you could get a PhD in it. So\u00a0I\u00a0did.'],
  ];
  const atEnd = () => rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 2;
  const stop = rail.lastElementChild;
  let attempts = 0;
  const portal = document.createElement('button');
  portal.className = 'secret-door';
  portal.textContent = '?';
  portal.setAttribute('aria-label', 'Open the story before my career');
  portal.setAttribute('aria-haspopup', 'dialog');
  portal.onclick = showStory;
  // The artwork is only worth downloading once the door is showing.
  let art;
  const loadArt = () => art ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.onload = () => resolve(window.backstoryArt);
    script.onerror = () => { art = null; script.remove(); reject(); };
    script.src = 'backstory-art.js';
    document.head.append(script);
  });

  function tryRight() {
    if (!atEnd()) return false;
    if (++attempts === 3) {
      stop.append(portal);
      loadArt().catch(() => {}); // showStory retries
      if (document.activeElement === next || document.activeElement === rail) {
        portal.focus({preventScroll:true});
      }
      update();
    }
    return true;
  }

  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && atEnd()) {
      e.preventDefault();
      if (!e.repeat) tryRight();
    }
  });
  next.addEventListener('keydown', e => {
    if (e.repeat && ['Enter',' '].includes(e.key)) e.preventDefault();
  });

  // Count only gestures that started at the edge. Momentum belongs to the same gesture.
  let lastWheel = -Infinity;
  rail.addEventListener('wheel', e => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    const fresh = e.timeStamp - lastWheel > 220;
    lastWheel = e.timeStamp;
    if (fresh && dx > 0 && (e.shiftKey || dx > Math.abs(e.deltaY))) tryRight();
  }, {passive:true});
  function swipe(element, ready, action) {
    let start;
    element.addEventListener('touchstart', e => {
      start = ready() && e.touches.length === 1 && e.touches[0];
    }, {passive:true});
    element.addEventListener('touchend', e => {
      if (!start) return;
      const end = e.changedTouches[0];
      const dx = start.clientX - end.clientX;
      if (Math.abs(dx) > Math.max(36, Math.abs(start.clientY-end.clientY)*1.5)) action(Math.sign(dx));
      start = null;
    });
  }
  swipe(rail, atEnd, direction => { if (direction > 0) tryRight(); });

  const css = document.createElement('style');
  css.textContent = `
    #career li:has(.secret-door)::before {
      display:block; width:calc(100% - 2rem); height:3px; top:calc(1.86rem - 1px);
      background:radial-gradient(circle, var(--accent) 1.35px,transparent 1.5px) 0 50% / 8px 3px;
      transform-origin:left;
    }
    #career .secret-door {
      position:absolute; right:.5rem; top:calc(1.86rem - 21px); width:42px; height:42px;
      color:white; font:bold 24px monospace; background:#174ac7;
      border:3px solid white; box-shadow:0 0 0 2px #174ac7,4px 5px #102344;
    }
    #career .secret-door:is(:hover,:focus-visible) { background:#101e37; color:#84ffcb; }
    body:has(#before[open]) { overflow:hidden }
    #before {
      width:min(44rem,94vw,max(20rem,180dvh - 41.5rem)); max-width:none; max-height:90dvh; padding:0;
      background:#f7faff; color:#101e37; border:2px solid #101e37;
      box-shadow:6px 6px #174ac7; overscroll-behavior:contain;
    }
    #before::backdrop { background:#071631ce; }
    #before .strip, #before .pager {display:flex;justify-content:space-between;align-items:center;}
    #before .strip {padding-left:1rem; font:bold .82rem monospace; color:white; background:#174ac7}
    #before button {border:0; min-height:44px; width:auto; padding:0 1rem; font:bold .88rem monospace;}
    #before .strip button {color:white;font-size:1.4rem}
    #before .strip button:hover {background:#101e37}
    #before .scene {overflow:hidden; aspect-ratio:2; background:#101e37; touch-action:pan-y;}
    #before .film {display:flex; height:100%; transform:translateX(calc(var(--at) * -100%));}
    #before svg {flex:0 0 100%; width:100%; height:100%; display:block;}
    #before article {padding:clamp(1rem,4vw,1.7rem); touch-action:pan-y;}
    #before h2 {font:600 clamp(1.45rem,4vw,2rem)/1.15 'Space Grotesk',sans-serif;letter-spacing:-.04em;text-transform:none;color:inherit}
    #before p {margin:.65rem 0 0; font-size:clamp(1rem,2vw,1.125rem); min-height:7.5em; text-wrap:pretty}
    @media (min-width:43.01rem) and (max-height:50rem) { #before p {font-size:1rem} }
    @media (max-width:43rem) { #before p {min-height:12em} }
    @media (max-width:23rem) { #before p {min-height:13.5em} }
    #before .pager {border-top:1px solid #c4cfe2; font:bold .85rem monospace; color:#174ac7; padding:.5rem}
    #before .stops {display:flex; align-items:center;}
    #before .stops i {width:7px; height:7px; border-radius:50%; background:#8fa6d3;}
    #before .stops i + i {margin-left:15px; position:relative;}
    #before .stops i + i::before {content:""; position:absolute; right:9px; top:3px; width:11px; height:1px; background:#adbbd3;}
    #before .stops i.past {background:#101e37;}
    #before .stops i.here {background:#174ac7; box-shadow:0 0 0 4px #cde1f8;}
    @media (max-width:30rem) {
      #before .stops i {width:5px; height:5px;}
      #before .stops i + i {margin-left:7px;}
      #before .stops i + i::before {display:none;}
      #before .pager button {padding:0 .7rem;}
    }
    #before .forward {background:#174ac7;color:white}
    #before .forward:hover {background:#101e37}
    #before button:focus-visible {outline:2px dashed currentColor;outline-offset:-5px}
    @media(prefers-reduced-motion:no-preference) {
      #career li:has(.secret-door)::before {animation:extend .45s ease-out backwards}
      #career .secret-door {animation:pop .25s .4s backwards}
      @keyframes extend {from {transform:scaleX(0)}}
      @keyframes pop {from {transform:scale(.1)}}
      #before .film {transition:transform .7s cubic-bezier(.6,0,.2,1)}
      #before .blink {animation:blink 1.4s steps(2) 4}
      @keyframes blink {50% {opacity:.12}}
      #career .arrived::after {animation:arrive .8s ease-out 3}
      @keyframes arrive {from {box-shadow:0 0 0 0 #174ac7} to {box-shadow:0 0 0 14px #174ac700}}
    }
    #career .arrived::after {background:var(--accent)}
    #career .arrived img {filter:none}`;
  document.head.append(css);
  return {
    tryRight,
    get revealed() { return portal.isConnected; },
    reset() { if (!portal.isConnected) attempts = 0; }
  };

  function showStory() {
    const dialog = document.createElement('dialog');
    dialog.id = 'before';
    dialog.setAttribute('aria-labelledby','memory');
    dialog.innerHTML = `<div class="strip">BEFORE THE TIMELINE<button aria-label="Close story">×</button></div>
      <div class="scene"><div class="film"></div></div>
      <article aria-live="polite" aria-atomic="true"><h2 id="memory"></h2><p></p></article>
      <div class="pager"><button>← Back</button><span class="stops" role="img">${'<i></i>'.repeat(chapters.length)}</span><button class="forward" autofocus>Next →</button></div>`;
    const [close,back,forward] = dialog.querySelectorAll('button');
    const film = dialog.querySelector('.film');
    const stops = dialog.querySelector('.stops');
    const last = chapters.length-1;
    let index = 0;
    let arriving = false;
    function draw(i) {
      if (i < 0 || i > last) return;
      index = i;
      const [title,copy] = chapters[i];
      film.style.setProperty('--at', i);
      dialog.querySelector('h2').textContent = title;
      dialog.querySelector('p').textContent = copy;
      stops.setAttribute('aria-label', `Stop ${i+1} of ${chapters.length}`);
      [...stops.children].forEach((s,j) => s.className = j < i ? 'past' : j === i ? 'here' : '');
      if (!i && document.activeElement === back) forward.focus();
      back.disabled = !i;
      forward.textContent = i === last ? 'NC State →' : 'Next →';
      dialog.scrollTop = 0;
    }
    // The story ends where the career timeline begins, so put the reader there.
    function finish() {
      arriving = true;
      dialog.close();
    }
    function arrive() {
      const school = document.getElementById('nc-state');
      rail.scrollTo({left: school.offsetLeft - rail.firstElementChild.offsetLeft});
      rail.focus({preventScroll:true});
      school.classList.add('arrived');
      setTimeout(() => school.classList.remove('arrived'), 3200);
    }
    close.onclick = () => dialog.close();
    forward.onclick = () => index === last ? finish() : draw(index+1);
    back.onclick = () => draw(index-1);
    dialog.onkeydown = e => {
      if (['ArrowRight','ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        draw(index + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    swipe(dialog, () => true, d => draw(index+d));
    dialog.onclose = () => {
      dialog.remove();
      if (arriving) arrive();
      else portal.focus({preventScroll:true});
    };
    document.body.append(dialog);
    draw(0);
    dialog.showModal();
    // The words still work if the pictures don't arrive.
    loadArt().then(scenes => { film.innerHTML = scenes.join(''); },
      () => { dialog.querySelector('.scene').hidden = true; });
  }
};
