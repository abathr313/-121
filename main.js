/** 
 * Abather Portfolio Game Center Engine - V4.1 STABLE
 * 10 Games - Fixed Rendering
 */

document.addEventListener('DOMContentLoaded', () => {
    initUltraAnimations();
    lucide.createIcons();
    setupAura();
});

function setupAura() {
    const aura = document.createElement('div');
    aura.className = 'custom-cursor';
    document.body.appendChild(aura);
    document.addEventListener('mousemove', (e) => {
        aura.style.display = 'block';
        gsap.to(aura, { x: e.clientX - 30, y: e.clientY - 30, duration: 0.2 });
    });
}

function initUltraAnimations() {
    try {
        if (typeof gsap !== 'undefined') {
            gsap.from(".main-title", { y: 60, opacity: 0, duration: 1, ease: "power3.out" });
            gsap.from(".hero-subtitle", { y: 30, opacity: 0, duration: 1, delay: 0.3 });
            gsap.from(".game-card", { 
                scale: 0.9, 
                opacity: 0, 
                duration: 0.6, 
                stagger: 0.08,
                delay: 0.5,
                onComplete: () => { if(window.lucide) lucide.createIcons(); }
            });
        }
    } catch(e) { console.error("GSAP Error", e); }
    // Fallback icon creation
    setTimeout(() => { if(window.lucide) lucide.createIcons(); }, 1000);
}

window.openGame = (gameId) => {
    const overlay = document.getElementById('game-overlay');
    const stage = document.getElementById('game-stage');
    const title = document.getElementById('modal-game-title');
    
    if(!overlay || !stage) return;
    
    overlay.style.display = 'flex';
    stage.innerHTML = '<div style="color:#fff; font-size:1.5rem;">جاري التحميل...</div>';

    const games = {
        'memory': { name: 'الذاكرة الماسية', fn: initMemory },
        'snake': { name: 'ثعبان النيون', fn: initSnake },
        'tictactoe': { name: 'تحدي أباذر (AI)', fn: initTicTacToe },
        'whack': { name: 'صياد السايبر', fn: initWhack },
        'rps': { name: 'التحدي الثلاثي', fn: initRPS },
        'piano': { name: 'بيانو النجوم', fn: initPiano },
        'codeninja': { name: 'نينجا الأكواد', fn: initCodeNinja },
        'skyrunner': { name: 'مغامرة أباذر', fn: initSkyRunner },
        'gravity': { name: 'قفزة الفيزياء', fn: initGravityJump },
        'color': { name: 'تطابق האلوان', fn: initColorMatch }
    };

    const g = games[gameId];
    if(g) {
        title.innerText = g.name;
        setTimeout(() => g.fn(stage), 300);
    }
};

window.closeGame = () => {
    if(window.gameInterval) clearInterval(window.gameInterval);
    document.getElementById('game-overlay').style.display = 'none';
    document.getElementById('game-stage').innerHTML = '';
};

// --- GAMES ENGINES ---

function initMemory(c) {
    const syms = ['💎', '🚀', '🔥', '⚡', '🎮', '💡', '🌟', '🍀'];
    let cards = [...syms, ...syms].sort(() => Math.random() - 0.5);
    c.innerHTML = `<div style="display:grid; grid-template-columns:repeat(4,1fr); gap:12px;">${cards.map(s => `<div class="m-card" data-s="${s}" style="height:90px; width:70px; display:flex; align-items:center; justify-content:center; font-size:2.2rem; cursor:pointer; border-radius:15px; background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.1); transition:0.3s; color:#fff;">?</div>`).join('')}</div>`;
    let active = [];
    c.querySelectorAll('.m-card').forEach(el => {
        el.onclick = () => {
            if(active.length < 2 && el.innerText === '?') {
                el.innerText = el.dataset.s; el.style.background = 'var(--primary)'; active.push(el);
                if(active.length === 2) {
                    if(active[0].dataset.s === active[1].dataset.s) { active = []; confetti({particleCount:40}); } 
                    else { setTimeout(() => { active.forEach(a => { a.innerText='?'; a.style.background='rgba(255,255,255,0.1)'; }); active=[]; }, 800); }
                }
            }
        };
    });
}

