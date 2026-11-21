// Interactive task simulator - shows real-time resource usage
// This got pretty complicated but basically it animates resource bars while tasks run

// no plastic water bottle emoji exists (🍾 is champagne) so here's a little drawn one
const BOTTLE = `<svg class="bottle" viewBox="0 0 20 40" width="18" height="36" aria-label="water bottle">
    <rect x="7" y="1" width="6" height="4" rx="1" fill="#1e6fd9"/>
    <path d="M6 5h8v3l3 4v25a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V12l3-4z" fill="#bfe3ff" stroke="#3b8fe0" stroke-width="1.2"/>
    <rect x="3.6" y="18" width="12.8" height="8" fill="#3b8fe0" opacity="0.85"/>
    <path d="M4 28h12v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 37z" fill="#7cc4ff" opacity="0.6"/>
</svg>`;

class ResourceSimulator {
    constructor(courseData, moduleData) {
        this.course = courseData;
        this.module = moduleData;
        this.running = false;
        this.done = new Set();
        
        this.setup();
    }

    setup() {
        this.drawTasks();
        this.attachListeners();
    }

    drawTasks() {
        const container = document.getElementById('taskListContainer');
        container.innerHTML = '';

        const list = document.createElement('div');
        list.className = 'task-list';

        this.module.tasks.forEach((t) => {
            const card = document.createElement('div');
            card.className = 'task-card';
            if (this.done.has(t.id)) card.classList.add('completed');
            card.setAttribute('data-task-id', t.id);

            card.innerHTML = `
                <div class="task-icon">${t.icon}</div>
                <div class="task-info">
                    <h3>${t.name}</h3>
                    <p>${t.description}</p>
                    <span class="task-duration">⏱️ ${t.duration}s</span>
                </div>
                <div class="task-arrow">→</div>
            `;

            card.onclick = () => this.runTask(t);
            list.appendChild(card);
        });

        container.appendChild(list);
    }

    runTask(task) {
        if (this.running) return;

        this.running = true;
        this.showPanel(task);
        this.animateResources(task);
    }

    showPanel(task) {
        const panel = document.getElementById('resourcePanel');
        panel.classList.add('active');

        panel.querySelector('.resource-task-name').textContent = task.name;
        panel.querySelector('.resource-task-desc').textContent = task.description;

        // Reset the icon rows
        ['waterIcons', 'batteryIcons', 'carbonIcons'].forEach(id => document.getElementById(id).innerHTML = '');

        document.getElementById('waterValue').textContent = '0';
        document.getElementById('batteryValue').textContent = '0';
        document.getElementById('carbonValue').textContent = '0 kg';
    }

    // draw n whole icons (rounded). only adds the new ones so they pop in one at a time
    drawIcons(id, icon, amt, final) {
        const row = document.getElementById(id);
        const n = Math.round(amt);
        if (n === 0) {
            row.innerHTML = final && amt > 0 ? '<span class="less-than">less than 1</span>' : '';
            return;
        }
        if (row.querySelector('.less-than')) row.innerHTML = '';
        while (row.children.length < n) {
            const s = document.createElement('span');
            s.innerHTML = icon;
            row.appendChild(s);
        }
    }

    animateResources(task) {
        const dur = task.duration * 1000;
        const start = Date.now();
        const res = task.resources;
        const co2 = parseFloat(res.carbonFootprint) || 0;

        const animate = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / dur, 1);
            const fin = progress >= 1;

            const water = progress * res.waterBottles;
            const battery = progress * res.aaBatteries;
            const carbon = progress * co2;

            this.drawIcons('waterIcons', BOTTLE, water, fin);
            this.drawIcons('batteryIcons', '🔋', battery, fin);
            this.drawIcons('carbonIcons', '☁️', carbon, fin);

            // exact numbers next to the label
            document.getElementById('waterValue').textContent = +water.toFixed(2) + ' bottles';
            document.getElementById('batteryValue').textContent = +battery.toFixed(3) + ' AAs';
            document.getElementById('carbonValue').textContent = +carbon.toFixed(3) + ' kg';

            const statusBox = document.querySelector('.ai-processing-status');
            if (progress < 0.5) {
                statusBox.textContent = '⚙️ Processing...';
            } else if (progress < 0.9) {
                statusBox.textContent = '📊 Finalizing...';
            } else {
                statusBox.textContent = '✅ Complete!';
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.onTaskComplete(task);
            }
        };

        animate();
    }

    onTaskComplete(task) {
        this.running = false;
        this.done.add(task.id);

        const details = document.querySelector('.resource-details');
        details.innerHTML = `
            <div class="task-complete-info">
                <h3>✨ Nice one!</h3>
                <p class="feedback">${task.feedback}</p>
                
                <div class="comparison-box">
                    <strong>📊 Real comparison:</strong>
                    <div class="comparison-items">
                        <div class="comparison-item">
                            <span class="comparison-icon">🔋</span>
                            <span>${task.comparison.batteries}</span>
                        </div>
                        <div class="comparison-item">
                            <span class="comparison-icon">💧</span>
                            <span>${task.comparison.water}</span>
                        </div>
                        <div class="comparison-item">
                            <span class="comparison-icon">🌍</span>
                            <span>${task.comparison.carbon}</span>
                        </div>
                    </div>
                </div>
                
                <div class="lesson-box">
                    <strong>💡 Lesson:</strong>
                    <p>${task.lesson}</p>
                </div>
            </div>
        `;

        this.drawTasks();

        setTimeout(() => {
            if (this.done.size === this.module.tasks.length) {
                this.allDone();
            } else {
                this.reset();
            }
        }, 2000);
    }

    reset() {
        setTimeout(() => {
            document.getElementById('resourcePanel').classList.remove('active');
        }, 2500);
    }

    allDone() {
        const modal = document.getElementById('moduleCompleteModal');
        const summary = modal.querySelector('.complete-summary');
        
        summary.innerHTML = `
            <h2>🎉 All done!</h2>
            <p>${this.module.summary}</p>
            <div class="stats-grid">
                <div class="stat-box">
                    <span class="stat-label">Tasks Done</span>
                    <span class="stat-value">${this.done.size}/${this.module.tasks.length}</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Total CO₂</span>
                    <span class="stat-value">${this.calcCarbon()} kg</span>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    calcCarbon() {
        let total = 0;
        this.done.forEach(taskId => {
            const t = this.module.tasks.find(x => x.id === taskId);
            // carbonFootprint is a string like '0.08 kg CO2e'
            if (t) total += parseFloat(t.resources.carbonFootprint) || 0;
        });
        return total.toFixed(2);
    }

    attachListeners() {
        // Event listeners handled inline - kept it simple
    }
}
