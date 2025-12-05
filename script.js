/**
 * Stopwatch Application
 * Features: Start, Pause, Reset, Lap Times
 */

class Stopwatch {
    constructor() {
        // State
        this.isRunning = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.laps = [];

        // DOM Elements
        this.display = document.getElementById('display');
        this.displayMs = document.getElementById('displayMs');
        this.startBtn = document.getElementById('startBtn');
        this.startIcon = document.getElementById('startIcon');
        this.startText = document.getElementById('startText');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.lapsList = document.getElementById('lapsList');
        this.lapCount = document.getElementById('lapCount');
        this.progressCircle = document.getElementById('progressCircle');
        this.timeRing = document.querySelector('.time-ring');

        // Progress ring setup
        this.circumference = 2 * Math.PI * 90; // radius = 90
        if (this.progressCircle) {
            this.progressCircle.style.strokeDasharray = this.circumference;
            this.progressCircle.style.strokeDashoffset = this.circumference;
        }

        // Add SVG gradient definition
        this.addSvgGradient();

        // Bind events
        this.bindEvents();
    }

    addSvgGradient() {
        const svg = document.querySelector('.progress-ring');
        if (!svg) return;

        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#6366f1"/>
                <stop offset="50%" style="stop-color:#8b5cf6"/>
                <stop offset="100%" style="stop-color:#22d3ee"/>
            </linearGradient>
        `;
        svg.insertBefore(defs, svg.firstChild);
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.toggleTimer();
            } else if (e.code === 'KeyR') {
                this.reset();
            } else if (e.code === 'KeyL' && this.isRunning) {
                this.recordLap();
            }
        });
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        this.isRunning = true;
        this.startTime = Date.now() - this.elapsedTime;

        // Update UI
        this.startBtn.classList.add('running');
        this.startIcon.textContent = '⏸';
        this.startText.textContent = 'Pause';
        this.resetBtn.disabled = false;
        this.lapBtn.disabled = false;
        this.timeRing.classList.add('running');

        // Start interval
        this.timerInterval = setInterval(() => this.update(), 10);
    }

    pause() {
        this.isRunning = false;
        clearInterval(this.timerInterval);

        // Update UI
        this.startBtn.classList.remove('running');
        this.startIcon.textContent = '▶';
        this.startText.textContent = 'Resume';
        this.timeRing.classList.remove('running');
    }

    reset() {
        // Stop timer
        this.isRunning = false;
        clearInterval(this.timerInterval);

        // Reset state
        this.elapsedTime = 0;
        this.laps = [];

        // Update UI
        this.display.textContent = '00:00:00';
        this.displayMs.textContent = '.000';
        this.startBtn.classList.remove('running');
        this.startIcon.textContent = '▶';
        this.startText.textContent = 'Start';
        this.resetBtn.disabled = true;
        this.lapBtn.disabled = true;
        this.timeRing.classList.remove('running');

        // Reset progress ring
        if (this.progressCircle) {
            this.progressCircle.style.strokeDashoffset = this.circumference;
        }

        // Reset laps list
        this.lapsList.innerHTML = `
            <li class="lap-placeholder">
                <span class="placeholder-icon">⏱</span>
                <span>Press "Lap" to record times</span>
            </li>
        `;
        this.lapCount.textContent = '0 laps';
    }

    update() {
        this.elapsedTime = Date.now() - this.startTime;
        this.updateDisplay();
        this.updateProgressRing();
    }

    updateDisplay() {
        const time = this.formatTime(this.elapsedTime);
        this.display.textContent = time.main;
        this.displayMs.textContent = time.ms;
    }

    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = ms % 1000;

        const pad = (num, size = 2) => String(num).padStart(size, '0');

        return {
            main: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
            ms: `.${pad(milliseconds, 3)}`,
            full: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`
        };
    }

    updateProgressRing() {
        if (!this.progressCircle) return;

        // Complete one circle every 60 seconds
        const seconds = (this.elapsedTime / 1000) % 60;
        const progress = seconds / 60;
        const offset = this.circumference - (progress * this.circumference);
        this.progressCircle.style.strokeDashoffset = offset;
    }

    recordLap() {
        if (!this.isRunning) return;

        const lapTime = this.elapsedTime;
        const previousLapTime = this.laps.length > 0 ? this.laps[this.laps.length - 1].total : 0;
        const lapDuration = lapTime - previousLapTime;

        this.laps.push({
            number: this.laps.length + 1,
            total: lapTime,
            duration: lapDuration
        });

        this.updateLapsDisplay();
    }

    updateLapsDisplay() {
        // Find fastest and slowest laps
        const durations = this.laps.map(lap => lap.duration);
        const fastest = Math.min(...durations);
        const slowest = Math.max(...durations);

        // Build laps HTML (reversed to show newest first)
        const lapsHtml = [...this.laps].reverse().map(lap => {
            let diffClass = '';
            if (this.laps.length > 1) {
                if (lap.duration === fastest) diffClass = 'fastest';
                else if (lap.duration === slowest) diffClass = 'slowest';
            }

            return `
                <li class="lap-item">
                    <div class="lap-number">
                        <span class="lap-badge">${lap.number}</span>
                        <span class="lap-label">Lap ${lap.number}</span>
                    </div>
                    <div class="lap-times">
                        <div class="lap-time">${this.formatTime(lap.duration).full}</div>
                        <div class="lap-diff ${diffClass}">
                            ${diffClass === 'fastest' ? '🏆 Fastest' : diffClass === 'slowest' ? '🐢 Slowest' : ''}
                        </div>
                    </div>
                </li>
            `;
        }).join('');

        this.lapsList.innerHTML = lapsHtml;
        this.lapCount.textContent = `${this.laps.length} lap${this.laps.length !== 1 ? 's' : ''}`;
    }
}

// Initialize stopwatch when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const stopwatch = new Stopwatch();

    // Console welcome message
    console.log('%c⏱ Stopwatch Ready!', 'font-size: 16px; font-weight: bold; color: #6366f1;');
    console.log('%cKeyboard Shortcuts:', 'font-size: 12px; color: #a1a1aa;');
    console.log('%c  Space - Start/Pause', 'font-size: 12px; color: #22d3ee;');
    console.log('%c  R - Reset', 'font-size: 12px; color: #22d3ee;');
    console.log('%c  L - Lap (while running)', 'font-size: 12px; color: #22d3ee;');
});
