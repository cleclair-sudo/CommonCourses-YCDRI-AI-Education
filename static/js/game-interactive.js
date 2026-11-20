// Advanced City Game - Full Map with Realistic Buildings

class CitySimGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        this.turn = 0;
        this.maxTurns = 5;
        this.happiness = 75;
        this.budget = 500000;
        this.environment = 60;
        this.resources = 40;
        
        this.gameState = 'playing';
        this.selectedBuilding = null;
        this.mousePos = { x: 0, y: 0 };
        
        // City data
        this.buildings = [];
        this.people = [];
        this.particles = [];
        this.animationFrame = 0;
        
        this.initializeCity();
        this.init();
    }
    
    init() {
        this.setupCanvasSize();
        this.setupClickHandlers();
        this.setupMouseTracking();
        this.updateSidebar();
        this.animate();
    }
    
    setupCanvasSize() {
        this.canvas.width = 1000;
        this.canvas.height = 700;
    }
    
    initializeCity() {
        // Create full city with buildings and roads
        const tileSize = 50;
        
        // Add many buildings throughout the city
        // Data Center (key building)
        this.buildings.push({
            id: 'datacenter',
            name: 'Data Center',
            x: 400,
            y: 250,
            w: 150,
            h: 120,
            type: 'datacenter',
            category: 'datacenter',
            color: '#FF6B6B',
            icon: '📡'
        });
        
        // Residential houses (scattered throughout)
        const houses = [
            { x: 50, y: 50, name: 'House A', category: 'residential' },
            { x: 150, y: 50, name: 'House B', category: 'residential' },
            { x: 250, y: 50, name: 'House C', category: 'residential' },
            { x: 50, y: 150, name: 'Apartments', category: 'residential' },
            { x: 250, y: 150, name: 'Townhouses', category: 'residential' },
            { x: 650, y: 50, name: 'Neighborhood', category: 'residential' },
            { x: 750, y: 50, name: 'Housing Complex', category: 'residential' },
            { x: 850, y: 50, name: 'Dorms', category: 'residential' },
            { x: 50, y: 400, name: 'Homes', category: 'residential' },
            { x: 150, y: 400, name: 'Residential', category: 'residential' },
            { x: 650, y: 400, name: 'Suburbs', category: 'residential' },
            { x: 750, y: 400, name: 'Houses', category: 'residential' }
        ];
        
        for (let h of houses) {
            this.buildings.push({
                id: 'res_' + Math.random(),
                name: h.name,
                x: h.x,
                y: h.y,
                w: 80,
                h: 70,
                type: 'residential',
                category: h.category,
                color: '#95E1D3',
                icon: '🏠'
            });
        }
        
        // Schools
        this.buildings.push({
            id: 'school1',
            name: 'Elementary School',
            x: 100,
            y: 500,
            w: 110,
            h: 100,
            type: 'civic',
            category: 'residential',
            color: '#FFD93D',
            icon: '🏫'
        });
        
        this.buildings.push({
            id: 'school2',
            name: 'High School',
            x: 300,
            y: 550,
            w: 130,
            h: 110,
            type: 'civic',
            category: 'residential',
            color: '#FFD93D',
            icon: '🏫'
        });
        
        // Water Treatment
        this.buildings.push({
            id: 'water',
            name: 'Water Treatment Plant',
            x: 650,
            y: 500,
            w: 140,
            h: 100,
            type: 'utility',
            category: 'water',
            color: '#4ECDC4',
            icon: '💧'
        });
        
        // Power Station
        this.buildings.push({
            id: 'power',
            name: 'Power Station',
            x: 850,
            y: 500,
            w: 130,
            h: 110,
            type: 'industrial',
            category: 'power',
            color: '#FFE66D',
            icon: '⚡'
        });
        
        // Hospital
        this.buildings.push({
            id: 'hospital',
            name: 'Hospital',
            x: 400,
            y: 500,
            w: 120,
            h: 110,
            type: 'civic',
            category: 'residential',
            color: '#FF6B9D',
            icon: '🏥'
        });
        
        // Town Hall
        this.buildings.push({
            id: 'townhall',
            name: 'Town Hall',
            x: 600,
            y: 250,
            w: 130,
            h: 120,
            type: 'civic',
            category: 'community',
            color: '#A8D8EA',
            icon: '🏛️'
        });
        
        // Businesses
        this.buildings.push({
            id: 'business1',
            name: 'Shopping Center',
            x: 750,
            y: 250,
            w: 120,
            h: 110,
            type: 'commercial',
            category: 'community',
            color: '#6BCF7F',
            icon: '🏬'
        });
        
        this.buildings.push({
            id: 'business2',
            name: 'Office Park',
            x: 900,
            y: 250,
            w: 100,
            h: 100,
            type: 'commercial',
            category: 'community',
            color: '#6BCF7F',
            icon: '🏢'
        });
        
        // Create people
        this.createPeople(30);
    }
    
    createPeople(count) {
        for (let i = 0; i < count; i++) {
            this.people.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                radius: 3,
                emotion: this.happiness > 60 ? '😊' : this.happiness > 30 ? '😐' : '😞',
                speed: Math.random() * 0.5 + 0.3
            });
        }
    }
    
    setupClickHandlers() {
        this.canvas.addEventListener('click', (e) => {
            if (this.gameState !== 'playing') return;
            
            const rect = this.canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            console.log('Click at:', clickX, clickY);
            
            // Check collision with each building
            for (let building of this.buildings) {
                console.log(`Checking ${building.name}: x=${building.x}-${building.x + building.w}, y=${building.y}-${building.y + building.h}`);
                
                if (clickX >= building.x && clickX <= building.x + building.w &&
                    clickY >= building.y && clickY <= building.y + building.h) {
                    console.log('Clicked:', building.name);
                    this.selectBuilding(building);
                    return;
                }
            }
            
            console.log('Clicked empty space');
        });
    }
    
    setupMouseTracking() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos.x = e.clientX - rect.left;
            this.mousePos.y = e.clientY - rect.top;
        });
    }
    
    selectBuilding(building) {
        this.selectedBuilding = building;
        this.showDecisions(building);
    }
    
    showDecisions(building) {
        const decisionContainer = document.getElementById('decisionsContainer');
        decisionContainer.innerHTML = '';
        
        const decisions = this.getDecisionsForCategory(building.category);
        
        decisions.forEach((decision) => {
            const card = document.createElement('div');
            card.className = 'decision-card';
            card.innerHTML = `
                <div class="decision-icon">${decision.icon}</div>
                <div class="decision-title">${decision.title}</div>
                <div class="decision-impact">
                    <div class="impact-item">
                        <span class="impact-icon">😊</span>
                        <span class="impact-text">${decision.impacts.happiness > 0 ? '+' : ''}${decision.impacts.happiness}</span>
                    </div>
                    <div class="impact-item">
                        <span class="impact-icon">💰</span>
                        <span class="impact-text">${(decision.impacts.budget / 1000).toFixed(0)}K</span>
                    </div>
                    <div class="impact-item">
                        <span class="impact-icon">🌍</span>
                        <span class="impact-text">${decision.impacts.environment > 0 ? '+' : ''}${decision.impacts.environment}</span>
                    </div>
                </div>
            `;
            card.onclick = () => this.makeDecision(decision, building);
            decisionContainer.appendChild(card);
        });
        
        const areaName = document.getElementById('selectedAreaName');
        areaName.textContent = `${building.icon} ${building.name}`;
    }
    
    getDecisionsForCategory(category) {
        const decisions = {
            datacenter: [
                { title: 'Allow Expansion', icon: '📈', impacts: { happiness: -30, budget: 200000, environment: -40, resources: 30 } },
                { title: 'Cap Growth', icon: '⛔', impacts: { happiness: 20, budget: 0, environment: 15, resources: 0 } },
                { title: 'Relocate', icon: '🚚', impacts: { happiness: 40, budget: -400000, environment: 20, resources: -20 } }
            ],
            residential: [
                { title: 'Build Noise Barriers', icon: '🔇', impacts: { happiness: 25, budget: -200000, environment: 10, resources: -10 } },
                { title: 'Support Community', icon: '❤️', impacts: { happiness: 30, budget: -50000, environment: 5, resources: 5 } },
                { title: 'Lower Taxes', icon: '💵', impacts: { happiness: 15, budget: 100000, environment: 0, resources: 0 } }
            ],
            water: [
                { title: 'Build Treatment', icon: '💧', impacts: { happiness: 15, budget: -150000, environment: 20, resources: -5 } },
                { title: 'Use Grid', icon: '🚰', impacts: { happiness: -20, budget: 50000, environment: -30, resources: 10 } },
                { title: 'Partial System', icon: '⚙️', impacts: { happiness: 5, budget: -75000, environment: 5, resources: 0 } }
            ],
            power: [
                { title: 'Go Solar', icon: '☀️', impacts: { happiness: 20, budget: -250000, environment: 30, resources: -15 } },
                { title: 'Use Grid Power', icon: '⚡', impacts: { happiness: -10, budget: 100000, environment: -25, resources: 20 } },
                { title: 'Hybrid Energy', icon: '🔄', impacts: { happiness: 5, budget: -120000, environment: 10, resources: 5 } }
            ],
            community: [
                { title: 'Create Jobs', icon: '💼', impacts: { happiness: 30, budget: -180000, environment: 0, resources: 10 } },
                { title: 'Tax Data Center', icon: '💰', impacts: { happiness: 15, budget: 500000, environment: -5, resources: 0 } },
                { title: 'Build Programs', icon: '🤝', impacts: { happiness: 20, budget: 100000, environment: 5, resources: 0 } }
            ]
        };
        
        return decisions[category] || decisions.residential;
    }
    
    makeDecision(decision, building) {
        this.happiness = Math.max(0, Math.min(100, this.happiness + decision.impacts.happiness));
        this.budget = Math.max(0, this.budget + decision.impacts.budget);
        this.environment = Math.max(0, Math.min(100, this.environment + decision.impacts.environment));
        this.resources = Math.max(0, Math.min(100, this.resources + decision.impacts.resources));
        
        // Create particles
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: building.x + building.w / 2,
                y: building.y + building.h / 2,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4 - 1,
                life: 60,
                color: decision.impacts.environment > 0 ? '#6BCF7F' : '#FF6B6B'
            });
        }
        
        this.turn++;
        this.selectedBuilding = null;
        this.updateSidebar();
        
        document.getElementById('decisionsContainer').innerHTML = '';
        document.getElementById('selectedAreaName').textContent = 'Click a building to decide';
        
        if (this.turn >= this.maxTurns) {
            this.endGame();
        }
    }
    
    updateSidebar() {
        document.getElementById('happiness').textContent = this.happiness + '%';
        document.getElementById('happinessFill').style.width = this.happiness + '%';
        
        document.getElementById('budget').textContent = '$' + (this.budget / 1000).toFixed(0) + 'K';
        document.getElementById('budgetFill').style.width = Math.min(100, (this.budget / 500000) * 100) + '%';
        
        document.getElementById('environment').textContent = this.environment + '%';
        document.getElementById('environmentFill').style.width = this.environment + '%';
        
        document.getElementById('resources').textContent = this.resources + '%';
        document.getElementById('resourcesFill').style.width = this.resources + '%';
        
        document.getElementById('turnCounter').textContent = `Turn ${this.turn + 1} of ${this.maxTurns}`;
        
        for (let person of this.people) {
            person.emotion = this.happiness > 60 ? '😊' : this.happiness > 30 ? '😐' : '😞';
        }
    }
    
    endGame() {
        this.gameState = 'ended';
        
        let icon = '😊';
        let title = 'Good Job!';
        let message = '';
        
        const avg = (this.happiness + this.environment + this.resources) / 3;
        
        if (this.happiness < 30 || this.budget < 0) {
            icon = '😡';
            title = 'Citizens Revolted!';
            message = 'Your city turned against you.';
        } else if (avg < 40) {
            icon = '😐';
            title = 'Mixed Results';
            message = 'The city survived, but problems remain.';
        } else if (avg < 70) {
            icon = '😊';
            title = 'Good Management!';
            message = 'You balanced needs well!';
        } else {
            icon = '🎉';
            title = 'Excellent Mayor!';
            message = 'Perfect balance achieved!';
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
    
    animate() {
        this.animationFrame++;
        
        // Clear canvas
        this.ctx.fillStyle = '#1a1a2a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw roads (gray background)
        this.drawRoads();
        
        // Draw buildings
        this.drawBuildings();
        
        // Draw people
        this.drawPeople();
        this.updatePeople();
        
        // Draw particles
        this.drawParticles();
        this.updateParticles();
        
        // Pollution overlay
        if (this.environment < 50) {
            this.ctx.fillStyle = `rgba(100, 100, 100, ${(100 - this.environment) / 500})`;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Selection highlight
        if (this.selectedBuilding) {
            this.drawBuildingHighlight(this.selectedBuilding);
        }
        
        if (this.gameState === 'playing') {
            requestAnimationFrame(() => this.animate());
        }
    }
    
    drawRoads() {
        // Road grid - vertical
        this.ctx.strokeStyle = '#444';
        this.ctx.lineWidth = 60;
        for (let x = 100; x < this.canvas.width; x += 200) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Road grid - horizontal
        for (let y = 100; y < this.canvas.height; y += 200) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
        
        // Road markings
        this.ctx.strokeStyle = '#888';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        
        for (let x = 100; x < this.canvas.width; x += 200) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 100; y < this.canvas.height; y += 200) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
        
        this.ctx.setLineDash([]);
    }
    
    drawBuildings() {
        for (let building of this.buildings) {
            this.drawBuilding(building);
        }
    }
    
    drawBuilding(building) {
        // Shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(building.x + 4, building.y + 4, building.w, building.h);
        
        // Main building color
        this.ctx.fillStyle = building.color;
        this.ctx.fillRect(building.x, building.y, building.w, building.h);
        
        // Building outline
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(building.x, building.y, building.w, building.h);
        
        // Windows
        const windowSpacing = 15;
        const windowSize = 8;
        this.ctx.fillStyle = this.happiness > 60 ? '#FFD700' : '#333';
        
        for (let i = 0; i < building.w - 20; i += windowSpacing) {
            for (let j = 0; j < building.h - 20; j += windowSpacing) {
                this.ctx.fillRect(building.x + 10 + i, building.y + 10 + j, windowSize, windowSize);
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(building.x + 10 + i, building.y + 10 + j, windowSize, windowSize);
            }
        }
        
        // Door
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(building.x + building.w / 2 - 8, building.y + building.h - 15, 16, 15);
        
        // Emoji label
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(building.icon, building.x + building.w / 2, building.y + 20);
        
        // Name label (small text)
        this.ctx.font = '10px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.textAlign = 'center';
        const nameY = building.y + building.h + 15;
        const lines = building.name.match(/.{1,12}/g) || [];
        lines.forEach((line, i) => {
            this.ctx.fillText(line, building.x + building.w / 2, nameY + i * 10);
        });
        
        // Hover effect
        if (this.isMouseOverBuilding(building)) {
            this.ctx.strokeStyle = '#FFD700';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(building.x - 2, building.y - 2, building.w + 4, building.h + 4);
        }
    }
    
    isMouseOverBuilding(building) {
        return this.mousePos.x >= building.x && this.mousePos.x <= building.x + building.w &&
               this.mousePos.y >= building.y && this.mousePos.y <= building.y + building.h;
    }
    
    drawBuildingHighlight(building) {
        this.ctx.strokeStyle = '#FFD700';
        this.ctx.lineWidth = 4;
        this.ctx.shadowColor = '#FFD700';
        this.ctx.shadowBlur = 20;
        this.ctx.strokeRect(building.x - 3, building.y - 3, building.w + 6, building.h + 6);
        this.ctx.shadowBlur = 0;
    }
    
    updatePeople() {
        for (let person of this.people) {
            person.x += person.vx * person.speed;
            person.y += person.vy * person.speed;
            
            if (person.x < 0 || person.x > this.canvas.width) person.vx *= -1;
            if (person.y < 0 || person.y > this.canvas.height) person.vy *= -1;
            
            // Avoid buildings
            for (let building of this.buildings) {
                if (person.x >= building.x && person.x <= building.x + building.w &&
                    person.y >= building.y && person.y <= building.y + building.h) {
                    person.vx *= -1;
                    person.vy *= -1;
                }
            }
            
            person.x = Math.max(0, Math.min(this.canvas.width, person.x));
            person.y = Math.max(0, Math.min(this.canvas.height, person.y));
            
            if (Math.random() < 0.01) {
                person.vx = (Math.random() - 0.5) * 2;
                person.vy = (Math.random() - 0.5) * 2;
            }
        }
    }
    
    drawPeople() {
        for (let person of this.people) {
            this.ctx.fillStyle = '#FF6B9D';
            this.ctx.beginPath();
            this.ctx.arc(person.x, person.y, person.radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.font = '8px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(person.emotion, person.x, person.y - person.radius - 4);
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.life--;
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    drawParticles() {
        for (let p of this.particles) {
            this.ctx.fillStyle = p.color + Math.round((p.life / 60) * 255).toString(16).padStart(2, '0');
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
}

// Initialize
let game;

document.addEventListener('DOMContentLoaded', () => {
    game = new CitySimGame('gameCanvas');
    
    document.getElementById('restartButton').addEventListener('click', () => {
        game = new CitySimGame('gameCanvas');
        document.getElementById('gameOverModal').classList.remove('active');
    });
});
