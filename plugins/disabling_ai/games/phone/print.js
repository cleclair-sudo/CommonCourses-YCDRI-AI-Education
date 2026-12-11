function renderPracticeInstructions(device, steps) {
    document.getElementById('printTitle').textContent = `Instructions for ${device}`;
    const list = document.getElementById('printSteps');
    list.replaceChildren();

    for (const step of steps) {
        const item = document.createElement('li');
        item.textContent = step.printText || step.say;
        if (step.printNote) {
            const note = document.createElement('span');
            note.textContent = step.printNote;
            item.appendChild(note);
        }
        list.appendChild(item);
    }

    document.getElementById('printBtn').onclick = () => window.print();
}

function preparePracticeTargets(screen, labels) {
    screen.querySelectorAll('[data-t]').forEach(target => {
        target.tabIndex = 0;
        target.setAttribute('role', 'button');
        const label = labels[target.dataset.t];
        if (label) target.setAttribute('aria-label', label);
    });
}

function activatePracticeTarget(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target.closest('[data-t]');
    if (!target) return;
    event.preventDefault();
    target.click();
}
