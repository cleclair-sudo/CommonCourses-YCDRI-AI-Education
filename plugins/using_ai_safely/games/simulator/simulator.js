const TASKS = [
    {
        id: 'task_1', name: 'Email a client about a meeting', other: 'Write it yourself',
        prompt: 'Draft a short email to a client to schedule a meeting.',
        reply: 'Example draft: Hi, are you available to meet next week? Let me know what works for you. Thanks!'
    },
    {
        id: 'task_2', name: 'Make a flyer for a company event', other: 'Make it yourself',
        prompt: 'Create a flyer image for our company event.',
        reply: 'In a real tool, a flyer image might appear here. This practice activity does not generate images.'
    },
    {
        id: 'task_3', name: 'Look up a meeting term', other: 'Look it up yourself',
        prompt: 'What does "agenda" mean in a meeting?',
        reply: 'Example answer: An agenda is a list of topics to discuss during a meeting.'
    },
    {
        id: 'task_4', name: 'Explain workplace phishing risks', other: 'Use other sources',
        prompt: 'Explain phishing risks to coworkers and suggest ways to spot suspicious emails.',
        reply: 'Example answer: Phishing emails try to trick people into sharing information or opening harmful links. Check the sender, be wary of urgent requests and verify unusual requests another way.'
    },
    {
        id: 'task_5', name: 'Transcribe a 10-minute meeting recording', other: 'Transcribe it yourself',
        prompt: 'Transcribe this meeting recording.',
        reply: 'Example transcript: "We will follow up with the client next week." No recording was uploaded or transcribed here.'
    },
    {
        id: 'task_6', name: 'Translate a work document', other: 'Use another option',
        prompt: 'Translate this work document into Spanish.',
        reply: 'Example translation: "Good morning" becomes "Buenos días." No document was uploaded here.'
    }
];

class ResourceSimulator {
    constructor(module) {
        this.tasks = TASKS.map(item => {
            const task = module.tasks.find(entry => entry.id === item.id);
            if (!task) throw new Error(`Missing simulator task: ${item.id}`);
            return { ...task, ...item };
        });
        this.chat = document.getElementById('chat');
        this.list = document.getElementById('taskList');
        this.restartButton = document.getElementById('restart');
        this.restartButton.addEventListener('click', () => this.reset());
        this.reset();
    }

    reset() {
        this.done = new Map();
        this.running = false;
        this.totals = { water: 0, energy: 0, carbon: 0 };
        this.chat.innerHTML = '';
        this.addMessage('Your boss has given you a list of tasks. Choose whether to use AI or handle each one another way.');
        document.getElementById('finish').hidden = true;
        document.getElementById('resourceStatus').textContent = 'No AI tasks yet.';
        this.showTotals(this.totals);
        this.drawTasks();
    }

    drawTasks() {
        this.list.innerHTML = '';
        this.tasks.forEach(task => {
            const choice = this.done.get(task.id);
            const card = document.createElement('div');
            card.className = 'task-card';
            const heading = document.createElement('div');
            heading.className = 'task-name';
            heading.textContent = `${task.icon} ${task.name}`;
            card.appendChild(heading);

            if (choice) {
                const result = document.createElement('p');
                result.className = 'task-result';
                result.textContent = choice === 'ai' ? 'Chose AI' : 'Chose another way';
                card.appendChild(result);
            } else {
                const actions = document.createElement('div');
                actions.className = 'task-actions';
                actions.appendChild(this.makeButton('Use AI', task, 'ai'));
                actions.appendChild(this.makeButton(task.other, task, 'other'));
                card.appendChild(actions);
            }
            this.list.appendChild(card);
        });
        document.getElementById('taskProgress').textContent = `${this.done.size} of ${this.tasks.length} done`;
    }

    makeButton(label, task, choice) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = choice === 'ai' ? 'choice-button primary' : 'choice-button';
        button.textContent = label;
        button.setAttribute('aria-label', `${label}: ${task.name}`);
        button.disabled = this.running;
        button.addEventListener('click', event => this.choose(task, choice, event.detail === 0));
        return button;
    }

    choose(task, choice, keyboard) {
        if (this.running || this.done.has(task.id)) return;
        this.done.set(task.id, choice);

        if (choice === 'other') {
            this.addMessage(`${task.name}: ${task.other}.`, 'user');
            this.addMessage('No AI usage added for this choice.');
            this.drawTasks();
            this.checkFinished();
            if (keyboard) this.focusNext();
            return;
        }

        this.running = true;
        this.drawTasks();
        this.addMessage(task.prompt, 'user');
        this.addMessage('Working on it in the simulation...');
        document.getElementById('resourceStatus').textContent = `Adding ${task.name.toLowerCase()} to the counter...`;
        this.animateTask(task, keyboard);
    }

    animateTask(task, keyboard) {
        const start = performance.now();
        const before = { ...this.totals };
        const added = {
            water: task.resources.waterBottles,
            energy: task.resources.aaBatteries,
            carbon: parseFloat(task.resources.carbonFootprint)
        };
        const animate = now => {
            const progress = Math.min((now - start) / 1200, 1);
            this.showTotals({
                water: before.water + added.water * progress,
                energy: before.energy + added.energy * progress,
                carbon: before.carbon + added.carbon * progress
            });
            if (progress < 1) {
                requestAnimationFrame(animate);
                return;
            }
            this.totals = {
                water: before.water + added.water,
                energy: before.energy + added.energy,
                carbon: before.carbon + added.carbon
            };
            this.running = false;
            this.addMessage(task.reply);
            document.getElementById('resourceStatus').textContent = `Added ${task.name.toLowerCase()}.`;
            this.drawTasks();
            this.checkFinished();
            if (keyboard) this.focusNext();
        };
        requestAnimationFrame(animate);
    }

    focusNext() {
        const next = this.list.querySelector('button') || this.restartButton;
        next.focus();
    }

    showTotals(totals) {
        document.getElementById('waterValue').textContent = `${+totals.water.toFixed(2)} bottles`;
        document.getElementById('batteryValue').textContent = `${+totals.energy.toFixed(3)} AA batteries`;
        document.getElementById('carbonValue').textContent = `${+totals.carbon.toFixed(3)} kg CO₂e`;
    }

    addMessage(text, sender = 'assistant') {
        const message = document.createElement('div');
        message.className = `chat-message ${sender}-message`;
        message.textContent = text;
        this.chat.appendChild(message);
        this.chat.scrollTop = this.chat.scrollHeight;
    }

    checkFinished() {
        if (this.done.size !== this.tasks.length) return;
        const aiCount = [...this.done.values()].filter(choice => choice === 'ai').length;
        const text = `You chose AI for ${aiCount} of ${this.tasks.length} tasks. Try different choices to see how the counter changes.`;
        this.addMessage(text);
        document.getElementById('finishText').textContent = text;
        document.getElementById('finish').hidden = false;
    }
}