function initSnake(c) {
    c.innerHTML = `<canvas id="sc" width="300" height="300" style="background:#000; border:2px solid var(--primary); border-radius:10px;"></canvas>`;
    const ctx = document.getElementById('sc').getContext('2d');
    let snake = [{x:160, y:160}]; let food = {x:80, y:80}; let dir = 'R';
    window.gameInterval = setInterval(() => {
        ctx.fillStyle='#000'; ctx.fillRect(0,0,300,300);
        ctx.fillStyle='#ec4899'; ctx.fillRect(food.x, food.y, 20, 20);
        ctx.fillStyle='#6366f1'; snake.forEach(s => ctx.fillRect(s.x, s.y, 20, 20));
        let h = {...snake[0]};
        if(dir=='R') h.x+=20; if(dir=='L') h.x-=20; if(dir=='U') h.y-=20; if(dir=='D') h.y+=20;
        if(h.x==food.x && h.y==food.y) { food={x:Math.floor(Math.random()*14)*20, y:Math.floor(Math.random()*14)*20}; } else { snake.pop(); }
        snake.unshift(h);
        if(h.x<0||h.x>=300||h.y<0||h.y>=300) { clearInterval(window.gameInterval); alert('انتهت اللعبة'); closeGame(); }
    }, 150);
}

function initTicTacToe(c) {
    c.innerHTML = `<div style="display:grid; grid-template-columns:repeat(3,100px); gap:15px;">${Array(9).fill().map((_,i)=>`<div class="ttt" data-i="${i}" style="height:100px; background:rgba(255,255,255,0.1); border-radius:15px; display:flex; align-items:center; justify-content:center; font-size:3.5rem; font-weight:900; cursor:pointer; color:#fff;"></div>`).join('')}</div>`;
    let b = Array(9).fill(null);
    c.querySelectorAll('.ttt').forEach(el => {
        el.onclick = () => {
            if(!b[el.dataset.i]) { 
                b[el.dataset.i]='X'; el.innerText='X'; el.style.color='var(--primary-alt)';
                let empty = b.map((v,i)=>v==null?i:null).filter(v=>v!=null);
                if(empty.length) { 
                    let m = empty[Math.floor(Math.random()*empty.length)]; 
                    b[m]='O'; let cell = c.querySelector(`[data-i="${m}"]`);
                    cell.innerText='O'; cell.style.color='var(--secondary)';
                }
            }
        };
    });
}

function initWhack(c) {
    c.innerHTML = `<div style="display:grid; grid-template-columns:repeat(3,100px); gap:20px;">${Array(9).fill().map(()=>`<div style="height:100px; background:#1e1b4b; border-radius:20px; position:relative; overflow:hidden;"><div class="m" style="width:70px; height:70px; background:var(--secondary); position:absolute; bottom:-100%; left:15px; transition:0.2s; border-radius:50%; cursor:pointer;"></div></div>`).join('')}</div>`;
    window.gameInterval = setInterval(() => {
        let ms = c.querySelectorAll('.m'); let m = ms[Math.floor(Math.random()*9)];
        m.style.bottom = '15px'; setTimeout(()=> m.style.bottom = '-100%', 750);
    }, 1000);
    c.querySelectorAll('.m').forEach(m => m.onclick = () => { m.style.bottom='-100%'; confetti({particleCount:20}); });
}

function initRPS(c) {
    c.innerHTML = `<div style="display:flex; gap:20px;"><button class="btn btn-glass" onclick="playR('🪨')">🪨</button><button class="btn btn-glass" onclick="playR('📄')">📄</button><button class="btn btn-glass" onclick="playR('✂️')">✂️</button></div><h2 id="rr" style="margin-top:2.5rem; color:var(--gold);">اختر سلاحك!</h2>`;
    window.playR = (u) => { 
        let opts = ['🪨','📄','✂️']; let ai = opts[Math.floor(Math.random()*3)];
        document.getElementById('rr').innerText = `أنت: ${u} | أباذر: ${ai}`;
        confetti();
    };
}

