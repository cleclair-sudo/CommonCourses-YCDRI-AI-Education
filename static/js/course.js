// Course page - Interactive learning experience

class CourseExperience {
    constructor(courseData) {
        this.course = courseData;
        this.currentModuleIndex = -1; // Start with module selection view
        this.currentModule = null;
        this.completedModules = new Set();
        this.selectedAnswer = null;
        this.answered = false;
        this.showingModuleSelection = true;

        this.init();
    }

    async init() {
        await this.loadProgress();
        this.showModuleSelection();
    }

    async loadProgress() {
        try {
            const progress = await getProgress(this.course.id);
            if (progress && progress.completed_modules) {
                this.completedModules = new Set(progress.completed_modules);
            }
        } catch (error) {
            console.error('Failed to load progress:', error);
        }
    }

    showModuleSelection() {
        this.showingModuleSelection = true;
        const container = document.getElementById('modulesContainer');
        container.innerHTML = '';
        
        // Create module selection grid
        const selectionGrid = document.createElement('div');
        selectionGrid.className = 'module-selection-grid';

        this.course.modules.forEach((module, index) => {
            const card = document.createElement('div');
            card.className = 'module-card';
            if (this.completedModules.has(module.id)) card.classList.add('completed');
            
            const icon = module.icon || '📚';
            const completedBadge = this.completedModules.has(module.id) 
                ? '<div class="completed-badge">✓</div>' 
                : '';
            
            card.innerHTML = `
                <div class="module-card-header">
                    <div class="module-card-icon">${icon}</div>
                    ${completedBadge}
                </div>
                <h3 class="module-card-title">${module.title}</h3>
                <p class="module-card-description">${module.content || module.description || 'Click to begin'}</p>
                <div class="module-card-footer">
                    <span class="module-number">Module ${index + 1}</span>
                </div>
            `;

            card.addEventListener('click', () => {
                this.loadModule(index);
            });
            
            selectionGrid.appendChild(card);
        });

        const activityPanel = document.getElementById('activityPanel');
        activityPanel.style.display = 'none';
        container.appendChild(selectionGrid);
        
        this.updateProgress();
    }

    renderModules() {
        const container = document.getElementById('modulesContainer');
        const existing = container.parentElement.querySelector('.module-selection-grid');
        if (existing) existing.remove();
        
        container.innerHTML = '';

        this.course.modules.forEach((module, index) => {
            const item = document.createElement('div');
            item.className = 'module-item';
            if (index === this.currentModuleIndex) item.classList.add('active');
            if (this.completedModules.has(module.id)) item.classList.add('completed');

            item.innerHTML = `
                <span class="module-number">${index + 1}</span>
                <span class="module-name">${module.title}</span>
                <span class="module-selector" title="Back to module list">≡</span>
            `;

            const selector = item.querySelector('.module-selector');
            selector.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showModuleSelection();
            });

            item.addEventListener('click', () => this.loadModule(index));
            container.appendChild(item);
        });

        this.updateProgress();
    }

    updateProgress() {
        const total = this.course.modules.length;
        const completed = this.completedModules.size;
        const percentage = (completed / total) * 100;

        const progressBar = document.getElementById('progressBar');
        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }
    }

    loadModule(index) {
        this.showingModuleSelection = false;
        this.currentModuleIndex = index;
        this.currentModule = this.course.modules[index];
        this.selectedAnswer = null;
        this.answered = false;

        this.renderModules();
        
        const activityPanel = document.getElementById('activityPanel');
        activityPanel.style.display = 'block';
        
        this.displayActivity();
    }

    displayActivity() {
        const module = this.currentModule;
        
        // Handle game activity type
        if (module.activity_type === 'game') {
            const container = document.getElementById('questionTitle');
            const optionsContainer = document.getElementById('optionsContainer');
            
            container.textContent = module.title;
            optionsContainer.innerHTML = '';
            
            const gameLink = document.createElement('div');
            gameLink.style.cssText = 'text-align: center; padding: 2rem;';
            gameLink.innerHTML = `
                <p>${module.description}</p>
                <a href="${module.game_url}" class="btn btn-primary" style="margin-top: 1rem; display: inline-block;">Start Game</a>
            `;
            optionsContainer.appendChild(gameLink);
            return;
        }
        
        const container = document.getElementById('questionTitle');
        const optionsContainer = document.getElementById('optionsContainer');

        container.textContent = module.question;
        optionsContainer.innerHTML = '';

        module.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'option';
            btn.textContent = option.text;
            btn.setAttribute('data-index', index);
            btn.disabled = this.answered;

            btn.addEventListener('click', () => this.selectAnswer(index, option));
            optionsContainer.appendChild(btn);
        });
    }

    selectAnswer(index, option) {
        if (this.answered) return;

        this.answered = true;
        this.selectedAnswer = option;

        // Mark selected option
        const options = document.querySelectorAll('.option');
        options.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === index) {
                btn.classList.add('selected');
                if (option.correct) {
                    btn.classList.add('correct');
                } else {
                    btn.classList.add('incorrect');
                }
            }
        });

        // Show result after a brief delay
        setTimeout(() => this.showResult(option), 600);
    }

    showResult(option) {
        const modal = document.getElementById('resultModal');
        const icon = document.getElementById('resultIcon');
        const title = document.getElementById('resultTitle');
        const message = document.getElementById('resultMessage');
        const explanation = document.getElementById('resultExplanation');
        const nextButton = document.getElementById('nextButton');

        if (option.correct) {
            icon.textContent = '✨';
            title.textContent = 'Excellent!';
            message.textContent = 'You got it right!';
        } else {
            icon.textContent = '💡';
            title.textContent = 'Not quite!';
            message.textContent = 'That\'s not the right answer, but you learned something!';
        }

        explanation.textContent = option.explanation;
        modal.classList.add('active');

        nextButton.onclick = () => this.handleNext(option.correct);
    }

    async handleNext(wasCorrect) {
        const modal = document.getElementById('resultModal');
        modal.classList.remove('active');

        if (wasCorrect) {
            // Mark module as completed
            if (!this.completedModules.has(this.currentModule.id)) {
                this.completedModules.add(this.currentModule.id);
                try {
                    await saveProgress(this.course.id, this.currentModule.id);
                } catch (error) {
                    console.error('Failed to save progress:', error);
                }
            }
        }

        // Check if this is the last module
        if (this.currentModuleIndex === this.course.modules.length - 1) {
            // Show completion modal
            if (wasCorrect) {
                this.showCourseComplete();
            } else {
                // Allow retry
                this.loadModule(this.currentModuleIndex);
            }
        } else {
            // Move to next module
            if (wasCorrect) {
                this.loadModule(this.currentModuleIndex + 1);
            } else {
                // Retry current
                this.loadModule(this.currentModuleIndex);
            }
        }
    }

    showCourseComplete() {
        const modal = document.getElementById('completeModal');
        const count = document.getElementById('completedCount');
        count.textContent = this.completedModules.size;

        const retakeBtn = document.getElementById('retakeButton');
        retakeBtn.onclick = () => {
            this.completedModules.clear();
            this.currentModuleIndex = 0;
            modal.classList.remove('active');
            this.init();
        };

        modal.classList.add('active');
    }
}

// Initialize course when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (typeof courseData !== 'undefined') {
        new CourseExperience(courseData);
    }
});
