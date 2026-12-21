// City Skylines-style city sim - kept pragmatic & readable

// Data center noise - a real recording from inside a data center, looped.
// "data center ambient noise" by Andron827, CC0 (no credit needed):
// https://freesound.org/people/Andron827/sounds/646877
// Gets louder as the city's noise stat climbs.
class Hum {
    constructor(src) {
        this.src = src;
        this.muted = false;   // always starts with sound on
        this.level = 0;
    }

    async start() {
        if (this.ac) return this.ac.resume();
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !this.src) return;
        const ac = this.ac = new AC();
        this.out = ac.createGain();
        this.out.gain.value = 0;
        this.out.connect(ac.destination);
        try {
            const raw = await (await fetch(this.src)).arrayBuffer();
            // buffer source loops with no gap, unlike an <audio> tag
            const snd = ac.createBufferSource();
            snd.buffer = await ac.decodeAudioData(raw);
            snd.loop = true;
            snd.connect(this.out);
            snd.start();
            this.set(this.level);
        } catch (e) {
            console.warn('no data center sound:', e);
        }
    }

    // 0 = silent, 1 = as loud as it gets
    set(lvl) {
        this.level = lvl;
        if (!this.ac) return;
        const v = this.muted ? 0 : .4 + lvl * 1.2;   // goes past 1 = boosted, it's supposed to be annoying
        this.out.gain.setTargetAtTime(lvl ? v : 0, this.ac.currentTime, .4);
    }

    toggle() {
        this.muted = !this.muted;
        this.set(this.level);
        return this.muted;
    }
}

class CitySkylinesSim {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
        
        this.year = 0;
        this.maxYears = 5;
        this.gameState = 'intro'; // Start with intro
        this.paused = false;
        this.speedMultiplier = 1;
        // timing - all in real seconds
        this.gameSecs = 600;
        this.yearSecs = 90;         // one game year. big issues get checked once per year
        this.firstIssueSecs = 7;
        this.smallIssueSecs = 50;   // a small issue pops up this often
        this.residentMsgSecs = 10;  // new resident post in the feed
        this.hum = new Hum(document.getElementById('muteBtn')?.dataset.src);
        this.yearElapsed = 0;
        this.lastUpdateTime = null;
        this.yearTimer = null;
        this.endTimer = null;
        
        // Starting values for the fictional town.
        this.initialStats = {
            jobs: 450,
            happiness: 100,
            pollution: 12,
            water: 45,
            noise: 25,
            propertyTaxRate: 11.08,
            electricityRate: 27.41,
            sewerRate: 9.79
        };
        
        this.stats = {
            jobs: 450,
            totalSpent: 0,  // Track total spending instead of remaining budget
            budgetAuthority: 2800000,  // $2.8M annual authority for major projects
            happiness: 100,
            pollution: 12,
            water: 45,
            noise: 25,
            propertyTaxRate: 11.08,
            electricityRate: 27.41,
            sewerRate: 9.79
        };
        
        // Grid & buildings - LARGER for seniors
        this.gridSize = 6; // Reduced grid for bigger buildings
        this.tileSize = 80; // DOUBLED from 40
        this.buildings = [];
        this.walkers = this.createWalkers();
        this.lastFrameTime = null;
        this.issues = [];
        this.activeIssues = [];
        this.queuedIssues = [];
        this.publicMessages = [];
        this.messageClock = 0;
        this.residentMessageIndex = 0;
        this.residentMessageTimer = null;
        this.residentMessagePool = [
            { emoji: '💼', text: '"The data center brought steady jobs to town. I hope it keeps hiring locally." - Local worker', type: 'demand' },
            { emoji: '💧', text: '"The data center uses a lot of water during dry weeks. I am worried about our household supply." - Resident' , type: 'warning' },
            { emoji: '🛣️', text: '"Did the data center cut a deal with the city to avoid paying for road repairs or property tax?" - Homeowner', type: 'concern' },
            { emoji: '🔊', text: '"The data center runs all day & night. I hate this noise" - Neighbor', type: 'health' },
            { emoji: '🎓', text: '"The data center created apprenticeships for local students. Publish how many become permanent jobs." - Parent', type: 'demand' },
            { emoji: '⚡', text: '"My electric bill rose as the data center expanded. Why am I paying more?" - Customer', type: 'warning' },
            { emoji: '🌐', text: '"The data center brought better fiber service to my shop. I hope nearby homes get access too." - Shop owner', type: 'concern' },
            { emoji: '💰', text: '"The data center received a tax break while residents face higher costs. Show us the full deal." - Taxpayer', type: 'complaint' },
            { emoji: '🏗️', text: '"The data center construction kept local businesses busy. Seems like jobs are slowing down now." - Business owner', type: 'concern' },
            { emoji: '🚚', text: '"Trucks serving the data center clog our street. Please require a safer route." - Neighbor', type: 'complaint' },
            { emoji: '🌱', text: '"Is the data center publishing emissions reports? We should know how they impact our local environment." - Resident', type: 'concern' },
            { emoji: '🌫️', text: '"Backup generators use diesel at the data center and add pollution near our homes. Please plan cleaner backup power." - Parent', type: 'health' },
            { emoji: '🌡️', text: '"The data center contributes to local heat during summer. It makes our neighborhood uncomfortable." - Resident', type: 'health' },
            { emoji: '🏭', text: '"The data center emits heat and affects local microclimate. We need better urban planning." - Resident', type: 'concern' },
            { emoji: '🏭', text: '"The data center affects local air quality and contributes to urban heat. We need better environmental planning." - Resident', type: 'concern' },
            { emoji: '🏭', text: '"The data center is so ugly! Get this thing out of here!" - Resident', type: 'concern' }


        ];
        // smaller costs between the yearly ones (these can repeat)
        this.smallIssueIdx = 0;
        this.bigDone = new Set();
        this.unfixed = 0;
        this.complaintQueue = [];
        
        // These limits are part of the game, not forecasts of local rates.
        this.rateKey = { property: 'propertyTaxRate', electricity: 'electricityRate', sewer: 'sewerRate' };
        this.caps = {
            electricity: { max: 1.5, unit: '¢/kWh' },
            property: { max: 0.5, unit: 'mills' },
            sewer: { max: 0.4, unit: '$/1,000 gal' }
        };
        
