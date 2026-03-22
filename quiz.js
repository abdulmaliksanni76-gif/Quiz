/**
 * APP CONFIGURATION & DATA
 */
const CONFIG = {
    levels: [
        "$100", "$500", "$1,000", "$2,000", "$5,000", 
        "$10,000", "$20,000", "$50,000", "$100,000", "$250,000",
        "$500,000", "$1 Million", "$10 Million", "$100 Million", "$1 BILLION"
    ],
    safeZones: [4, 9, 14], // Indices for 5, 10, and 15
    timeLimit: 30
};

const BANK = [
    { q: "Which planet is closest to the Sun?", o: ["Venus", "Mars", "Mercury", "Earth"], c: 2 },
    { q: "Which gas do plants absorb from the atmosphere?", o: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], c: 1 },
    { q: "How many continents are there on Earth?", o: ["5", "6", "7", "8"], c: 2 },
    { q: "What is the largest mammal in the world?", o: ["Elephant", "Blue Whale", "Giraffe", "Great White Shark"], c: 1 },
    { q: "Which color is created by mixing blue and yellow?", o: ["Purple", "Green", "Orange", "Brown"], c: 1 },
    { q: "What is the capital of Japan?", o: ["Seoul", "Beijing", "Bangkok", "Tokyo"], c: 3 },
    { q: "How many legs does a spider typically have?", o: ["6", "8", "10", "12"], c: 1 },
    { q: "What is the boiling point of water in Celsius?", o: ["90°C", "100°C", "110°C", "120°C"], c: 1 },
    { q: "Which fruit is known for having its seeds on the outside?", o: ["Apple", "Banana", "Strawberry", "Blueberry"], c: 2 },
    { q: "Who painted the Mona Lisa?", o: ["Van Gogh", "Picasso", "Da Vinci", "Claude Monet"], c: 2 },
    { q: "Which language has the most native speakers?", o: ["English", "Spanish", "Mandarin Chinese", "Hindi"], c: 2 },
    { q: "What is the main ingredient in hummus?", o: ["Lentils", "Chickpeas", "Black beans", "Peas"], c: 1 },
    { q: "Which country is home to the Kangaroo?", o: ["New Zealand", "South Africa", "Australia", "Brazil"], c: 2 },
    { q: "What is the hardest natural substance on Earth?", o: ["Gold", "Iron", "Diamond", "Quartz"], c: 2 },
    { q: "Which star is at the center of our Solar System?", o: ["Polaris", "Sirius", "Proxima Centauri", "The Sun"], c: 3 }
];

/**
 * GAME ENGINE
 */
