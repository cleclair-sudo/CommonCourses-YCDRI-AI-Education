const WATER_PER_WH = 1.15;
const IMAGE_ENERGY = 2.907;
const TRANSCRIPTION_ENERGY = 3.8;
const VIDEO_ENERGY = 25;
const BOTTLE_ML = 500;
const AA_BATTERY_WH = 3.75;
const CARBON_PER_MILE = 400;

const BENCHMARKS = {
    text: {
        water: 0.26, energy: 0.24, carbon: 0.03
    },
    image: {
        water: IMAGE_ENERGY * WATER_PER_WH, energy: IMAGE_ENERGY, carbon: null
    },
    transcription: {
        water: TRANSCRIPTION_ENERGY * WATER_PER_WH, energy: TRANSCRIPTION_ENERGY, carbon: 1.7
    },
    video: {
        water: VIDEO_ENERGY * WATER_PER_WH, energy: VIDEO_ENERGY, carbon: 12
    }
};

const TASKS = [
    {
        id: 'task_1', benchmark: 'text', name: 'Email a client about a meeting', other: 'Write it yourself',
        prompt: 'Draft a short email to a client to schedule a meeting.',
        reply: 'Example draft: Hi, are you available to meet next week? Let me know what works for you. Thanks!'
    },
    {
        id: 'task_2', benchmark: 'image', name: 'Make a flyer for a company event', other: 'Make it yourself',
        prompt: 'Create a flyer for our company community garden event.',
        reply: 'Here is a sample flyer made ahead of time for this activity. No image was generated during your turn.',
        example: 'flyerExample'
    },
    {
        id: 'task_3', benchmark: 'text', name: 'Look up a meeting term', other: 'Look it up yourself',
        prompt: 'What does "agenda" mean in a meeting?',
        reply: 'Example answer: An agenda is a list of topics to discuss during a meeting.'
    },
    {
        id: 'task_4', benchmark: 'text', name: 'Explain workplace phishing risks', other: 'Use other sources',
        prompt: 'Explain phishing risks to coworkers and suggest ways to spot suspicious emails.',
        reply: 'Example answer: Phishing emails try to trick people into sharing information or opening harmful links. Check the sender, be wary of urgent requests and verify unusual requests another way.'
    },
    {
        id: 'task_5', benchmark: 'transcription', name: 'Transcribe a 10-minute meeting recording', other: 'Transcribe it yourself',
        prompt: 'Transcribe this meeting recording.',
        reply: 'Example transcript: "We will follow up with the client next week." No recording was uploaded or transcribed here.'
    },
    {
        id: 'task_6', benchmark: 'text', name: 'Translate a work document', other: 'Use another option',
        prompt: 'Translate this work document into Spanish.',
        reply: 'Example translation: "Good morning" becomes "Buenos días." No document was uploaded here.'
    },
    {
        id: 'task_7', benchmark: 'video', name: 'Create a video ad for Facebook', other: 'Make it yourself',
        prompt: 'Create a 6-second video ad for our company community garden event to post on Facebook.',
        reply: 'Here is a sample using stock footage. No video was generated in this activity.',
        example: 'videoExample'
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
        this.addMessage('Your boss has given you a list of tasks. Choose whether to use AI or handle each one another way.');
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
            this.addMessage('No AI usage added for this choice.');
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
                    { text: 'Simulated resources used:', bold: true },
                    { text: `\n${this.formatResources(added)}\n\n` },
                    { text: 'Sum of examples so far:', bold: true },
                    { text: `\n${this.formatTotals()}` }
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
        const water = resources.water === null ? 'not available' : this.formatWater(resources.water);
        const carbon = resources.carbon === null ? 'not available' : this.formatCarbon(resources.carbon);
        return `Water: ${water}\nEnergy: ${this.formatEnergy(resources.energy)}\nCarbon: ${carbon}`;
    }

    formatTotals() {
        const totals = this.totals;
        const water = totals.waterKnown
            ? this.formatWater(totals.water) + (totals.waterMissing ? ' (partial)' : '')
            : 'not available';
        const carbon = totals.carbonKnown
            ? this.formatCarbon(totals.carbon) + (totals.carbonMissing ? ' (partial)' : '')
            : 'not available';
        return `Water: ${water}\nEnergy: ${this.formatEnergy(totals.energy)}\nCarbon: ${carbon}`;
    }

    formatWater(water) {
        const percent = this.formatPercent(water / BOTTLE_ML);
        return `~${+water.toFixed(2)} mL (~${percent}% of a standard water bottle)`;
    }

    formatEnergy(energy) {
        const percent = this.formatPercent(energy / AA_BATTERY_WH);
        return `~${+energy.toFixed(2)} Wh (~${percent}% of an AA battery's energy)`;
    }

    formatCarbon(carbon) {
        const inches = carbon / CARBON_PER_MILE * 63360;
        const distance = inches < 12
            ? `${+inches.toFixed(1)} inches`
            : `${+(inches / 12).toFixed(1)} feet`;
        return `~${+carbon.toFixed(2)} g CO₂e (similar to tailpipe CO₂ from driving ~${distance})`;
    }

    formatPercent(fraction) {
        const percent = fraction * 100;
        return percent < 1 ? +percent.toFixed(2) : +percent.toFixed(1);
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
            choice.textContent = usedAI ? 'Used AI' : `${task.other} (no AI usage added)`;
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
            : 'Water: 0 mL\nEnergy: 0 Wh\nCarbon: 0 g CO₂e';
        this.messageStatus.textContent = 'All tasks are done.';
        this.viewSummaryButton.hidden = false;
        this.summary.showModal();
    }
}
