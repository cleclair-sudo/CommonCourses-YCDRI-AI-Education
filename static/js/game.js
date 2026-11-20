// Data Center Mayor Game Logic

class MayorGame {
    constructor() {
        this.turn = 0;
        this.maxTurns = 5;
        this.happiness = 75;
        this.budget = 500000; // $500K
        this.environment = 60;
        this.resources = 40;
        
        this.gameState = 'playing';
        
        this.messages = [];
        this.addMessage("📢 Welcome, Mayor! A large AI Data Center has just opened in your city.");
        this.addMessage("Your job: Keep citizens happy while managing the impacts!");
    }
    
    addMessage(text) {
        this.messages.push(text);
        this.render();
    }
    
    addDecision(title, icon, description, impacts) {
        return {
            title,
            icon,
            description,
            impacts // { happiness, budget, environment, resources }
        };
    }
    
    makeDecision(impacts) {
        this.happiness = Math.max(0, Math.min(100, this.happiness + (impacts.happiness || 0)));
        this.budget = Math.max(0, this.budget + (impacts.budget || 0));
        this.environment = Math.max(0, Math.min(100, this.environment + (impacts.environment || 0)));
        this.resources = Math.max(0, Math.min(100, this.resources + (impacts.resources || 0)));
        
        this.turn++;
        this.render();
        
        if (this.turn >= this.maxTurns) {
            this.endGame();
        }
    }
    
    endGame() {
        this.gameState = 'ended';
        
        let icon = '😊';
        let title = 'Good Job, Mayor!';
        let message = '';
        
        const avg = (this.happiness + this.environment + this.resources) / 3;
        
        if (this.happiness < 30 || this.budget < 0) {
            icon = '😡';
            title = 'Citizens Are Upset!';
            message = 'The city turned against you due to unhappiness or budget crisis. The data center remains, but your leadership is questioned.';
        } else if (avg < 40) {
            icon = '😐';
            title = 'Mixed Results';
            message = 'Your city survived, but many problems remain. The data center brought jobs, but at a cost.';
        } else if (avg < 70) {
            icon = '😊';
            title = 'Good Management!';
            message = 'You balanced the needs well! Citizens are mostly happy, and you protected the environment reasonably.';
        } else {
            icon = '🎉';
            title = 'Excellent Mayor!';
            message = 'Outstanding leadership! You managed the data center impacts perfectly while keeping everyone happy and the environment safe!';
        }
        
        this.showGameOver(icon, title, message);
    }
    
    showGameOver(icon, title, message) {
        const modal = document.getElementById('gameOverModal');
        document.getElementById('resultIcon').textContent = icon;
        document.getElementById('resultTitle').textContent = title;
        document.getElementById('resultMessage').textContent = message;
        modal.classList.add('active');
    }
    