function initPiano(c) {
    c.innerHTML = `<div id="pb" style="width:300px; height:450px; background:#000; position:relative; overflow:hidden; border:2px solid #fff; border-radius:20px;"></div>`;
    window.gameInterval = setInterval(() => {
        let t = document.createElement('div'); t.style = `width:75px; height:120px; background:var(--primary-alt); position:absolute; top:-120px; left:${Math.floor(Math.random()*4)*75}px; border-radius:10px; cursor:pointer;`;
        document.getElementById('pb').appendChild(t);
        gsap.to(t, {top:450, duration:2.2, ease:"none", onComplete:()=>t.remove()});
        t.onclick = () => { t.remove(); confetti({particleCount:10}); };
    }, 900);
}

function initCodeNinja(c) {
    const ws = ['abather', 'code', 'ninja', 'uxui', 'legend'];
    c.innerHTML = `<h2 id="tw" style="font-size:3.5rem; color:var(--cyan); margin-bottom:2rem;"></h2><input id="ti" type="text" style="width:100%; padding:20px; font-size:1.8rem; text-align:center; background:rgba(255,255,255,0.05); color:#fff; border:1px solid var(--border); border-radius:15px;">`;
    let tw = document.getElementById('tw'); let ti = document.getElementById('ti');
    function n() { tw.innerText = ws[Math.floor(Math.random()*ws.length)]; ti.value=''; ti.focus(); }
    ti.oninput = () => { if(ti.value.toLowerCase()==tw.innerText) { confetti(); n(); } };
    n();
}

function initSkyRunner(c) {
    c.innerHTML = `<div id="ra" style="width:320px; height:450px; background:#111; position:relative; overflow:hidden; border:2px solid var(--red); border-radius:25px;"><div id="rp" style="width:50px; height:50px; position:absolute; bottom:20px; left:135px; font-size:2.5rem;">🚀</div></div>`;
    let px = 135;
    document.onkeydown=(e)=>{ if(e.key=='ArrowLeft' && px>0) px-=30; if(e.key=='ArrowRight' && px<270) px+=30; document.getElementById('rp').style.left=px+'px'; };
    window.gameInterval = setInterval(() => {
        let r = document.createElement('div'); r.style=`width:40px; height:40px; position:absolute; top:-50px; left:${Math.random()*280}px; font-size:2rem;`;
        r.innerText='☄️'; document.getElementById('ra').appendChild(r);
        gsap.to(r, {top:450, duration:2.8, ease:"none", onComplete:()=>r.remove()});
    }, 1100);
}

function initGravityJump(c) {
    c.innerHTML = `<div id="gj" style="width:300px; height:450px; background:#0f172a; position:relative; overflow:hidden; border:2px solid var(--primary-alt); border-radius:20px; cursor:pointer;" onclick="flipG()">
        <div id="gp" style="width:30px; height:30px; background:var(--gold); border-radius:5px; position:absolute; bottom:0; left:135px;"></div>
        <div style="position:absolute; top:10px; left:10px; color:#fff;">اضغط للقفز!</div>
    </div>`;
    let gy = 0; let gv = 0;
    window.flipG = () => { gv = 15; };
    window.gameInterval = setInterval(() => {
        if(gv > 0) { gy += gv; gv -= 1; } else { gy -= 3; }
        if(gy < 0) gy = 0; if(gy > 420) gy = 420;
        document.getElementById('gp').style.bottom = gy + 'px';
    }, 30);
}

function initColorMatch(c) {
    const clrs = ['Red', 'Blue', 'Green', 'Yellow'];
    const codes = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'];
    c.innerHTML = `<div style="text-align:center;"><h2 id="cw" style="font-size:4rem; margin-bottom:2rem;"></h2><div style="display:flex; gap:15px; justify-content:center;">
        <button class="btn btn-primary" onclick="checkM(true)">متطابق</button>
        <button class="btn btn-glass" onclick="checkM(false)">مختلف</button>
    </div><h3 id="cs" style="margin-top:2rem; color:#fff;">النقاط: 0</h3></div>`;
    let score = 0; let curW, curC;
    window.nextC = () => {
        curW = Math.floor(Math.random()*4); curC = Math.floor(Math.random()*4);
        let w = document.getElementById('cw'); w.innerText = clrs[curW]; w.style.color = codes[curC];
    };
    window.checkM = (m) => {
        if((curW == curC) == m) { score++; confetti({particleCount:20}); } else { score = 0; }
        document.getElementById('cs').innerText = `النقاط: ${score}`; window.nextC();
    };
    window.nextC();
}
