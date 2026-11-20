// Interactive task simulator - shows real-time resource usage
// This got pretty complicated but basically it animates resource bars while tasks run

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

        // Reset all meters
        document.getElementById('waterMeter').style.width = '0%';
        document.getElementById('batteryMeter').style.width = '0%';
        document.getElementById('carbonMeter').style.width = '0%';

        document.getElementById('waterValue').textContent = '0 bottles';
        document.getElementById('batteryValue').textContent = '0 AAs';
        document.getElementById('carbonValue').textContent = '0';
    }

    animateResources(task) {
        const dur = task.duration * 1000;
        const start = Date.now();
        const res = task.resources;

        const animate = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / dur, 1);

            const water = (progress * res.waterBottles).toFixed(1);
            const battery = (progress * res.aaBatteries).toFixed(2);

            const maxWater = 13;
            const maxBattery = 1.8;

            const waterPct = Math.round((water / maxWater) * 100);
            const batteryPct = Math.round((battery / maxBattery) * 100);
            const carbonPct = Math.round(progress * 100);

            document.getElementById('waterMeter').style.width = waterPct + '%';
            document.getElementById('batteryMeter').style.width = batteryPct + '%';
            document.getElementById('carbonMeter').style.width = carbonPct + '%';

            document.getElementById('waterValue').textContent = water + ' 🍾';
            document.getElementById('batteryValue').textContent = battery + ' 🔋';
            document.getElementById('carbonValue').textContent = res.carbonFootprint;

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
                            <span class="comparison-icon">⚡</span>
                            <span>${task.comparison.electricity}</span>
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
                    <span class="stat-value">${this.calcCarbon()}g</span>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    calcCarbon() {
        let total = 0;
        this.done.forEach(taskId => {
            const t = this.module.tasks.find(x => x.id === taskId);
            if (t) total += t.carbonFootprint;
        });
        return total.toFixed(1);
    }

    attachListeners() {
        // Event listeners handled inline - kept it simple
    }
}