        this.cuts = [];
        this.programs = [
            { name: 'Library hours', msgs: [
                { emoji: '📚', text: '"They cut library hours. That was the only place I could get help with my computer." - Senior', type: 'complaint' },
                { emoji: '🧒', text: '"No more after-school reading time at the library. Where do the kids go now?" - Parent', type: 'complaint' }
            ]},
            { name: 'Public bus routes', msgs: [
                { emoji: '🚌', text: '"They cut my bus route. How am I supposed to get to the doctor?" - Senior', type: 'health' },
                { emoji: '🛒', text: '"Half my workers ride the bus. Now they can\'t get here on time." - Shop owner', type: 'warning' }
            ]},
            { name: 'Teen center', msgs: [
                { emoji: '🏀', text: '"The teen center was where my son went after school. Now he\'s home alone." - Parent', type: 'complaint' },
                { emoji: '🧑', text: '"That place got me through high school. Now there\'s nowhere to go." - Teen', type: 'complaint' }
            ]},
            { name: 'Food assistance', msgs: [
                { emoji: '🛒', text: '"The city food vouchers got my family through the month. Now what?" - Resident', type: 'health' },
                { emoji: '🥫', text: '"The pantries can\'t keep up since the city stopped its food help." - Volunteer', type: 'warning' }
            ]},
            { name: 'Community theater', msgs: [
                { emoji: '🎭', text: '"The community theater cancelled the spring show. Downtown was empty that weekend." - Restaurant owner', type: 'complaint' },
                { emoji: '🎟️', text: '"Ticket prices went way up after the city pulled its money." - Resident', type: 'complaint' }
            ]},
            { name: 'Community meals', msgs: [
                { emoji: '🍲', text: '"No more community dinners. Some nights that was my only hot meal." - Retiree', type: 'health' },
                { emoji: '👵', text: '"Mom went to those dinners to see people. Now she just sits home." - Caregiver', type: 'complaint' }
            ]},
            { name: 'Community garden', msgs: [
                { emoji: '🥕', text: '"I grew half my vegetables at the community garden. Not anymore." - Senior', type: 'complaint' },
                { emoji: '🌱', text: '"The garden was how I met my neighbors. Sad to see it go." - Resident', type: 'complaint' }
            ]},
            { name: 'Heritage festival', msgs: [
                { emoji: '🎪', text: '"That festival was our Franco-American heritage. Now it\'s cut to save a few bucks?" - Resident', type: 'complaint' },
                { emoji: '🏪', text: '"Festival weekend was my best sales of the year." - Shop owner', type: 'warning' }
            ]},
            { name: 'Senior support services', msgs: [
                { emoji: '👴', text: '"That senior program helped me find rides and grab bars for my tub. Who do I call now?" - Senior', type: 'health' },
                { emoji: '📞', text: '"My dad lives alone. That program checked on folks like him." - Daughter', type: 'complaint' }
            ]},
            { name: 'Historical society', msgs: [
                { emoji: '🏛️', text: '"The historical society closed its archive. Our town\'s history sits in boxes." - Volunteer', type: 'complaint' },
                { emoji: '📜', text: '"I was tracing my family back to the mills. Now I can\'t get in." - Retiree', type: 'complaint' }
            ]},
            { name: 'Domestic violence help', msgs: [
                { emoji: '🆘', text: '"That program helped me get out safely. Cutting it puts people at risk." - Resident', type: 'health' },
                { emoji: '🚓', text: '"Fewer advocates means more calls land on us." - Police officer', type: 'warning' }
            ]},
            { name: 'Household goods pantry', msgs: [
                { emoji: '🧻', text: '"The pantry gave us diapers and soap. SNAP doesn\'t cover those." - Parent', type: 'health' },
                { emoji: '🧼', text: '"We\'re turning families away now that the city money is gone." - Volunteer', type: 'warning' }
            ]},
            { name: 'History museum', msgs: [
                { emoji: '🏭', text: '"The mill tours were how kids learned where this city came from." - Teacher', type: 'complaint' },
                { emoji: '📷', text: '"Tourists used to stop for the museum, then eat downtown." - Business owner', type: 'warning' }
            ]}
        ];
        // the other side - people mad about paying more when you approve stuff
        this.taxComplaints = {
            property: [
                { emoji: '🏠', text: '"My property tax bill went up AGAIN. Why are we paying for the data center\'s mess?" - Homeowner', type: 'complaint' },
                { emoji: '👵', text: '"I\'m on a fixed income. Another property tax bump and I can\'t afford to stay here." - Retiree', type: 'complaint' },
                { emoji: '🏪', text: '"Higher property taxes means I raise rent on my tenants. Nobody wins." - Business owner', type: 'warning' },
                { emoji: '💸', text: '"The data center gets a tax break and WE get a tax hike? Make them pay." - Taxpayer', type: 'complaint' }
            ],
            electricity: [
                { emoji: '⚡', text: '"Electric bill is up again this month. That\'s grocery money." - Parent', type: 'complaint' },
                { emoji: '🍕', text: '"My ovens and coolers run all day. These power rate hikes are killing my margins." - Shop owner', type: 'complaint' },
                { emoji: '🏭', text: '"Power costs keep climbing - we might move the plant to another county." - Plant manager', type: 'warning' },
                { emoji: '🔥', text: '"Had to choose between heating and my phone bill this winter." - Resident', type: 'health' }
            ],
            sewer: [
                { emoji: '🚿', text: '"Sewer rates up again? Our water use didn\'t change - the data center\'s did." - Homeowner', type: 'complaint' },
                { emoji: '🧺', text: '"My laundromat\'s water bill jumped. I have to raise prices." - Business owner', type: 'complaint' },
                { emoji: '💧', text: '"Why do families pay for the pipes a data center needs?" - Neighbor', type: 'warning' }
            ]
        };
        this.complaints = {
            power: [
                { emoji: '🔌', text: '"Power went out again last night - lost everything in my fridge. Fix the grid!" - Resident', type: 'complaint' },
                { emoji: '💡', text: '"Brownouts every afternoon since the data center ramped up. Had to close my shop early." - Shop owner', type: 'complaint' },
                { emoji: '🥵', text: '"AC cut out during the heat wave. My grandma could\'ve gotten sick!" - Neighbor', type: 'health' },
                { emoji: '🏭', text: '"Not enough power for our line - we\'re sending workers home." - Plant manager', type: 'warning' }
            ],
            water: [
                { emoji: '🚰', text: '"Water pressure is a trickle in the mornings. The data center gets theirs, why don\'t we?" - Homeowner', type: 'complaint' },
                { emoji: '🟤', text: '"Brown water out of the tap again. We\'re buying bottled now." - Parent', type: 'health' },
                { emoji: '🚿', text: '"Boil-water notice for the second time this year. Fix the pipes!" - Resident', type: 'warning' }
            ],
            noise: [
                { emoji: '😴', text: '"That hum is all night, every night. Nobody on my street sleeps anymore." - Neighbor', type: 'health' },
                { emoji: '🔊', text: '"You said no to noise barriers?? Come stand in my backyard." - Resident', type: 'complaint' }
            ],
            pollution: [
                { emoji: '😷', text: '"My kid\'s asthma got worse when they started running those generators." - Parent', type: 'health' },
                { emoji: '🌫️', text: '"You can smell the diesel on generator test days. Who\'s checking the air?" - Resident', type: 'warning' }
            ],
            unhappy: [
                { emoji: '😠', text: '"The mayor keeps siding with the data center over regular people." - Voter', type: 'complaint' },
                { emoji: '🕳️', text: '"Potholes from the construction trucks wrecked my tire. Who\'s paying for that?" - Commuter', type: 'complaint' },
                { emoji: '🏫', text: '"School cut art class because of the budget gap. Thanks a lot." - Teacher', type: 'complaint' },
                { emoji: '🚒', text: '"What happens if that battery room catches fire? Our fire dept isn\'t ready." - Firefighter', type: 'warning' }
            ]
        };
        this.smallIssueTimer = null;
        this.smallIssues = [
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.04,
              message: 'Should the town repair roads damaged by data center trucks?' },
            { type: 'pollution', taxType: 'property', taxIncrease: 0.03,
              message: 'Should the town monitor air near the backup generators?' },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.15,
              message: 'Should the town help pay to keep enough power available?' },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1,
              message: 'Should the town help pay for new power lines?' },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.05,
              message: 'Should the town buy equipment for a possible data center fire?' },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.04,
              message: 'Should the town provide more money to its schools?' },
            { type: 'water', taxType: 'sewer', taxIncrease: 0.05,
              message: 'Should the town upgrade its strained sewer pumps?' },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.03,
              message: 'Should the town hire help to review data center applications?' },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.02,
              message: 'Should the town hire an expert to review a proposed utility rate increase?' },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1,
              message: 'Should the town help pay for power grid upgrades?' }
        ];
        this.selectedBuilding = null;
        this.mousePos = { x: 0, y: 0 };
        this.pendingDecision = null;
        this.decisionsMade = 0;
        
        this.createInitialCity();
        this.init();
    }
    
    init() {
        this.setupEvents();
        this.updateUI();
        this.animate();
    }
    
    createInitialCity() {
        // Grid of buildings - realistic city layout
        const types = [
            { type: 'residential', count: 15 },
            { type: 'commercial', count: 8 },
            { type: 'industrial', count: 4 },
            { type: 'park', count: 3 },
        ];
        
        // Place buildings
        let idx = 0;
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (col === 2 && row === 2) continue;
                if (Math.random() > 0.4) {
                    // Pick random type
                    const typeInfo = types[Math.floor(Math.random() * types.length)];
                    
                    this.buildings.push({
                        id: idx++,
                        grid: { x: col, y: row },
                        type: typeInfo.type,
                        level: 1,
                        happiness: 100,
                        workers: typeInfo.type === 'residential' ? 4 : typeInfo.type === 'commercial' ? 8 : 6,
                        issues: [],
                    });
                }
            }
        }
        
        // Add data center at center
        this.buildings.push({
            id: 999,
            grid: { x: 2, y: 2 },
            type: 'datacenter',
            level: 1,
            happiness: 0,
            workers: 150,
            issues: [],
            isDataCenter: true
        });
    }
    
    createWalkers() {
        const colors = ['#d73a49', '#0969da', '#8250df', '#1a7f37', '#bf6200', '#bf3989'];
        return Array.from({ length: 8 }, (_, id) => {
            const x = Math.floor(Math.random() * (this.gridSize + 1));
            const y = Math.floor(Math.random() * (this.gridSize + 1));
            const walker = {
                id,
                from: { x, y },
                to: null,
                progress: Math.random(),
                speed: 0.22 + Math.random() * 0.12,
                color: colors[id % colors.length]
            };
            walker.to = this.nextWalkingPoint(walker.from);
            return walker;
        });
    }

    nextWalkingPoint(point, previous = null) {
        const options = [
            { x: point.x + 1, y: point.y },
            { x: point.x - 1, y: point.y },
            { x: point.x, y: point.y + 1 },
            { x: point.x, y: point.y - 1 }
        ].filter(p => p.x >= 0 && p.x <= this.gridSize && p.y >= 0 && p.y <= this.gridSize &&
            (!previous || p.x !== previous.x || p.y !== previous.y));
        return options[Math.floor(Math.random() * options.length)];
    }

    walkerPosition(walker) {
        const x = walker.from.x + (walker.to.x - walker.from.x) * walker.progress;
        const y = walker.from.y + (walker.to.y - walker.from.y) * walker.progress;
        return this.gridToScreen(x, y);
    }

    updateWalkers(elapsed) {
        for (const walker of this.walkers) {
            walker.progress += walker.speed * elapsed;
            if (walker.progress >= 1) {
                walker.progress -= 1;
                const previous = walker.from;
                walker.from = walker.to;
                walker.to = this.nextWalkingPoint(walker.from, previous);
            }
        }
    }

    drawWalker(walker) {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        const pos = this.walkerPosition(walker);
        const step = Math.sin(walker.progress * Math.PI * 8) * 3;
        ctx.strokeStyle = '#24292f';
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y - 6);
        ctx.lineTo(pos.x - 3 + step, pos.y);
        ctx.moveTo(pos.x, pos.y - 6);
        ctx.lineTo(pos.x + 3 - step, pos.y);
        ctx.stroke();
        ctx.fillStyle = walker.color;
        ctx.beginPath();
        ctx.roundRect(pos.x - 4, pos.y - 15, 8, 10, 3);
        ctx.fill();
        ctx.fillStyle = '#f2c6a0';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 18, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    setupEvents() {
        this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('visibilitychange', () => this.finishIfTimeUp());
        // keep the canvas matching its box so the zoom stays right
        window.addEventListener('resize', () => {
            this.canvas.width = this.canvas.parentElement.clientWidth;
            this.canvas.height = this.canvas.parentElement.clientHeight;
        });
    }
    
    onMouseMove(e) {
        this.mousePos = this.toMap(e);
    }
    
    onCanvasClick(e) {
        const m = this.toMap(e);
        const buildings = [...this.buildings].sort((a, b) =>
            b.grid.x + b.grid.y - a.grid.x - a.grid.y);
        for (const b of buildings) {
            const pos = this.buildingPosition(b);
            const { width, depth, height } = this.buildingShape(b);
            const dx = Math.abs(m.x - pos.x);
            const edge = dx / width * depth;
            const extraHeight = b.type === 'park' ? 20 : 8;
            if (dx <= width && m.y >= pos.y - depth - height + edge - extraHeight &&
                m.y <= pos.y + depth - edge) {
                this.selectedBuilding = b;
                this.showBuildingInfo(b);
                return;
            }
        }
    }
    
    showBuildingInfo(building) {
        // Show building details in console for now
        console.log(`Selected: ${building.type} at (${building.grid.x}, ${building.grid.y})`);
    }
    
    // map coords -> centered on the middle of the grid, (0,0) = grid center
    // sx stretches tiles sideways on wide screens so buildings (and bubbles) get more room
    gridToScreen(gridX, gridY) {
        const half = this.gridSize / 2;
        return {
            x: (gridX - gridY) * this.tileSize / 2 * (this.sx || 1),
            y: (gridX + gridY - 2 * half) * this.tileSize / 4
        };
    }

    buildingPosition(building) {
        return this.gridToScreen(building.grid.x + 0.5, building.grid.y + 0.5);
    }

    buildingShape(building) {
        const heights = { residential: 20, commercial: 34, industrial: 26, datacenter: 43, park: 0 };
        const size = building.isDataCenter ? 0.33 : 0.28;
        return {
            width: this.tileSize * size * (this.sx || 1),
            depth: this.tileSize * size / 2,
            height: heights[building.type] || 0
        };
    }
    
    // how much to zoom the map so it fills the canvas
    // leaves room on top for speech bubbles
    view() {
        const W = this.canvas.width, H = this.canvas.height;
        const ts = this.tileSize, gs = this.gridSize;
        const zh = H * 0.92 / (gs * ts / 2 + ts * 2.25);
        // use up the spare width, up to 2x wider tiles
        this.sx = Math.max(1, Math.min(2, W * 0.92 / (zh * (gs + 1) * ts)));
        const z = Math.min(W * 0.92 / ((gs + 1) * ts * this.sx), zh);
        return { z, ox: W / 2, oy: H / 2 + ts * 0.7 * z };
    }
    
    // mouse px -> map coords
    toMap(e) {
        const r = this.canvas.getBoundingClientRect();
        const v = this.view();
        return { x: (e.clientX - r.left - v.ox) / v.z, y: (e.clientY - r.top - v.oy) / v.z };
    }
    
    updateCitySim() {
        // Simulate city changes each year.
        
        const dcBuildings = this.buildings.filter(b => b.type === 'datacenter');
        
        if (dcBuildings.length > 0) {
            const dc = dcBuildings[0];
            
            // Find nearby buildings (within 5 grid squares)
            const nearbyBuildings = this.buildings.filter(b => {
                if (b.isDataCenter) return false;
                const dist = Math.abs(b.grid.x - dc.grid.x) + Math.abs(b.grid.y - dc.grid.y);
                return dist < 6;
            });
            const cityBuildings = this.buildings.filter(b => !b.isDataCenter);
            if (cityBuildings.length) {
                this.stats.happiness -= Math.round(10 * nearbyBuildings.length / cityBuildings.length);
            }
            
            // Data center impacts on city
            this.stats.jobs += 15;
            if (this.year > 1) {
                this.stats.jobs -= 8;
            }
            this.stats.totalSpent += 15000; // DC power costs add to spent total
            this.stats.pollution += 8; // Pollution from operations
            this.stats.water += 15; // High water usage
            this.stats.noise += 10; // Industrial noise
            
            // Nearby buildings suffer differently based on type
            for (let b of nearbyBuildings) {
                b.happiness -= 15;
                
                // RESIDENTIAL-specific issues
                if (b.type === 'residential') {
                    // Noise pollution affecting sleep/health
                    if (this.stats.noise > 40 && this.once('noise_residential')) {
                        b.issues.push('noise_residential');
                        this.queuedIssues.push({
                            type: 'noise',
                            buildingId: b.id,
                            taxIncrease: 0.08,
                            taxType: 'property',
                            message: "Should the town study the noise and build barriers for neighbors?"
                        });
                    }
                    // Electricity rate pressure from DC power consumption
                    if (this.stats.pollution > 35 && this.once('power_pressure')) {
                        b.issues.push('power_pressure');
                        this.queuedIssues.push({
                            type: 'pollution',
                            buildingId: b.id,
                            taxIncrease: 0.4,
                            taxType: 'electricity',
                            message: 'Should the town help pay to keep enough power available?'
                        });
                    }
                    // Property value decline & tax burden shift
                    if (b.happiness < 30 && this.once('property_burden')) {
                        b.issues.push('property_burden');
                        this.queuedIssues.push({
                            type: 'unhappy',
                            buildingId: b.id,
                            taxIncrease: 0.15,
                            taxType: 'property',
                            message: "Should the town cover a shortfall in data center tax revenue?"
                        });
                    }
                }
                
                // COMMERCIAL-specific issues
                if (b.type === 'commercial') {
                    // Industrial electricity rate impacts
                    if (this.year > 1 && this.once('industrial_power')) {
                        b.issues.push('industrial_power');
                        this.queuedIssues.push({
                            type: 'pollution',
                            buildingId: b.id,
                            taxIncrease: 0.3,
                            taxType: 'electricity',
                            message: "Should the town help pay the data center's power grid costs?"
                        });
                    }
                    // Water/sewer rate pressure from massive consumption
                    if (this.stats.water > 80 && this.once('sewer_pressure')) {
                        b.issues.push('sewer_pressure');
                        this.queuedIssues.push({
                            type: 'water',
                            buildingId: b.id,
                            taxIncrease: 0.25,
                            taxType: 'sewer',
                            message: 'Should the town upgrade its water system for the data center?'
                        });
                    }
                    // Employee turnover from noise/conditions
                    if (this.stats.noise > 50 && this.once('employee_turnover')) {
                        b.issues.push('employee_turnover');
                        this.queuedIssues.push({
                            type: 'unhappy',
                            buildingId: b.id,
                            taxIncrease: 0.2,
                            taxType: 'electricity',
                            message: 'Should the town help pay to expand the power system?'
                        });
                    }
                }
                
                // INDUSTRIAL-specific issues
                if (b.type === 'industrial') {
                    // Water resource competition - critical issue
                    if (this.stats.water > 75 && this.once('water_competition')) {
                        b.issues.push('water_competition');
                        this.queuedIssues.push({
                            type: 'pollution',
                            buildingId: b.id,
                            taxIncrease: 0.2,
                            taxType: 'electricity',
                            message: 'Should the town help pay for power lines to the data center?'
                        });
                    }
                    // Industrial power costs
                    if (this.stats.pollution > 40 && this.once('industrial_costs')) {
                        b.issues.push('industrial_costs');
                        this.queuedIssues.push({
                            type: 'pollution',
                            buildingId: b.id,
                            taxIncrease: 0.2,
                            taxType: 'electricity',
                            message: "Should the town help pay for the data center's new power lines?"
                        });
                    }
                }
                
                // Job displacement concerns (all types)
                if (this.year > 2 && this.stats.jobs > 500 && this.once('job_displacement')) {
                    b.issues.push('job_displacement');
                    this.queuedIssues.push({
                        type: 'unhappy',
                        buildingId: b.id,
                        taxIncrease: 0.06,
                        taxType: 'property',
                        message: 'Should the town fund job retraining as construction crews leave?'
                    });
                }
            }
        }
        
        // Clamp stats
        // stuff you said no to keeps dragging the city down every year
        if (this.unfixed > 0) {
            this.stats.happiness -= this.unfixed * 2;
            const all = Object.values(this.complaints).flat();
            this.complaintQueue.push(all[Math.floor(Math.random() * all.length)]);
        }
        this.stats.happiness = Math.max(0, Math.min(100, this.stats.happiness));
        this.stats.pollution = Math.max(0, Math.min(100, this.stats.pollution));
        this.stats.water = Math.max(0, Math.min(100, this.stats.water));
        this.stats.noise = Math.max(0, Math.min(100, this.stats.noise));
        this.stats.totalSpent = Math.max(0, this.stats.totalSpent);
    }
    
    getActiveIssues() {
        const issues = [];
        
        for (let b of this.buildings) {
            for (let issue of b.issues) {
                issues.push({
                    building: b.type,
                    issue: issue,
                    id: b.id
                });
            }
        }
        
        return issues;
    }
    
    update(timestamp) {
        if (this.gameState === 'intro') {
            this.lastUpdateTime = timestamp;
            return; // Don't update during intro
        }
        if (this.finishIfTimeUp()) return;
        this.updateTimeLeft();
        
        if (this.lastUpdateTime === null) {
            this.lastUpdateTime = timestamp;
            return;
        }

        const elapsed = Math.min((timestamp - this.lastUpdateTime) / 1000, this.yearSecs);
        this.lastUpdateTime = timestamp;

        const live = !this.paused && !this.pendingDecision && this.gameState === 'playing';
        this.hum.set(live ? this.stats.noise / 100 : 0);

        if (live) {
            this.yearElapsed += elapsed * this.speedMultiplier;
            if (this.smallIssueIdx === 0 && this.yearElapsed >= this.firstIssueSecs) {
                this.addSmallIssue();
                return;
            }
            if (this.yearElapsed >= this.yearSecs) {
                this.yearElapsed -= this.yearSecs;
                if (this.year >= this.maxYears) {
                    this.endGame();
                    return;
                }

                this.year++;
                this.showYearUpdate();
                this.updateCitySim();
                this.updateUI();
            }
        }
    }
    
    showYearUpdate() {
        const panel = document.getElementById('yearUpdate');
        if (!panel) return;

        const yearLabel = this.year === 1 ? '1 year' : `${this.year} years`;
        document.getElementById('yearUpdateText').textContent =
            `${yearLabel} after data center installation`;
        panel.style.display = 'block';

        setTimeout(() => {
            if (this.year === Number(panel.dataset.year)) {
                panel.style.display = 'none';
            }
        }, 8000);
        panel.dataset.year = this.year;
    }

    addResidentMessage() {
        // angry folks from rejected upgrades get to talk first
        if (this.complaintQueue.length) {
            this.pushResidentMessage(this.complaintQueue.shift());
            return;
        }
        const message = this.residentMessagePool[
            this.residentMessageIndex % this.residentMessagePool.length
        ];
        this.pushResidentMessage(message);
    }
    
    pushResidentMessage(message) {
        this.residentMessageIndex++;
        const busy = new Set(this.publicMessages.map(m => m.walkerId));
        const available = this.walkers.filter(w => !busy.has(w.id));
        const walker = message.type !== 'demand' && available.length
            ? available[Math.floor(Math.random() * available.length)]
            : null;
        const b = walker ? null : this.pickSpeaker(message.text);
        this.publicMessages.push({
            ...message,
            year: this.year,
            id: this.residentMessageIndex,
            buildingId: b ? b.id : null,
            walkerId: walker ? walker.id : null,
            born: this.messageClock
        });
        this.publicMessages = this.publicMessages.slice(-1);
        document.getElementById('residentMessages').textContent = message.text;
    }
    
    // figure out which building is talking based on who signed the quote
    pickSpeaker(text) {
        const who = (text.split('-')[1] || '').trim().toLowerCase();
        let type = 'residential';
        if (/shop|business/.test(who)) type = 'commercial';
        else if (/plant|worker|firefighter/.test(who)) type = 'industrial';
        
        const busy = new Set(this.publicMessages.map(m => m.buildingId));
        let opts = this.buildings.filter(b => b.type === type && !busy.has(b.id));
        if (!opts.length) opts = this.buildings.filter(b => b.type === type);
        if (!opts.length) return null;
        return opts[Math.floor(Math.random() * opts.length)];
    }
    
    drawBubbles() {
        const now = this.messageClock;
        const life = 25000;
        this.publicMessages = this.publicMessages.filter(m => now - m.born < life);
        
        const colors = { complaint: '#da3633', health: '#f0883e', warning: '#d29922', demand: '#3fb950', concern: '#58a6ff' };
        const ctx = this.ctx;
        // the decision/year panels float over the top-left of the canvas - keep bubbles out from under them
        const v = this.view();
        ctx.font = `${16 / v.z}px Arial`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        const cr = this.canvas.getBoundingClientRect();
        const nr = document.querySelector('.notifications-area')?.getBoundingClientRect();
        const box = nr && nr.height > 0 ? {
            l: (nr.left - cr.left - v.ox) / v.z - 6, r: (nr.right - cr.left - v.ox) / v.z + 6,
            t: (nr.top - cr.top - v.oy) / v.z - 6, b: (nr.bottom - cr.top - v.oy) / v.z + 6
        } : null;
        const taken = box ? [box] : [];
        
        for (const m of this.publicMessages) {
            const walker = this.walkers.find(w => w.id === m.walkerId);
            const building = this.buildings.find(b => b.id === m.buildingId);
            if (!walker && !building) continue;
            const pos = walker
                ? this.walkerPosition(walker)
                : this.buildingPosition(building);
            const ringSize = walker ? 12 : 30;
            const anchorY = walker ? pos.y - 10 : pos.y - this.buildingShape(building).height;
            
            // wrap text
            const maxW = Math.max(50, Math.min(300, this.canvas.width - 32)) / v.z;
            const words = (m.emoji + ' ' + m.text).split(' ');
            const lines = [];
            let line = '';
            for (const w of words) {
                const test = line ? line + ' ' + w : w;
                if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
                else line = test;
            }
            if (line) lines.push(line);
            
            const lh = 21 / v.z, pad = 10 / v.z;
            const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2;
            const h = lines.length * lh + pad * 2;
            // fade out
            const age = now - m.born;
            const alpha = Math.min(1, (life - age) / 600);
            
            // keep bubbles inside the visible canvas (we're in zoomed map coords here)
            const left = -v.ox / v.z + 6, right = (this.canvas.width - v.ox) / v.z - 6, top = -v.oy / v.z + 6;
            let x = pos.x - w / 2;
            let y = anchorY - ringSize - 15 - h;
            x = Math.max(left, Math.min(right - w, x));
            y = Math.max(top, y);
            // hits the panel or another bubble? slide right of it if there's room, otherwise drop below it
            for (let tries = 0; tries < 8; tries++) {
                const hit = taken.find(o => x < o.r && x + w > o.l && y < o.b && y + h > o.t);
                if (!hit) break;
                if (hit.r + w <= right) x = hit.r;
                else { y = hit.b; x = Math.max(left, Math.min(right - w, pos.x - w / 2)); }
            }
            taken.push({ l: x - 6, r: x + w + 6, t: y - 6, b: y + h + 6 });
            
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.strokeStyle = colors[m.type] || '#58a6ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pos.x, anchorY, ringSize, 0, Math.PI * 2);
            ctx.stroke();
            
            // bubble + tail
            ctx.fillStyle = this.pal().bubble;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 8);
            ctx.moveTo(pos.x - 8, y + h);
            ctx.lineTo(pos.x, anchorY - ringSize);
            ctx.lineTo(pos.x + 8, y + h);
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 8);
            ctx.stroke();
            
            ctx.fillStyle = this.pal().bubbleTxt;
            lines.forEach((l, i) => ctx.fillText(l, x + pad, y + pad + i * lh));
        }
        ctx.globalAlpha = 1;
    }
    
    // canvas colors per theme - rebuilt only when the theme flips
    pal() {
        const t = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        if (this._palT !== t) {
            this._palT = t;
            this._pal = t === 'light' ? {
                top: '#eef3f8', bot: '#dde5ee', grid: 'rgba(9, 105, 218, 0.18)', edge: 'rgba(0, 0, 0, 0.35)',
                bubble: 'rgba(255, 255, 255, 0.97)', bubbleTxt: '#1f2328', shade: 'rgba(255, 255, 255, 0.55)',
                title: '#0969da', txt: '#1f2328', muted: '#57606a'
            } : {
                top: '#1a1f26', bot: '#0d1117', grid: 'rgba(88, 166, 255, 0.1)', edge: 'rgba(255, 255, 255, 0.5)',
                bubble: 'rgba(13, 17, 23, 0.95)', bubbleTxt: '#e6edf3', shade: 'rgba(0, 0, 0, 0.6)',
                title: '#58a6ff', txt: '#c9d1d9', muted: '#8b949e'
            };
        }
        return this._pal;
    }
    
    startGame() {
        this.year = 1;
        this.gameState = 'playing';
        this.paused = false;
        this.yearElapsed = 0;
        this.setSpeed(1);
        this.startedAt = Date.now();
        this.startedAtMonotonic = performance.now();
        this.lastUpdateTime = performance.now();
        this.hum.start();   // has to happen on a click or browsers block it
        document.getElementById('intro')?.remove();
        this.yearTimer = setInterval(() => this.update(performance.now()), 100);
        this.endTimer = setTimeout(() => this.finishIfTimeUp(), this.gameSecs * 1000);
        this.startEventTimers();
        this.addSmallIssue();
        this.updateUI();
        this.updateTimeLeft();
        this.showYearUpdate();
        this.addResidentMessage();
    }

    setSpeed(multiplier) {
        this.speedMultiplier = multiplier;
        const button = document.getElementById('gameSpeedBtn');
        button.textContent = `${multiplier}× SPEED`;
        button.setAttribute('aria-label', `Simulation speed: ${multiplier}×`);
        button.setAttribute('aria-pressed', String(multiplier === 2));
    }

    startEventTimers() {
        clearInterval(this.residentMessageTimer);
        this.residentMessageTimer = setInterval(() => {
            if (this.finishIfTimeUp()) return;
            if (!this.paused && !this.pendingDecision && this.gameState === 'playing') {
                this.addResidentMessage();
            }
        }, this.residentMsgSecs * 1000 / this.speedMultiplier);

        clearInterval(this.smallIssueTimer);
        this.smallIssueTimer = setInterval(() => {
            if (this.finishIfTimeUp()) return;
            if (!this.paused && !this.pendingDecision && this.gameState === 'playing' && this.smallIssueIdx > 0) {
                this.addSmallIssue();
            }
        }, this.smallIssueSecs * 1000 / this.speedMultiplier);
    }

    timeLeft() {
        const wallElapsed = Date.now() - this.startedAt;
        const monotonicElapsed = performance.now() - this.startedAtMonotonic;
        return Math.max(0, this.gameSecs * 1000 - Math.max(wallElapsed, monotonicElapsed));
    }

    updateTimeLeft() {
        const seconds = Math.ceil(this.timeLeft() / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainder = String(seconds % 60).padStart(2, '0');
        document.getElementById('timeLeft').textContent = `Time left: ${minutes}:${remainder}`;
    }

    finishIfTimeUp() {
        if (this.gameState !== 'playing' || this.timeLeft() > 0) return false;
        this.updateTimeLeft();
        this.endGame(false, true);
        return true;
    }
    
    addSmallIssue() {
        // don't pile them up if the player hasn't answered yet
        if (this.activeIssues.length || this.pendingDecision || this.queuedIssues.length) return;
        // small ones loop back around, they can repeat
        const pick = this.smallIssues[this.smallIssueIdx % this.smallIssues.length];
        this.smallIssueIdx++;
        this.activeIssues.push({ ...pick });
        this.updateUI();
    }
    
    // big yearly costs only happen once per game
    once(key) {
        if (this.bigDone.has(key)) return false;
        this.bigDone.add(key);
        return true;
    }
    
    endGame(quit = false, timedOut = false) {
        this.gameState = 'over';
        this.hum.set(0);
        clearTimeout(this.endTimer);
        this.endTimer = null;
        clearInterval(this.yearTimer);
        this.yearTimer = null;
        clearInterval(this.residentMessageTimer);
        this.residentMessageTimer = null;
        clearInterval(this.smallIssueTimer);
        this.smallIssueTimer = null;
        const { improved, worse } = this.summarizeChanges();
        const items = (list, empty) => list.length
            ? `<ul>${list.map(text => `<li>${text}</li>`).join('')}</ul>`
            : `<p>${empty}</p>`;
        const modal = document.createElement('dialog');
        modal.className = 'game-over-modal';
        modal.setAttribute('aria-labelledby', 'gameOverTitle');
        modal.innerHTML = `
            <div class="game-over-content">
                <h2 id="gameOverTitle" tabindex="-1">${quit ? `🚪 You left office in Year ${this.year}` : timedOut ? `⏱️ Time is up - Year ${this.year}` : '🎮 Game Over'}</h2>
                <p>This is what changed in your pretend town. The numbers are game values, not predictions.</p>
                ${(quit || timedOut) && (this.activeIssues.length || this.queuedIssues.length) ? '<p>Unanswered issues were not counted as unresolved.</p>' : ''}
                <div class="outcome-grid">
                    <section class="outcome-card">
                        <h3>What improved</h3>
                        ${items(improved, 'No improvements compared with the start.')}
                    </section>
                    <section class="outcome-card">
                        <h3>What got worse</h3>
                        ${items(worse, 'No declines compared with the start.')}
                    </section>
                </div>
                <p class="takeaway"><strong>Takeaway:</strong> Data centers can bring jobs and tax revenue, but communities may also face costs and other impacts. The outcome depends on local decisions and agreements.</p>
                <details class="research-section">
                    <summary>Learn more: research and sources</summary>
                    <p>These sources describe real examples and broader issues. They do not predict this fictional town's results.</p>
                    <ul class="source-list">
                        ${CITY_SOURCES.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title}</a>: ${s.finding}</li>`).join('')}
                    </ul>
                </details>
                
                <div class="end-buttons">
                    <button class="restart-btn" onclick="location.reload()">Play Again</button>
                    <a class="next-btn" href="/course/using_ai_safely?module=module_3">Next Module: AI Self-Assessment →</a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('cancel', event => event.preventDefault());
        modal.showModal();
        modal.querySelector('#gameOverTitle').focus();
    }

    summarizeChanges() {
        const improved = [];
        const worse = [];
        const measures = [
            { key: 'jobs', name: 'Jobs', betterUp: true, suffix: '' },
            { key: 'happiness', name: 'Happiness', betterUp: true, suffix: '%' },
            { key: 'pollution', name: 'Pollution', betterUp: false, suffix: '%' },
            { key: 'water', name: 'Water use', betterUp: false, suffix: '%' },
            { key: 'noise', name: 'Noise', betterUp: false, suffix: '%' }
        ];
        for (const { key, name, betterUp, suffix } of measures) {
            const before = this.initialStats[key];
            const after = this.stats[key];
            if (before === after) continue;
            const list = (after > before) === betterUp ? improved : worse;
            list.push(`${name}: ${before}${suffix} → ${after}${suffix}.`);
        }
        const rates = [
            { key: 'propertyTaxRate', name: 'Property tax', unit: 'mills' },
            { key: 'electricityRate', name: 'Electricity rate', unit: '¢/kWh' },
            { key: 'sewerRate', name: 'Sewer rate', unit: '$/1,000 gal' }
        ];
        for (const { key, name, unit } of rates) {
            const change = this.stats[key] - this.initialStats[key];
            if (Math.abs(change) < 0.001) continue;
            const list = change < 0 ? improved : worse;
            list.push(`${name} ${change > 0 ? 'rose' : 'fell'} by ${Math.abs(change).toFixed(2)} ${unit}.`);
        }
        if (this.cuts.length) worse.push(`Programs cut: ${this.cuts.map(p => p.name).join(', ')}.`);
        if (this.unfixed) worse.push(`Issues left unresolved: ${this.unfixed}.`);
        return { improved, worse };
    }
    
    // what goes wrong when you say no - stats take a hit and residents start complaining
    rejectIssue(issue) {
        let kind = issue.type;
        if (issue.taxType === 'electricity') kind = 'power';
        else if (issue.taxType === 'sewer') kind = 'water';
        
        const fx = {
            power:     { happiness: -8, jobs: -10 },  // brownouts, shops close early
            water:     { happiness: -6, water: 8 },
            noise:     { happiness: -5, noise: 10 },
            pollution: { happiness: -4, pollution: 8 },
            unhappy:   { happiness: -6 }
        }[kind] || { happiness: -5 };
        
        for (const k in fx) this.stats[k] += fx[k];
        this.stats.happiness = Math.max(0, Math.min(100, this.stats.happiness));
        this.stats.pollution = Math.max(0, Math.min(100, this.stats.pollution));
        this.stats.water = Math.max(0, Math.min(100, this.stats.water));
        this.stats.noise = Math.max(0, Math.min(100, this.stats.noise));
        this.unfixed++;
        
        // first complaint shows right away, the rest trickle into the feed
        const pool = this.complaints[kind] || this.complaints.unhappy;
        const start = Math.floor(Math.random() * pool.length);
        const picks = [0, 1, 2].map(n => pool[(start + n) % pool.length]);
        this.complaintQueue.push(...picks.slice(1));
        this.pushResidentMessage(picks[0]);
    }
    
    // how much room is left before hitting the game's rate cap
    room(t) {
        const k = this.rateKey[t];
        if (!k || !this.caps[t]) return 0;
        const used = this.stats[k] - this.initialStats[k];
        return Math.max(0, Math.round((this.caps[t].max - used) * 100) / 100);
    }
    
    // the issue gets handled either way when you pay for it (tax or cut)
    fixIssue(issue) {
        if (issue.type === 'unhappy') this.stats.happiness = Math.min(100, this.stats.happiness + 5);
        if (issue.type === 'pollution') this.stats.pollution -= 15;
        if (issue.type === 'noise') this.stats.noise -= 15;
        if (issue.type === 'water') this.stats.water -= 15;
    }
    
    // how: true = raise tax, false = ignore, { cut: i } = cut program i to pay for it
    spendMoney(issue, how) {
        if (how && how.cut !== undefined && this.programs[how.cut]) {
            const p = this.programs.splice(how.cut, 1)[0];
            this.cuts.push(p);
            this.fixIssue(issue);
            // cuts hurt more than a small tax bump - people lose stuff they use every week
            this.stats.happiness -= 7;
            this.pushResidentMessage(p.msgs[0]);
            this.complaintQueue.push(...p.msgs.slice(1));
            this.stats.happiness = Math.max(0, Math.min(100, this.stats.happiness));
        } else if (how === true && this.room(issue.taxType) > 0) {
            // never go past the cap - just take what's left
            const amt = Math.min(issue.taxIncrease, this.room(issue.taxType));
            this.stats[this.rateKey[issue.taxType]] += amt;
            const per = { property: 10000, electricity: 5000, sewer: 8000 }[issue.taxType];
            this.stats.totalSpent += Math.round(amt * per);
            
            this.fixIssue(issue);
            
            // fixing it still costs people money, and they'll let you know
            this.stats.happiness -= 2;
            this.taxesRaised = (this.taxesRaised || 0) + 1;
            const pool = this.taxComplaints[issue.taxType] || this.taxComplaints.property;
            const start = Math.floor(Math.random() * pool.length);
            this.pushResidentMessage(pool[start]);
            this.complaintQueue.push(pool[(start + 1) % pool.length]);
            this.stats.happiness = Math.max(0, Math.min(100, this.stats.happiness));
        } else {
            this.rejectIssue(issue);
        }
        this.stats.pollution = Math.max(0, Math.min(100, this.stats.pollution));
        this.stats.noise = Math.max(0, Math.min(100, this.stats.noise));
        this.stats.water = Math.max(0, Math.min(100, this.stats.water));
        // Remove from active issues
        this.activeIssues = this.activeIssues.filter(i => i !== issue);
        this.updateUI();
    }
    
    updateUI() {
        document.getElementById('jobsValue').textContent = this.stats.jobs;
        for (const [type, key] of Object.entries(this.rateKey)) {
            const change = (this.stats[key] - this.initialStats[key]) / this.initialStats[key] * 100;
            const sign = change > 0 ? '+' : '';
            document.getElementById(`${type}Change`).textContent = `${sign}${change.toFixed(2)}%`;
        }
        document.getElementById('propertyTaxValue').textContent = this.stats.propertyTaxRate.toFixed(2) + ' mills';
        document.getElementById('electricityValue').textContent = this.stats.electricityRate.toFixed(2) + '¢/kWh';
        document.getElementById('sewerValue').textContent = '$' + this.stats.sewerRate.toFixed(2) + '/1,000 gal';
        document.getElementById('happinessValue').textContent = this.stats.happiness + '%';
        document.getElementById('pollutionValue').textContent = this.stats.pollution + '%';
        document.getElementById('waterValue').textContent = this.stats.water + '%';
        document.getElementById('noiseValue').textContent = this.stats.noise + '%';
        document.getElementById('timeDisplay').textContent = `Year ${this.year}`;
        
        if (!this.activeIssues.length && !this.pendingDecision && this.queuedIssues.length) {
            this.activeIssues.push(this.queuedIssues.shift());
        }

        // Show first pending issue as decision in top warning box
        if (this.activeIssues.length > 0 && !this.pendingDecision) {
            this.pendingDecision = this.activeIssues[0];
            const panel = document.getElementById('topWarning');
            if (panel) {
                document.getElementById('topWarningTitle').textContent = '⚠️ City Issue - Your Decision Needed';
                const d = this.pendingDecision;
                const left = this.room(d.taxType);
                const progs = this.programs;
                const rateName = {
                    property: 'property tax',
                    electricity: 'electricity rate',
                    sewer: 'sewer rate'
                }[d.taxType];
                const question = d.message;
                const increase = Math.min(d.taxIncrease, left).toFixed(2);
                document.getElementById('topWarningText').textContent = question;
                document.getElementById('decisionHelp').textContent = left > 0
                    ? `In this game, paying raises the ${rateName} by ${increase} ${this.caps[d.taxType].unit}. You can also cut a program or leave the issue unresolved. The clock keeps running.`
                    : `The game's ${rateName} limit is reached. Cut a program or leave the issue unresolved. The clock keeps running.`;
                document.getElementById('topWarningButtons').innerHTML = `
                    <button class="btn-warning-approve" id="topYes" ${left > 0 ? '' : 'disabled'}>${left > 0 ? `✓ Raise ${rateName}` : '✓ Limit reached'}</button>
                    ${progs.length ? `<button class="btn-warning-cut" id="topCut" aria-expanded="false" aria-controls="cutList">✂️ Cut a program instead</button>` : ''}
                    <button class="btn-warning-reject" id="topNo">✗ Leave unresolved</button>
                    <div class="cut-list" id="cutList" hidden>
                        <p>Pick a program to cut in this pretend town:</p>
                        ${progs.map((p, i) => `<button class="cut-pick" data-i="${i}">${p.name}</button>`).join('')}
                    </div>
                `;
                panel.style.display = 'block';
                document.getElementById('issueAnnouncement').textContent =
                    `City issue: ${question} Choose an action in the city issue panel.`;
                
                const done = (how, focus) => {
                    if (this.gameState !== 'playing' || this.finishIfTimeUp() || !this.pendingDecision) return;
                    let result = 'The issue was left unresolved. Residents may be affected.';
                    if (how === true) {
                        result = `The city addressed the issue, but the ${rateName} rose by ${increase} ${this.caps[d.taxType].unit}.`;
                    } else if (how && how.cut !== undefined) {
                        result = `The city addressed the issue, but cut ${progs[how.cut].name}.`;
                    }
                    this.spendMoney(this.pendingDecision, how);
                    this.decisionsMade++;
                    this.pendingDecision = null;
                    document.getElementById('topWarning').style.display = 'none';
                    const resultPanel = document.getElementById('decisionResult');
                    resultPanel.textContent = result;
                    resultPanel.hidden = false;
                    this.updateUI();
                    if (focus) resultPanel.focus();
                };
                document.getElementById('topYes').addEventListener('click', e => done(true, e.detail === 0));
                document.getElementById('topNo').addEventListener('click', e => done(false, e.detail === 0));
                if (progs.length) {
                    document.getElementById('topCut').addEventListener('click', e => {
                        const l = document.getElementById('cutList');
                        l.hidden = !l.hidden;
                        e.currentTarget.setAttribute('aria-expanded', String(!l.hidden));
                        if (!l.hidden && e.detail === 0) l.querySelector('.cut-pick').focus();
                    });
                    document.querySelectorAll('#cutList .cut-pick').forEach(b =>
                        b.addEventListener('click', e => done({ cut: +b.dataset.i }, e.detail === 0)));
                }
            }
        } else if (this.activeIssues.length === 0) {
            const panel = document.getElementById('topWarning');
            if (panel) panel.style.display = 'none';
        }
    }
    
    formatIssue(issue) {
        const map = {
            'unhappy': '😞 Low Happiness',
            'pollution': '💨 Pollution Issues',
            'noise': '🔊 Noise Pollution',
            'water': '💧 Water Shortage'
        };
        return map[issue] || issue;
    }
    
    polygon(points, color, outline = null) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
        ctx.closePath();
        if (color) {
            ctx.fillStyle = color;
            ctx.fill();
        }
        if (outline) {
            ctx.strokeStyle = outline;
            ctx.stroke();
        }
    }

    drawStreets() {
        const ctx = this.ctx;
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                this.polygon([
                    this.gridToScreen(x, y),
                    this.gridToScreen(x + 1, y),
                    this.gridToScreen(x + 1, y + 1),
                    this.gridToScreen(x, y + 1)
                ], (x + y) % 2 ? '#8bbf80' : '#98c98a');
            }
        }

        const lines = [];
        for (let i = 0; i <= this.gridSize; i++) {
            lines.push([this.gridToScreen(i, 0), this.gridToScreen(i, this.gridSize)]);
            lines.push([this.gridToScreen(0, i), this.gridToScreen(this.gridSize, i)]);
        }
        ctx.save();
        ctx.lineCap = 'butt';
        for (const [width, color, dash] of [
            [17, '#c6c5b5', []],
            [12, '#59636a', []],
            [1.5, '#f4e3a1', [5, 8]]
        ]) {
            ctx.lineWidth = width;
            ctx.strokeStyle = color;
            ctx.setLineDash(dash);
            for (const [start, end] of lines) {
                ctx.beginPath();
                ctx.moveTo(start.x, start.y);
                ctx.lineTo(end.x, end.y);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    drawBuilding(building, x, y) {
        const ctx = this.ctx;
        const { width: w, depth: d, height: h } = this.buildingShape(building);
        const base = [
            { x, y: y - d }, { x: x + w, y },
            { x, y: y + d }, { x: x - w, y }
        ];
        ctx.save();
        ctx.lineWidth = 1;

        if (building.type === 'park') {
            this.polygon(base, '#70af70', '#578e5b');
            for (const [dx, dy, size] of [[-w * 0.35, 0, 7], [w * 0.25, 2, 8]]) {
                ctx.fillStyle = '#79563b';
                ctx.fillRect(x + dx - 2, y + dy - 7, 4, 8);
                ctx.fillStyle = '#347a48';
                ctx.beginPath();
                ctx.arc(x + dx, y + dy - 12, size, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#65a75c';
                ctx.beginPath();
                ctx.arc(x + dx - 2, y + dy - 15, size * 0.6, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            const colors = {
                residential: { left: '#efd3ac', right: '#d9b48e', roof: '#b85f50', roofSide: '#994b40' },
                commercial: { left: '#b8d5dc', right: '#86aeba', roof: '#608c9a' },
                industrial: { left: '#d3b49a', right: '#b98f75', roof: '#827a72' },
                datacenter: { left: '#b8c2c9', right: '#788892', roof: '#222b32' }
            }[building.type];
            const top = base.map(p => ({ x: p.x, y: p.y - h }));
            this.polygon([base[3], base[2], top[2], top[3]], colors.left, '#52616a');
            this.polygon([base[2], base[1], top[1], top[2]], colors.right, '#52616a');

            ctx.fillStyle = building.type === 'residential' ? '#6d8390' : '#d8edf0';
            const floors = building.isDataCenter ? 3 : h > 25 ? 2 : 1;
            for (let floor = 0; floor < floors; floor++) {
                for (const side of [-1, 1]) {
                    for (const fraction of [0.35, 0.7]) {
                        const wx = x + side * w * fraction;
                        const wy = y + d * (1 - fraction) - h + 8 + floor * 10;
                        ctx.fillRect(wx - 2.5, wy, 5, 4);
                    }
                }
            }

            if (building.type === 'residential') {
                const ridgeLeft = { x: x - w / 2, y: y - d / 2 - h - 8 };
                const ridgeRight = { x: x + w / 2, y: y + d / 2 - h - 8 };
                this.polygon([top[0], top[1], ridgeRight, ridgeLeft], colors.roof, '#69453d');
                this.polygon([ridgeLeft, ridgeRight, top[2], top[3]], colors.roofSide, '#69453d');
            } else {
                this.polygon(top, colors.roof, '#52616a');
            }

            if (building.type === 'datacenter') {
                for (const dx of [-w * 0.5, w * 0.5]) {
                    this.polygon([
                        { x: x + dx, y: y - h - d * 0.2 },
                        { x: x + dx + w * 0.18, y: y - h },
                        { x: x + dx, y: y - h + d * 0.2 },
                        { x: x + dx - w * 0.18, y: y - h }
                    ], '#899aa4', '#dce4e9');
                }
                ctx.fillStyle = '#28363e';
                ctx.fillRect(x - w * 0.18 - 3, y + d * 0.82 - 10, 6, 10);
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 11px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('DC', x, y - h);
            }
        }

        if (this.selectedBuilding?.id === building.id) {
            ctx.lineWidth = 3;
            this.polygon(base, null, '#ffe16a');
        }
        if (building.issues.includes('unhappy')) {
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('😞', x + w, y - h - d);
        }
        ctx.restore();
    }

    drawDataCenterLabel() {
        const building = this.buildings.find(b => b.isDataCenter);
        if (!building) return;
        const pos = this.buildingPosition(building);
        const { height, depth } = this.buildingShape(building);
        const scale = this.view().z;
        const ctx = this.ctx;
        ctx.save();
        ctx.font = `bold ${15 / scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const width = ctx.measureText('DATA CENTER').width + 20 / scale;
        const boxHeight = 26 / scale;
        const top = pos.y - height - depth - boxHeight - 8 / scale;
        ctx.fillStyle = '#fff1b8';
        ctx.strokeStyle = '#704b00';
        ctx.lineWidth = 2 / scale;
        ctx.beginPath();
        ctx.roundRect(pos.x - width / 2, top, width, boxHeight, 5 / scale);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#332200';
        ctx.fillText('DATA CENTER', pos.x, top + boxHeight / 2);
        ctx.beginPath();
        ctx.moveTo(pos.x, top + boxHeight);
        ctx.lineTo(pos.x, pos.y - height - depth);
        ctx.stroke();
        ctx.restore();
    }
    
    animate(timestamp = performance.now()) {
        const elapsed = this.lastFrameTime === null ? 0 : Math.min((timestamp - this.lastFrameTime) / 1000, 0.1);
        this.lastFrameTime = timestamp;
        if (!this.paused && !this.pendingDecision && this.gameState === 'playing') {
            this.messageClock += elapsed * 1000 * this.speedMultiplier;
            this.updateWalkers(elapsed * this.speedMultiplier);
        }

        // Clear canvas with gradient
        const p = this.pal();
        const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        grad.addColorStop(0, p.top);
        grad.addColorStop(1, p.bot);
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.gameState === 'intro') {
            // Draw intro screen
            this.drawIntroScreen();
        } else {
            // zoom the whole map to fill the canvas - big + readable for everyone
            const v = this.view();
            this.ctx.save();
            this.ctx.setTransform(v.z, 0, 0, v.z, v.ox, v.oy);
            
            this.drawStreets();
            const city = [
                ...this.buildings.map(building => ({
                    building, pos: this.buildingPosition(building)
                })),
                ...this.walkers.map(walker => ({
                    walker, pos: this.walkerPosition(walker)
                }))
            ];
            city.sort((a, b) => a.pos.y - b.pos.y);
            for (const item of city) {
                if (item.building) this.drawBuilding(item.building, item.pos.x, item.pos.y);
                else this.drawWalker(item.walker);
            }
            this.drawDataCenterLabel();
            
            // bubbles go on top of everything
            this.drawBubbles();
            this.ctx.restore();
        }
        
        requestAnimationFrame(time => this.animate(time));
    }
    
    drawIntroScreen() {
        // the words live in the #intro HTML card now - just dim the background
        this.ctx.fillStyle = this.pal().shade;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// Init
let sim;
document.addEventListener('DOMContentLoaded', () => {
    sim = new CitySkylinesSim('cityCanvas');
    
    const btn = document.getElementById('speedBtn');
    const gameSpeedBtn = document.getElementById('gameSpeedBtn');
    const quit = document.getElementById('quitBtn');
    // big PLAY under the instructions starts it, top button is just pause after that
    document.getElementById('introPlay').addEventListener('click', e => {
        sim.startGame();
        gameSpeedBtn.style.display = btn.style.display = quit.style.display = '';
        if (e.detail === 0) document.getElementById('topWarningTitle').focus();
    });
    gameSpeedBtn.addEventListener('click', () => {
        if (sim.gameState !== 'playing' || sim.finishIfTimeUp()) return;
        sim.setSpeed(sim.speedMultiplier === 1 ? 2 : 1);
        sim.startEventTimers();
    });
    quit.addEventListener('click', () => {
        if (sim.gameState !== 'playing') return;
        if (sim.finishIfTimeUp()) return;
        if (!confirm('Quit the game? You\'ll see how your city did so far.')) return;
        if (sim.finishIfTimeUp()) return;
        btn.style.display = quit.style.display = 'none';
        sim.endGame(true);
    });
    btn.addEventListener('click', (e) => {
        if (sim.gameState !== 'playing' || sim.finishIfTimeUp()) return;
        sim.paused = !sim.paused;
        e.target.textContent = sim.paused ? '▶ PLAY' : '⏸ PAUSE';
        e.target.classList.toggle('paused');
    });

    const mute = document.getElementById('muteBtn');
    const muteLbl = () => mute.textContent = sim.hum.muted ? '🔇 Sound off' : '🔊 Sound on';
    muteLbl();
    mute.addEventListener('click', () => { sim.hum.toggle(); muteLbl(); });
    
    // Decision button handlers
    const chooseYes = document.getElementById('choiceYes');
    const chooseNo = document.getElementById('choiceNo');
    
    if (chooseYes) {
        chooseYes.addEventListener('click', () => {
            if (sim.gameState !== 'playing' || sim.finishIfTimeUp()) return;
            if (sim.pendingDecision) {
                sim.spendMoney(sim.pendingDecision, true);
                sim.pendingDecision = null;
                document.getElementById('decisionPanel').style.display = 'none';
            }
        });
    }
    
    if (chooseNo) {
        chooseNo.addEventListener('click', () => {
            if (sim.gameState !== 'playing' || sim.finishIfTimeUp()) return;
            if (sim.pendingDecision) {
                sim.spendMoney(sim.pendingDecision, false);
                sim.pendingDecision = null;
                document.getElementById('decisionPanel').style.display = 'none';
            }
        });
    }
});