const game = {
    currentIndex: 0,
    timer: null,
    secondsLeft: CONFIG.timeLimit,
    active: true,
    lifelines: { f50: false, aud: false, phn: false },

    init() {
        console.log("Game initializing...");
        this.renderLadder();
        this.loadQuestion();
        this.bindEvents();
    },

    renderLadder() {
        const ladder = document.getElementById('ladder-container');
        if (!ladder) return;
        
        ladder.innerHTML = CONFIG.levels.map((val, i) => `
            <div class="level-item p-2 mb-1 flex justify-between rounded text-sm 
                ${i === this.currentIndex ? 'active' : ''} 
                ${CONFIG.safeZones.includes(i) ? 'safe-point' : 'text-yellow-600/70'}">
                <span>${i + 1}</span>
                <span>${val}</span>
            </div>
        `).join('');
    },

    loadQuestion() {
        if (this.currentIndex >= BANK.length) {
            this.finish("VICTORY!", `Incredible! You reached the top and won ${CONFIG.levels[14]}!`);
            return;
        }

        this.active = true;
        const data = BANK[this.currentIndex];
        const questionDisplay = document.getElementById('display-question');
        if (questionDisplay) questionDisplay.textContent = data.q;
        
        const buttons = document.querySelectorAll('.answer-choice');
        buttons.forEach((btn, i) => {
            btn.classList.remove('correct', 'wrong', 'opacity-0');
            btn.disabled = false;
            btn.style.visibility = "visible"; // Ensure 50:50 resets correctly
            const textSpan = btn.querySelector('.choice-text');
            if (textSpan) textSpan.textContent = data.o[i];
        });

        this.startTimer();
    },

    startTimer() {
        clearInterval(this.timer);
        this.secondsLeft = CONFIG.timeLimit;
        const el = document.getElementById('countdown');
        if (!el) return;

        el.textContent = this.secondsLeft;
        el.classList.remove('text-red-500');

        this.timer = setInterval(() => {
            this.secondsLeft--;
            el.textContent = this.secondsLeft;
            if (this.secondsLeft <= 10) el.classList.add('text-red-500');
            if (this.secondsLeft <= 0) {
                clearInterval(this.timer);
                this.gameOver("Time's Up!");
            }
        }, 1000);
    },

    checkAnswer(idx) {
        if (!this.active) return;
        this.active = false;
        clearInterval(this.timer);

        const correctIdx = BANK[this.currentIndex].c;
        const selectedBtn = document.querySelector(`[data-choice="${idx}"]`);
        const correctBtn = document.querySelector(`[data-choice="${correctIdx}"]`);

        if (idx === correctIdx) {
            if (selectedBtn) selectedBtn.classList.add('correct');
            setTimeout(() => {
                this.currentIndex++;
                this.renderLadder();
                this.loadQuestion();
            }, 1200);
        } else {
            if (selectedBtn) selectedBtn.classList.add('wrong');
            if (correctBtn) correctBtn.classList.add('correct');
            setTimeout(() => this.gameOver("Wrong Answer"), 1200);
        }
    },

    gameOver(reason) {
        clearInterval(this.timer);
        let prizeIndex = -1;
        for (let safe of CONFIG.safeZones) {
            if (this.currentIndex > safe) prizeIndex = safe;
        }
        const winnings = prizeIndex === -1 ? "$0" : CONFIG.levels[prizeIndex];
        this.finish("GAME OVER", `${reason}. You're leaving with ${winnings}.`);
    },

    finish(title, msg) {
        const titleEl = document.getElementById('end-title');
        const summaryEl = document.getElementById('end-summary');
        const screenEl = document.getElementById('end-screen');
        
        if (titleEl) titleEl.textContent = title;
        if (summaryEl) summaryEl.textContent = msg;
        if (screenEl) screenEl.classList.remove('hidden');
    },

    reset() {
        this.currentIndex = 0;
        this.lifelines = { f50: false, aud: false, phn: false };
        document.getElementById('end-screen')?.classList.add('hidden');
        
        ['help-5050', 'help-audience', 'help-friend'].forEach(id => {
            document.getElementById(id)?.classList.remove('disabled-lifeline');
        });
        
        this.renderLadder();
        this.loadQuestion();
    },

    bindEvents() {
        document.querySelectorAll('.answer-choice').forEach(btn => {
            btn.onclick = () => this.checkAnswer(parseInt(btn.dataset.choice));
        });

        const l50 = document.getElementById('help-5050');
        if (l50) l50.onclick = () => this.use5050();

        const lAud = document.getElementById('help-audience');
        if (lAud) lAud.onclick = () => this.useAudience();

        const lPhn = document.getElementById('help-friend');
        if (lPhn) lPhn.onclick = () => this.useFriend();
        
        const quitBtn = document.getElementById('quit-game');
        if (quitBtn) {
            quitBtn.onclick = () => {
                const prize = this.currentIndex === 0 ? "$0" : CONFIG.levels[this.currentIndex - 1];
                this.finish("WALKED AWAY", `Good decision. You secured your ${prize}.`);
            };
        }

        const closeBtn = document.getElementById('info-close');
        if (closeBtn) {
            closeBtn.onclick = () => {
                document.getElementById('info-modal')?.classList.add('hidden');
            };
        }
    },

    use5050() {
        if (this.lifelines.f50 || !this.active) return;
        this.lifelines.f50 = true;
        document.getElementById('help-5050')?.classList.add('disabled-lifeline');

        const correct = BANK[this.currentIndex].c;
        let pool = [0, 1, 2, 3].filter(i => i !== correct).sort(() => Math.random() - 0.5);
        
        pool.slice(0, 2).forEach(idx => {
            const btn = document.querySelector(`[data-choice="${idx}"]`);
            if (btn) {
                btn.style.visibility = "hidden"; // Better than opacity for making it unclickable
                btn.disabled = true;
            }
        });
    },

    useAudience() {
        if (this.lifelines.aud || !this.active) return;
        this.lifelines.aud = true;
        document.getElementById('help-audience')?.classList.add('disabled-lifeline');

        const correct = BANK[this.currentIndex].c;
        let bars = [0,0,0,0];
        let rem = 100;
        bars[correct] = Math.floor(Math.random() * 30) + 45;
        rem -= bars[correct];
        
        [0,1,2,3].filter(i => i !== correct).forEach((idx, i, arr) => {
            if (i === arr.length - 1) bars[idx] = rem;
            else {
                const val = Math.floor(Math.random() * rem);
                bars[idx] = val;
                rem -= val;
            }
        });

        const html = bars.map((v, i) => `
            <div class="mb-2 text-left">
                <div class="flex justify-between text-xs mb-1"><span>Option ${['A','B','C','D'][i]}</span><span>${v}%</span></div>
                <div class="w-full bg-slate-800 h-2 rounded"><div class="bg-blue-400 h-full rounded" style="width:${v}%"></div></div>
            </div>
        `).join('');

        this.showInfo("Audience Opinion", html);
    },

    useFriend() {
        if (this.lifelines.phn || !this.active) return;
        this.lifelines.phn = true;
        document.getElementById('help-friend')?.classList.add('disabled-lifeline');

        const correct = BANK[this.currentIndex].c;
        const labels = ["A", "B", "C", "D"];
        const pick = Math.random() > 0.2 ? labels[correct] : labels[Math.floor(Math.random()*4)];
        
        this.showInfo("Phone a Friend", `
            <p class="italic text-lg">"I'm not 100% sure, but I think the answer is <b>${pick}</b>. Good luck!"</p>
        `);
    },

    showInfo(head, body) {
        const h = document.getElementById('info-header');
        const b = document.getElementById('info-body');
        const m = document.getElementById('info-modal');
        if (h) h.textContent = head;
        if (b) b.innerHTML = body;
        if (m) m.classList.remove('hidden');
    }
};

// Use a safer loading check
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => game.init());
} else {
    game.init();
}