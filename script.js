// ===================================================================
// Happy Birthday — বউ জান  |  interactions & animations
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {

  const sky        = document.getElementById('sky');
  const intro       = document.getElementById('intro');
  const gift        = document.getElementById('gift');
  const giftLid     = document.getElementById('giftLid');
  const openBtn     = document.getElementById('openBtn');
  const scene       = document.getElementById('scene');
  const balloonsBox = document.getElementById('balloons');
  const replayBtn   = document.getElementById('replayBtn');
  const canvas      = document.getElementById('confettiCanvas');
  const ctx         = canvas.getContext('2d');

  /* ---------------- ambient floating hearts / sparkles ---------------- */
  const AMBIENT_EMOJI = ['❤️','💕','💛','✨','🎈'];
  function spawnAmbient(){
    const el = document.createElement('span');
    el.className = 'spark';
    el.textContent = AMBIENT_EMOJI[Math.floor(Math.random()*AMBIENT_EMOJI.length)];
    const left = Math.random()*100;
    const duration = 9 + Math.random()*8;
    const drift = (Math.random()*140 - 70) + 'px';
    el.style.left = left + 'vw';
    el.style.fontSize = (0.8 + Math.random()*1.4) + 'rem';
    el.style.animationDuration = duration + 's';
    el.style.setProperty('--drift', drift);
    sky.appendChild(el);
    setTimeout(() => el.remove(), duration*1000 + 500);
  }
  for(let i=0;i<10;i++) setTimeout(spawnAmbient, i*450);
  setInterval(spawnAmbient, 900);

  /* ---------------- balloons in main scene ---------------- */
  const BALLOON_COLORS = ['#d21e50','#e5c158','#1c3fa8','#ff7a9c','#3f63e0','#f2c14e'];
  function spawnBalloon(){
    const b = document.createElement('div');
    b.className = 'balloon';
    const color = BALLOON_COLORS[Math.floor(Math.random()*BALLOON_COLORS.length)];
    b.style.background = `radial-gradient(circle at 35% 30%, ${lighten(color)}, ${color})`;
    b.style.color = color;
    b.style.left = (Math.random()*90) + 'vw';
    const duration = 10 + Math.random()*8;
    b.style.animationDuration = duration + 's';
    b.style.animationDelay = (Math.random()*4) + 's';
    const size = 46 + Math.random()*26;
    b.style.width = size + 'px';
    b.style.height = (size*1.25) + 'px';
    balloonsBox.appendChild(b);
    setTimeout(() => b.remove(), (duration+4)*1000);
  }
  function lighten(hex){
    // quick lighten for a glossy highlight
    const c = hex.replace('#','');
    const num = parseInt(c,16);
    let r = (num>>16) + 70, g = ((num>>8)&0xff) + 70, bl = (num&0xff) + 70;
    r=Math.min(255,r); g=Math.min(255,g); bl=Math.min(255,bl);
    return `rgb(${r},${g},${bl})`;
  }
  let balloonInterval = null;
  function startBalloons(){
    for(let i=0;i<7;i++) setTimeout(spawnBalloon, i*350);
    balloonInterval = setInterval(spawnBalloon, 1600);
  }
  function stopBalloons(){
    clearInterval(balloonInterval);
    balloonsBox.innerHTML = '';
  }

  /* ---------------- confetti burst ---------------- */
  function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const CONFETTI_COLORS = ['#e5c158','#d21e50','#3f63e0','#fbeec3','#ff7a9c','#fdf6e6'];
  let confetti = [];
  function burstConfetti(originX, originY, count=140){
    for(let i=0;i<count;i++){
      const angle = Math.random()*Math.PI*2;
      const speed = 3 + Math.random()*8;
      confetti.push({
        x: originX, y: originY,
        vx: Math.cos(angle)*speed*(Math.random()*0.6+0.4),
        vy: Math.sin(angle)*speed - 4,
        size: 5 + Math.random()*6,
        color: CONFETTI_COLORS[Math.floor(Math.random()*CONFETTI_COLORS.length)],
        rot: Math.random()*Math.PI,
        vrot: (Math.random()-0.5)*0.3,
        life: 0,
        maxLife: 90 + Math.random()*50,
        shape: Math.random()>0.5 ? 'rect':'circle'
      });
    }
  }
  let animId = null;
  function animateConfetti(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    confetti.forEach(p => {
      p.vy += 0.14; // gravity
      p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.life++;
      const alpha = Math.max(0, 1 - p.life/p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if(p.shape === 'rect'){
        ctx.fillRect(-p.size/2, -p.size/3, p.size, p.size*0.66);
      } else {
        ctx.beginPath();
        ctx.arc(0,0,p.size/2,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    });
    confetti = confetti.filter(p => p.life < p.maxLife && p.y < canvas.height + 50);
    animId = requestAnimationFrame(animateConfetti);
  }
  animateConfetti();

  /* ---------------- gift open sequence ---------------- */
  function openGift(){
    gift.classList.add('opened');
    giftLid.classList.add('open');

    // little sparkle burst right where the box is
    const rect = gift.getBoundingClientRect();
    burstConfetti(rect.left + rect.width/2, rect.top + rect.height*0.25, 90);

    setTimeout(() => {
      intro.classList.add('hide');
      scene.classList.add('show');
      startBalloons();
      const cRect = canvas.getBoundingClientRect();
      burstConfetti(cRect.width/2, cRect.height*0.25, 200);
      window.scrollTo({top:0, behavior:'smooth'});
    }, 950);
  }

  openBtn.addEventListener('click', openGift);
  gift.addEventListener('click', openGift);

  /* ---------------- replay ---------------- */
  replayBtn.addEventListener('click', () => {
    scene.classList.remove('show');
    stopBalloons();
    gift.classList.remove('opened');
    giftLid.classList.remove('open');
    intro.classList.remove('hide');
    window.scrollTo({top:0, behavior:'smooth'});
  });

});