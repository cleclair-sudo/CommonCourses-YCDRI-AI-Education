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
