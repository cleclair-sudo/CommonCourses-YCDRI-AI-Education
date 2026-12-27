const BENCHMARKS = {
    text: {
        water: 0.26, energy: 0.24, carbon: 0.03
    }
};

const TASKS = [
    {
        id: 'task_1', benchmark: 'text', name: 'Write a friendly invitation', other: 'Write it yourself',
        prompt: 'Draft a short, friendly note inviting a neighbor to have tea.',
        reply: 'Example draft: Would you like to come over for tea sometime this week? Let me know what day works for you!'
    },
    {
        id: 'task_2', benchmark: 'text', name: 'Explain a word', other: 'Look it up or ask someone',
        prompt: 'Explain the word "reservation" in simple language.',
        reply: 'Example answer: A reservation is an arrangement to save a place or time for you, such as a table at a restaurant.'
    },
    {
        id: 'task_3', benchmark: 'text', name: 'Plan a rainy-day activity', other: 'Use your own ideas',
        prompt: 'Suggest three low-cost indoor activities for a rainy afternoon.',
        reply: 'Example answer: Try a puzzle, listen to a favorite album, or call a friend. Choose what sounds enjoyable to you.'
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
        this.summary = document.getElementById('summary');
        this.summaryTasks = document.getElementById('summaryTasks');
        this.summaryTotals = document.getElementById('summaryTotals');
        this.viewSummaryButton = document.getElementById('viewSummary');
        this.viewSummaryButton.addEventListener('click', () => this.summary.showModal());
        document.getElementById('closeSummary').addEventListener('click', () => this.summary.close());
        this.summary.addEventListener('close', () => {
            if (this.done.size === this.tasks.length) this.viewSummaryButton.focus();
        });
        this.messageInput = document.getElementById('messageInput');
        this.messageStatus = document.getElementById('messageStatus');
        this.sendButton = document.getElementById('sendMessage');
        this.cancelButton = document.getElementById('cancelMessage');
        document.getElementById('messageForm').addEventListener('submit', event => {
            event.preventDefault();
            this.sendMessage();
        });
        this.cancelButton.addEventListener('click', () => this.cancelMessage());
        this.restartButton.addEventListener('click', () => {
            this.reset();
            this.focusNext();
        });
        this.reset();
    }

    reset() {
        clearTimeout(this.draftTimer);
        if (this.summary.open) this.summary.close();
        this.pendingTask = null;
        this.messageInput.value = '';
        this.messageStatus.textContent = 'Choose a task to prepare a message.';
        this.sendButton.disabled = true;
        this.cancelButton.hidden = true;
        this.viewSummaryButton.hidden = true;
        this.done = new Map();
        this.running = false;
        this.totals = {
            water: 0, energy: 0, carbon: 0,
            waterKnown: 0, carbonKnown: 0, waterMissing: 0, carbonMissing: 0
        };
        this.chat.innerHTML = '';
        this.addMessage('Choose whether an AI helper or another method would suit each task.');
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

        if (choice === 'other') {
            this.done.set(task.id, choice);
            this.addMessage(`${task.name}: ${task.other}.`, 'user');
            this.addMessage('No AI estimate is calculated for this choice. Other methods still use resources.');
            this.drawTasks();
            this.checkFinished();
            if (keyboard) this.focusNext();
            return;
        }

        this.running = true;
        this.drawTasks();
        this.prepareMessage(task, keyboard);
    }

    prepareMessage(task, keyboard) {
        this.pendingTask = task;
        this.pendingKeyboard = keyboard;
        this.messageInput.value = '';
        this.messageStatus.textContent = 'Preparing your message...';
        this.sendButton.disabled = true;
        this.cancelButton.hidden = false;
        if (keyboard) this.messageInput.focus();

        const chars = Array.from(task.prompt);
        let count = 0;
        const finish = () => {
            this.messageInput.value = task.prompt;
            this.messageStatus.textContent = "This prepared message can't be edited. Press Send to continue.";
            this.sendButton.disabled = false;
            if (keyboard && document.activeElement === this.messageInput) this.sendButton.focus();
        };

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            return;
        }

        const type = () => {
            count = Math.min(count + 3, chars.length);
            this.messageInput.value = chars.slice(0, count).join('');
            this.messageInput.scrollTop = this.messageInput.scrollHeight;
            if (count === chars.length) {
                finish();
                return;
            }
            this.draftTimer = setTimeout(type, 50);
        };
        type();
    }

    cancelMessage() {
        clearTimeout(this.draftTimer);
        this.pendingTask = null;
        this.messageInput.value = '';
        this.messageStatus.textContent = 'Choose a task to prepare a message.';
        this.sendButton.disabled = true;
        this.cancelButton.hidden = true;
        this.running = false;
        this.drawTasks();
        this.focusNext();
    }

    sendMessage() {
        if (!this.pendingTask || this.sendButton.disabled) return;
        const task = this.pendingTask;
        const keyboard = this.pendingKeyboard || document.activeElement === this.sendButton;
        this.pendingTask = null;
        this.messageInput.value = '';
        this.messageStatus.textContent = 'Waiting for the example response.';
        this.sendButton.disabled = true;
        this.cancelButton.hidden = true;
        this.done.set(task.id, 'ai');
        this.drawTasks();
        this.addMessage(task.prompt, 'user');
        const pending = this.addMessage('Thinking...');
        this.runTask(task, keyboard, pending);
    }

    runTask(task, keyboard, pending) {
        const added = BENCHMARKS[task.benchmark];
        setTimeout(() => {
            pending.remove();
            this.typeMessage([{ text: task.reply }], 'assistant', () => {
                this.addToTotals(added);
                const parts = [
                    { text: 'Estimated AI resources for this example:', bold: true },
                    { text: `\n${this.formatResources(added)}\n\n` },
                    { text: 'Total for selected AI examples:', bold: true },
                    { text: `\n${this.formatTotals()}\n\nOther methods also use resources.` }
                ];
                this.typeMessage(parts, 'resource', () => {
                    this.running = false;
                    this.messageStatus.textContent = 'Choose a task to prepare a message.';
                    this.drawTasks();
                    this.checkFinished();
                    if (keyboard) this.focusNext();
                });
            }, task.example);
        }, 1200);
    }

    typeMessage(parts, sender, onComplete, exampleId = null) {
        const message = this.addMessage('', sender, true);
        const chunks = parts.map(part => {
            const element = document.createElement(part.bold ? 'strong' : 'span');
            message.appendChild(element);
            return { element, chars: Array.from(part.text) };
        });
        let current = 0;
        let count = 0;

        const finish = () => {
            const complete = message.cloneNode(true);
            complete.removeAttribute('aria-hidden');
            if (exampleId) {
                const example = document.getElementById(exampleId);
                complete.appendChild(example.content.cloneNode(true));
            }
            message.replaceWith(complete);
            this.chat.scrollTop = this.chat.scrollHeight;
            onComplete();
        };

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            chunks.forEach(chunk => {
                chunk.element.textContent = chunk.chars.join('');
            });
            finish();
            return;
        }

        const type = () => {
            const chunk = chunks[current];
            count = Math.min(count + 3, chunk.chars.length);
            chunk.element.textContent = chunk.chars.slice(0, count).join('');
            this.chat.scrollTop = this.chat.scrollHeight;
            if (count === chunk.chars.length) {
                current++;
                count = 0;
            }
            if (current < chunks.length) {
                setTimeout(type, 50);
            } else {
                finish();
            }
        };
        type();
    }

    focusNext() {
        if (this.summary.open) return;
        const next = this.list.querySelector('button') || this.restartButton;
        next.focus();
    }

    addToTotals(resources) {
        this.totals.energy += resources.energy;
        for (const key of ['water', 'carbon']) {
            if (resources[key] === null) {
                this.totals[`${key}Missing`]++;
            } else {
                this.totals[key] += resources[key];
                this.totals[`${key}Known`]++;
            }
        }
    }

    formatResources(resources) {
        const water = resources.water === null ? 'not available' : `~${resources.water.toFixed(2)} mL`;
        const carbon = resources.carbon === null ? 'not available' : `~${resources.carbon.toFixed(2)} g CO₂e`;
        return `Energy: ~${resources.energy.toFixed(2)} Wh\nWater: ${water}\nCarbon: ${carbon}`;
    }

    formatTotals() {
        const totals = this.totals;
        const water = totals.waterKnown
            ? `~${totals.water.toFixed(2)} mL` + (totals.waterMissing ? ' (partial)' : '')
            : 'not available';
        const carbon = totals.carbonKnown
            ? `~${totals.carbon.toFixed(2)} g CO₂e` + (totals.carbonMissing ? ' (partial)' : '')
            : 'not available';
        return `Energy: ~${totals.energy.toFixed(2)} Wh\nWater: ${water}\nCarbon: ${carbon}`;
    }

    addMessage(text, sender = 'assistant', typing = false) {
        const message = document.createElement('div');
        message.className = `chat-message ${sender}-message`;
        if (typing) message.setAttribute('aria-hidden', 'true');
        message.textContent = text;
        this.chat.appendChild(message);
        this.chat.scrollTop = this.chat.scrollHeight;
        return message;
    }

    checkFinished() {
        if (this.done.size !== this.tasks.length) return;
        const aiCount = [...this.done.values()].filter(choice => choice === 'ai').length;
        const text = `You chose AI for ${aiCount} of ${this.tasks.length} tasks.`;
        this.addMessage(text);
        document.getElementById('summaryText').textContent = text;
        this.summaryTasks.replaceChildren();
        this.tasks.forEach(task => {
            const usedAI = this.done.get(task.id) === 'ai';
            const item = document.createElement('li');
            const name = document.createElement('strong');
            const choice = document.createElement('p');
            name.textContent = task.name;
            choice.textContent = usedAI
                ? 'Used AI'
                : `${task.other}. AI estimates not calculated; other methods still use resources.`;
            item.append(name, choice);
            if (usedAI) {
                const resources = document.createElement('p');
                resources.className = 'summary-resources';
                resources.textContent = this.formatResources(BENCHMARKS[task.benchmark]);
                item.appendChild(resources);
            }
            this.summaryTasks.appendChild(item);
        });
        this.summaryTotals.textContent = aiCount
            ? this.formatTotals()
            : 'No AI estimates to show. The other methods still use resources.';
        this.messageStatus.textContent = 'All tasks are done.';
        this.viewSummaryButton.hidden = false;
        this.summary.showModal();
    }
}