    getDecisions() {
        const scenarios = [
            [
                this.addDecision(
                    'Build Water Treatment Plant',
                    '💧',
                    'Invest $150K in advanced water treatment to handle the data center\'s massive water needs.',
                    { happiness: 15, budget: -150000, environment: 20, resources: -5 }
                ),
                this.addDecision(
                    'Use City Water As-Is',
                    '🚰',
                    'No investment. Data center will use existing water infrastructure.',
                    { happiness: -20, budget: 50000, environment: -30, resources: 10 }
                ),
                this.addDecision(
                    'Partial Treatment System',
                    '⚙️',
                    'Moderate investment ($75K) in water management.',
                    { happiness: 5, budget: -75000, environment: 5, resources: 0 }
                )
            ],
            [
                this.addDecision(
                    'Build Noise Barriers',
                    '🔇',
                    'Invest $200K in soundproofing around the data center.',
                    { happiness: 25, budget: -200000, environment: 10, resources: -10 }
                ),
                this.addDecision(
                    'Relocate Residents',
                    '🏠',
                    'Pay $300K to move people away from the data center.',
                    { happiness: -15, budget: -300000, environment: 0, resources: 15 }
                ),
                this.addDecision(
                    'Education Campaign',
                    '📢',
                    'Spend $50K explaining why the data center is good for the city.',
                    { happiness: 10, budget: -50000, environment: 0, resources: 5 }
                )
            ],
            [
                this.addDecision(
                    'Invest in Renewable Energy',
                    '☀️',
                    'Spend $250K on solar farms to power the data center cleanly.',
                    { happiness: 20, budget: -250000, environment: 30, resources: -15 }
                ),
                this.addDecision(
                    'Use Grid Power',
                    '⚡',
                    'Data center uses standard city electricity grid.',
                    { happiness: -10, budget: 100000, environment: -25, resources: 20 }
                ),
                this.addDecision(
                    'Hybrid Energy Mix',
                    '🔄',
                    'Moderate renewable + grid power mix ($120K investment).',
                    { happiness: 5, budget: -120000, environment: 10, resources: 5 }
                )
            ],
            [
                this.addDecision(
                    'Create Data Center Jobs Program',
                    '💼',
                    'Invest $180K in training citizens for data center jobs.',
                    { happiness: 30, budget: -180000, environment: 0, resources: 10 }
                ),
                this.addDecision(
                    'Tax the Data Center',
                    '💰',
                    'Collect $500K in annual taxes from the data center operations.',
                    { happiness: 15, budget: 500000, environment: -5, resources: 0 }
                ),
                this.addDecision(
                    'Community Fund',
                    '🤝',
                    'Require $100K contribution to schools and hospitals.',
                    { happiness: 20, budget: 100000, environment: 5, resources: 0 }
                )
            ],
            [
                this.addDecision(
                    'Approve Expansion',
                    '📈',
                    'Allow data center to expand further.',
                    { happiness: -30, budget: 200000, environment: -40, resources: 30 }
                ),
                this.addDecision(
                    'Cap Growth',
                    '⛔',
                    'Prevent further expansion. Data center stays but doesn\'t grow.',
                    { happiness: 20, budget: 0, environment: 15, resources: 0 }
                ),
                this.addDecision(
                    'Relocate Data Center',
                    '🚚',
                    'Pay $400K to move it to a less populated area.',
                    { happiness: 40, budget: -400000, environment: 20, resources: -20 }
                )
            ]
        ];
        
        return scenarios[this.turn] || scenarios[0];
    }
    
    render() {
        // Update stats
        document.getElementById('happiness').textContent = this.happiness + '%';
        document.getElementById('happinessFill').style.width = this.happiness + '%';
        
        document.getElementById('budget').textContent = '$' + (this.budget / 1000).toFixed(0) + 'K';
        document.getElementById('budgetFill').style.width = Math.min(100, (this.budget / 500000) * 100) + '%';
        
        document.getElementById('environment').textContent = this.environment + '%';
        document.getElementById('environmentFill').style.width = this.environment + '%';
        
        document.getElementById('resources').textContent = this.resources + '%';
        document.getElementById('resourcesFill').style.width = this.resources + '%';
        
        // Update messages
        const messageBox = document.getElementById('messageBox');
        messageBox.innerHTML = '';
        this.messages.slice(-3).forEach(msg => {
            const p = document.createElement('p');
            p.textContent = msg;
            messageBox.appendChild(p);
        });
        
        // Update decisions (only if game is still playing)
        if (this.gameState === 'playing' && this.turn < this.maxTurns) {
            const decisionsContainer = document.getElementById('decisionsContainer');
            decisionsContainer.innerHTML = '';
            
            const decisions = this.getDecisions();
            decisions.forEach((decision, index) => {
                const card = document.createElement('div');
                card.className = 'decision-card';
                card.innerHTML = `
                    <div class="decision-icon">${decision.icon}</div>
                    <div class="decision-title">${decision.title}</div>
                    <div class="decision-impact">
                        <div class="impact-item">
                            <span class="impact-icon">😊</span>
                            <span class="impact-text">Happiness: ${decision.impacts.happiness > 0 ? '+' : ''}${decision.impacts.happiness}</span>
                        </div>
                        <div class="impact-item">
                            <span class="impact-icon">💰</span>
                            <span class="impact-text">Budget: ${decision.impacts.budget > 0 ? '+' : ''}${(decision.impacts.budget / 1000).toFixed(0)}K</span>
                        </div>
                        <div class="impact-item">
                            <span class="impact-icon">🌍</span>
                            <span class="impact-text">Environment: ${decision.impacts.environment > 0 ? '+' : ''}${decision.impacts.environment}</span>
                        </div>
                    </div>
                `;
                card.onclick = () => {
                    this.addMessage(`📍 You chose: ${decision.title}`);
                    this.makeDecision(decision.impacts);
                };
                decisionsContainer.appendChild(card);
            });
        }
    }
}

// Initialize game
let game;

document.addEventListener('DOMContentLoaded', () => {
    game = new MayorGame();
    game.render();
    
    document.getElementById('restartButton').addEventListener('click', () => {
        game = new MayorGame();
        document.getElementById('gameOverModal').classList.remove('active');
        game.render();
    });
});
