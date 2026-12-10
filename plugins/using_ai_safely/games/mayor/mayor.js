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
        
        // Initial stats to track changes - York County, ME averages (see york* sources)
        this.initialStats = {
            jobs: 450,
            happiness: 100,
            pollution: 12,
            propertyTaxRate: 11.08,
            electricityRate: 27.41,
            sewerRate: 9.79
        };
        
        // City stats - a typical York County, ME town
        this.stats = {
            jobs: 450,
            totalSpent: 0,  // Track total spending instead of remaining budget
            budgetAuthority: 2800000,  // $2.8M annual authority for major projects
            happiness: 100,
            pollution: 12,
            water: 45,
            noise: 25,
            propertyTaxRate: 11.08, // mills - avg of all 29 York County towns (MRS 2025)
            electricityRate: 27.41, // cents per kWh - Central Maine Power (EIA)
            sewerRate: 9.79         // $ per 1000 gal - avg of Sanford & Biddeford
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
        // every issue points at real sources here - all of them get listed on the game over screen
        // $ in messages = real events. tax bumps are slices of the real-world caps below
        this.sources = {
            yorkmrs: { name: 'Maine Revenue Services, 2025 Municipal Valuation Return Summary', url: 'https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/2025%20MVR%20statistical%20summary.pdf',
                   finding: 'York County town tax rates run 6.46 (Wells) to 17.10 mills (Sanford); average of all 29 towns = 11.08 mills.' },
            yorkcmp: { name: 'EIA data via StatNorth (2026)', url: 'https://energy.statnorth.us/electricity/me',
                   finding: 'Central Maine Power (serves York County): 27.41¢/kWh. Avg Maine home uses 533 kWh/mo.' },
            yorksan: { name: 'Sanford Sewerage District rates', url: 'https://www.sanfordsewerage.org/rates/',
                   finding: '$8.20 per 100 cu ft (= $10.96 per 1,000 gal); a 3-person home uses ~1,600 cu ft a quarter (~4,000 gal/mo).' },
            yorkbid: { name: 'Utility-Rates.com, Biddeford (2026)', url: 'https://utility-rates.com/maine/biddeford',
                   finding: 'Biddeford sewer: $8.61 per 1,000 gal.' },
            yorkhome: { name: 'Data USA / Census ACS, York County ME (2024)', url: 'https://datausa.io/profile/geo/york-county-me',
                   finding: 'Median home value $395,700; median household income $88,333.' },
            eia: { name: 'U.S. EIA Electric Power Monthly, Table 5.6.B (2026)', url: 'https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_06_b',
                   finding: 'Home power prices Jan-Aug 2026 vs 2025 in data center states: VA 15.00 to 16.95¢, OH 16.64 to 18.81¢, MD +12.6%.' },
            imm26: { name: 'PJM Market Monitor (2026)', url: 'https://www.monitoringanalytics.com/reports/presentations/2026/IMM_MC_Market_Monitor_Report_20260728.pdf',
                   finding: 'Data center load added $11.11/MWh (~1.1¢/kWh) to wholesale power in early 2026.' },
            vascc: { name: 'Virginia State Corporation Commission (2025)', url: 'https://scc.virginia.gov/about-the-scc/newsreleases/release/scc-issues-order-on-dev-biennial-review-2025/scc-rules-in-dev-biennial-review-case.html',
                   finding: 'Dominion order: typical home bill +$11.24/mo in 2026, +$2.36 more in 2027.' },
            columbus: { name: 'E&E News (2026)', url: 'https://www.eenews.net/articles/thirsty-data-centers-fuel-local-angst-over-water-infrastructure/',
                   finding: 'Columbus, OH raised water 18% and sewer 8% in 2026; residents blame data centers, experts say the link is unclear.' },
            eagle: { name: 'Yahoo News (2026)', url: 'https://ca.news.yahoo.com/utah-towns-183-property-tax-231900676.html',
                   finding: 'Eagle Mountain, UT gave Meta & QTS tax breaks, then raised its city levy ~0.37 mills (+$99/yr per home), first hike in 15 yrs.' },
            loudounrate: { name: 'Loudoun County VA Budget', url: 'https://www.loudoun.gov/6409/Tax-Revenues-County-Budget',
                   finding: 'Other side: fully-taxed data centers helped Loudoun CUT its rate from $1.145 to $0.805 per $100 (2016-2026).' },
            gjfga: { name: 'Good Jobs First, Georgia audit (2025)', url: 'https://goodjobsfirst.org/clouded-judgment-data-center-subsidies-dont-add-up/',
                   finding: 'Georgia lost $433M net in one year to its data center tax break - enough for ~8,000 public jobs.' },
            ferguson: { name: 'St. Louis Public Radio (2026)', url: 'https://www.stlpr.org/economy-business/2026-09-10/ferguson-tax-break-plan-data-center-emerson-redevelopment',
                   finding: 'Ferguson, MO cut 12 city jobs to save $2.2M while weighing a data center tax break; schools fear a $71M loss.' },
            biddmuni: { name: 'City of Biddeford FY26 Budget - Municipal Services (2025)', url: 'https://www.biddefordmaine.org/DocumentCenter/View/14366/21128---Municipal-Services',
                   finding: 'City funds McArthur Library $1M, Teen Center $80K, City Theater $36,750, Bon Appetit meals $24K, Historical Society $7,500 & more. Council cut Seeds of Hope to $0.' },
            biddadmin: { name: 'City of Biddeford FY26 Budget - General Administration (2025)', url: 'https://www.biddefordmaine.org/DocumentCenter/View/14359/21111---General-Administration',
                   finding: 'City pays $280,000/yr in BSOOB Transit (ShuttleBus) dues.' },
            biddga: { name: 'City of Biddeford FY26 Budget - Health & Welfare (2025)', url: 'https://www.biddefordmaine.org/DocumentCenter/View/14364/21125---Health-and-Welfare',
                   finding: 'General Assistance food/grocery vouchers: $60,000/yr.' },
            pjm: { name: 'PJM 2025/26 Capacity Auction Report (2024)', url: 'https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2025-2026/2025-2026-base-residual-auction-report.ashx',
                   finding: 'Price jumped $28.92 to $269.92/MW-day; $14.7B cost to customers.' },
            imm: { name: 'PJM Market Monitor (2025)', url: 'https://www.monitoringanalytics.com/reports/reports/2025/IMM_Analysis_of_the_20252026_RPM_Base_Residual_Auction_Part_G_20250603_Revised.pdf',
                   finding: 'Data center load added $9.33B to that auction.' },
            ucs: { name: 'Union of Concerned Scientists (2025)', url: 'https://www.ucs.org/about/news/billions-dollars-unreported-data-center-costs-pjm',
                   finding: '$4.3B of 2024 data center hookups in 7 states; 95%+ paid by ratepayers.' },
            opc: { name: 'Maryland Office of People\'s Counsel', url: 'https://opc.maryland.gov/Consumer-Learning/Data-Centers',
                   finding: '~$2B data center transmission costs assigned to MD customers.' },
            mdback: { name: 'Mintz AG Watch, Maryland (2026)', url: 'https://www.mintz.com/sites/default/files/media/documents/2026-10-05/AG-Watch-How-Maryland-Is-Meeting-The-Data-Center-Age_Erek-L.-Barron.pdf',
                   finding: 'MD advocate: grid backstop deal could add up to $562M to bills over 15 yrs.' },
            eenews: { name: 'E&E News / POLITICO (2026)', url: 'https://www.eenews.net/articles/virginia-mulls-shifting-major-grid-costs-to-data-centers/',
                   finding: '$2.8B of Dominion power lines since 2021 tied to specific data centers.' },
            georgia: { name: 'AP via Yahoo Finance (2025)', url: 'https://finance.yahoo.com/news/georgia-regulators-approve-huge-electric-195440703.html',
                   finding: 'Georgia approved $16.3B data-center-driven buildout; customers may pay $50-60B.' },
            scc: { name: 'Inside Climate News (2026)', url: 'https://insideclimatenews.org/news/07012026/virginia-regulators-approve-new-dominion-rates/',
                   finding: 'VA approved Dominion hike: +$16/mo per home; $1.2B ask cut to $775.6M.' },
            vamerc: { name: 'Virginia Mercury (2026)', url: 'https://virginiamercury.com/2026/02/10/bill-would-put-more-energy-costs-on-data-centers-slash-residential-customerss-rates/',
                   finding: 'Shifting costs to data centers would cut home bills ~$5.52/mo.' },
            harvard: { name: 'Harvard Electricity Law Initiative (2025)', url: 'https://eelp.law.harvard.edu/extracting-profits-from-the-public-how-utility-ratepayers-are-paying-for-big-techs-power/',
                   finding: 'Rate structures & secret contracts can shift Big Tech power costs to others.' },
            jlarc: { name: 'Virginia JLARC (2024)', url: 'https://jlarc.virginia.gov/pdfs/reports/Rpt598.pdf',
                   finding: 'Typical data center: ~50 full-time jobs, saves $9-15.5M in sales tax.' },
            gjf: { name: 'Good Jobs First (2025)', url: 'https://goodjobsfirst.org/cloudy-with-a-loss-of-spending-control-how-data-centers-are-endangering-state-budgets/',
                   finding: 'Texas data center tax break estimate went from $130M to $1B.' },
            ohio: { name: 'WOSU / Signal Ohio (2026)', url: 'https://www.wosu.org/politics-government/2026-05-21/ohio-data-center-tax-break-cost-1-4-billion-more-than-expected-in-2025',
                   finding: 'Ohio data center tax break cost $1.57B in 2025.' },
            dalles: { name: 'AP via KNKX (2022)', url: 'https://www.knkx.org/business/2022-12-20/oregon-city-drops-fight-to-keep-google-water-use-private',
                   finding: 'Google data centers in The Dalles, OR used 274.5M gal of water in 2021.' },
            dalles28: { name: 'Southern Oregon Business Journal (2025)', url: 'https://southernoregonbusiness.com/google-advances-commitment-to-the-dalles-launching-sustainable-water-storage-system/',
                   finding: 'The Dalles water system needed a $28M upgrade (Google paid).' },
            loudoun: { name: 'Loudoun County VA', url: 'https://www.loudoun.gov/6405/Noise-Air-Quality-Concerns',
                   finding: 'Noise is a top complaint; 55 dBA limit at homes; generators tested weekly.' },
            vanoise: { name: 'Virginia DEQ bid via HigherGov (2026)', url: 'https://www.highergov.com/sl/contract-opportunity/va-data-center-noise-regulation-study-servi-75360980/',
                   finding: 'State data center noise study: $250K-$900K.' },
            deq: { name: 'Virginia DEQ (2026)', url: 'https://www.deq.virginia.gov/news-info/shortcuts/permits/air/issued-air-permits-for-data-centers',
                   finding: 'Data center diesel generators now need Tier 4-level controls.' },
            memphis: { name: 'Local Memphis (2025)', url: 'https://www.localmemphis.com/article/news/local/health-department-approves-permit-for-15-new-xai-gas-turbines/522-02036179-3438-4fd6-8f4d-b84b515346f5',
                   finding: 'Neighbors put up $250K for air monitors near xAI\'s turbines.' },
            korea: { name: 'The Straits Times (2025)', url: 'https://www.straitstimes.com/asia/east-asia/south-korea-data-centre-fires-ripple-effects-felt-nationwide',
                   finding: 'Battery fire at a S. Korean gov\'t data center hit services nationwide.' },
            swatara: { name: 'Fire Apparatus Magazine (2026)', url: 'https://www.fireapparatusmagazine.com/fire-apparatus/pa-township-data-center-agreement-funds-fire-stations-apparatus/',
                   finding: 'Swatara Twp, PA deal: $8M fire trucks, $3M training center (developer paid).' },
            roads: { name: 'Montana Free Press (2026)', url: 'https://montanafreepress.org/2026/10/27/yellowstone-county-signs-deal-for-data-center-developer-to-pay-road-costs/',
                   finding: 'Yellowstone County made a developer post a $250K road bond.' },
            sullivan: { name: 'Inside INdiana Business (2026)', url: 'https://www.insideindianabusiness.com/articles/road-funding-agreements-detailed-for-65-billion-sullivan-county-project',
                   finding: 'Sullivan County, IN: $250K+ for road review, $500K/mile bond.' },
            palm: { name: 'WPBF (2026)', url: 'https://www.wpbf.com/article/palm-beach-county-data-center-consultant-options/74219852',
                   finding: 'Palm Beach County weighed a $199,900 data center rules consultant.' },
            apa: { name: 'American Planning Association (2026)', url: 'https://www.planning.org/planning/2026/oct/feeding-the-beast-behind-the-ai/',
                   finding: 'Oklahoma City planners overwhelmed by data center applications.' }
        };
        
        // smaller costs between the yearly ones (these can repeat)
        this.smallIssueIdx = 0;
        this.bigDone = new Set();
        this.unfixed = 0;
        this.complaintQueue = [];
        
        // all your tax bumps added up can't go past these over 5 yrs
        // numbers come from real cases, not made up - see src + why
        this.rateKey = { property: 'propertyTaxRate', electricity: 'electricityRate', sewer: 'sewerRate' };
        this.caps = {
            electricity: { max: 1.5, unit: '¢/kWh', src: ['eia', 'imm26', 'vascc', 'yorkcmp'],
                why: 'Home power in data center states rose ~2¢ in one year (EIA). Data centers added ~1.1¢ wholesale (Market Monitor). Cap: 1.5¢ (~5% of CMP\'s 27.41¢, ~$8/mo for a 533 kWh York County home).' },
            property: { max: 0.5, unit: 'mills', src: ['eagle', 'loudounrate', 'yorkmrs', 'yorkhome'],
                why: 'Eagle Mountain, UT went up 0.37 mills after DC tax breaks. Loudoun, VA went DOWN when DCs paid full tax. Cap: 0.5 mills (~$198/yr on York County\'s $395,700 median home).' },
            sewer: { max: 0.4, unit: '$/1000 gal', src: ['columbus', 'yorksan', 'yorkbid'],
                why: 'Columbus, OH sewer +8% in 2026, but the data center share is unclear - so about half that. Cap: $0.40 (~4% of the $9.79 local avg, ~$1.60/mo per home).' }
        };
        
        // the other way out - keep taxes flat by cutting something people use
        // these are real things Biddeford pays for - $ = FY26 city budget (amt), see bidd* sources
        // real basis for cutting: Ferguson MO cut 12 city jobs, Biddeford's council zeroed Seeds of Hope in FY26
        this.cuts = [];
        this.programs = [
            { name: 'Library hours', amt: 1000000, src: 'biddmuni', msgs: [
                { emoji: '📚', text: '"They cut library hours. That was the only place I could get help with my computer." - Senior', type: 'complaint' },
                { emoji: '🧒', text: '"No more after-school reading time at the library. Where do the kids go now?" - Parent', type: 'complaint' }
            ]},
            { name: 'Public bus routes', amt: 280000, src: 'biddadmin', msgs: [
                { emoji: '🚌', text: '"They cut my bus route. How am I supposed to get to the doctor?" - Senior', type: 'health' },
                { emoji: '🛒', text: '"Half my workers ride the bus. Now they can\'t get here on time." - Shop owner', type: 'warning' }
            ]},
            { name: 'Teen center', amt: 80000, src: 'biddmuni', msgs: [
                { emoji: '🏀', text: '"The teen center was where my son went after school. Now he\'s home alone." - Parent', type: 'complaint' },
                { emoji: '🧑', text: '"That place got me through high school. Now there\'s nowhere to go." - Teen', type: 'complaint' }
            ]},
            { name: 'Food assistance', amt: 60000, src: 'biddga', msgs: [
                { emoji: '🛒', text: '"The city food vouchers got my family through the month. Now what?" - Resident', type: 'health' },
                { emoji: '🥫', text: '"The pantries can\'t keep up since the city stopped its food help." - Volunteer', type: 'warning' }
            ]},
            { name: 'Community theater', amt: 36750, src: 'biddmuni', msgs: [
                { emoji: '🎭', text: '"The community theater cancelled the spring show. Downtown was empty that weekend." - Restaurant owner', type: 'complaint' },
                { emoji: '🎟️', text: '"Ticket prices went way up after the city pulled its money." - Resident', type: 'complaint' }
            ]},
            { name: 'Community meals', amt: 24000, src: 'biddmuni', msgs: [
                { emoji: '🍲', text: '"No more community dinners. Some nights that was my only hot meal." - Retiree', type: 'health' },
                { emoji: '👵', text: '"Mom went to those dinners to see people. Now she just sits home." - Caregiver', type: 'complaint' }
            ]},
            { name: 'Community garden', amt: 17871, src: 'biddmuni', msgs: [
                { emoji: '🥕', text: '"I grew half my vegetables at the community garden. Not anymore." - Senior', type: 'complaint' },
                { emoji: '🌱', text: '"The garden was how I met my neighbors. Sad to see it go." - Resident', type: 'complaint' }
            ]},
            { name: 'Heritage festival', amt: 15000, src: 'biddmuni', msgs: [
                { emoji: '🎪', text: '"That festival was our Franco-American heritage. Now it\'s cut to save a few bucks?" - Resident', type: 'complaint' },
                { emoji: '🏪', text: '"Festival weekend was my best sales of the year." - Shop owner', type: 'warning' }
            ]},
            { name: 'Senior support services', amt: 8500, src: 'biddmuni', msgs: [
                { emoji: '👴', text: '"That senior program helped me find rides and grab bars for my tub. Who do I call now?" - Senior', type: 'health' },
                { emoji: '📞', text: '"My dad lives alone. That program checked on folks like him." - Daughter', type: 'complaint' }
            ]},
            { name: 'Historical society', amt: 7500, src: 'biddmuni', msgs: [
                { emoji: '🏛️', text: '"The historical society closed its archive. Our town\'s history sits in boxes." - Volunteer', type: 'complaint' },
                { emoji: '📜', text: '"I was tracing my family back to the mills. Now I can\'t get in." - Retiree', type: 'complaint' }
            ]},
            { name: 'Domestic violence help', amt: 6766, src: 'biddmuni', msgs: [
                { emoji: '🆘', text: '"That program helped me get out safely. Cutting it puts people at risk." - Resident', type: 'health' },
                { emoji: '🚓', text: '"Fewer advocates means more calls land on us." - Police officer', type: 'warning' }
            ]},
            { name: 'Household goods pantry', amt: 4500, src: 'biddmuni', msgs: [
                { emoji: '🧻', text: '"The pantry gave us diapers and soap. SNAP doesn\'t cover those." - Parent', type: 'health' },
                { emoji: '🧼', text: '"We\'re turning families away now that the city money is gone." - Volunteer', type: 'warning' }
            ]},
            { name: 'History museum', amt: 2625, src: 'biddmuni', msgs: [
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
        // York County: ~$40/yr per 0.1 mill on the $395,700 median home. power: ~$0.53/mo per 0.1¢ at 533 kWh/mo. sewer: ~4,000 gal/mo
        this.smallIssues = [
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.04, src: ['sullivan', 'roads'],
              message: `Should the city repair roads damaged by data center trucks? Paying through property tax would add up to 0.04 mills (about $16 a year per home).`,
              story: `In Sullivan County, Indiana, a developer agreed to pay more than $250,000 for road reviews and provide a $500,000-per-mile road bond. Our city's deal did not include that.` },
            { type: 'pollution', taxType: 'property', taxIncrease: 0.03, src: ['memphis', 'deq'],
              message: `Should the city monitor the air near the data center's backup generators? Paying through property tax would add up to 0.03 mills (about $12 a year per home).`,
              story: `In Memphis, neighbors raised $250,000 for their own air monitors.` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.15, src: ['pjm', 'imm', 'imm26'],
              message: `Should the city pay to keep enough power available for the data center? Paying through electricity rates would add up to 0.15 cents per kWh (about 80 cents a month per home).`,
              story: `Grid capacity prices rose from $28.92 to $269.92 per megawatt-day, and data centers accounted for $9.3 billion of the increase.` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1, src: ['ucs', 'opc'],
              message: `Should the city help pay for new power lines serving the data center? Paying through electricity rates would add up to 0.1 cents per kWh (about 53 cents a month per home).`,
              story: `In 2024, regular customers were assigned more than 95% of $4.3 billion in power hookup costs.` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.05, src: ['korea', 'swatara'],
              message: `Should the city buy fire equipment for a possible data center battery fire? Paying through property tax would add up to 0.05 mills (about $20 a year per home).`,
              story: `A battery fire in South Korea in 2025 showed the risk. Swatara Township, Pennsylvania, received $8 million in fire trucks as part of its deal; our city received none.` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.04, src: ['gjf', 'gjfga'],
              message: `Should the city provide more money to its underfunded schools? Paying through property tax would add up to 0.04 mills (about $16 a year per home).`,
              story: `Texas initially expected a data center tax break to cost $130 million, but the cost reached $1 billion. In our city, school costs are rising while the data center brings in less tax revenue.` },
            { type: 'water', taxType: 'sewer', taxIncrease: 0.05, src: ['columbus'],
              message: `Should the city upgrade its strained sewer pumps? Paying through sewer rates would add up to 5 cents per 1,000 gallons (about 20 cents a month per home).`,
              story: `Columbus, Ohio, raised sewer rates by 8% in 2026. Some residents blamed data centers, though experts said the link was unclear.` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.03, src: ['palm', 'apa'],
              message: `Should the city hire help to review data center applications? Paying through property tax would add up to 0.03 mills (about $12 a year per home).`,
              story: `Palm Beach County estimated that a consultant would cost $199,900. Our planning office is also swamped with applications.` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.02, src: ['scc', 'harvard'],
              message: `Should the city hire an expert to review the utility's proposed rate increase? Paying through property tax would add up to 0.02 mills (about $8 a year per home).`,
              story: `In Virginia, a review reduced Dominion's requested $1.2 billion rate increase to $775.6 million. Our utility also wants a rate increase for data center growth.` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1, src: ['vamerc'],
              message: `Should the city help cover power grid costs caused by the data center? Paying through electricity rates would add up to 0.1 cents per kWh (about 53 cents a month per home).`,
              story: `A Virginia proposal estimated that shifting more energy costs to data centers could lower home bills by about $5.52 a month.` }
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
        // Simulate city changes each year
        // sources for all of this live in this.sources (constructor)
        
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
            this.stats.jobs += 15; // DC jobs (JLARC: ~50 full-time per typical data center)
            // most DC jobs are construction (JLARC ~80%), so they fade after year 1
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
                            src: ['vanoise', 'loudoun'],
                            message: `Should the city study the data center's noise and build barriers to help neighbors sleep? Paying through property tax would add up to 0.08 mills (about $32 a year per home).`,
                            story: `Virginia estimated that studying data center noise would cost $250,000 to $900,000. In our city, neighbors say the hum keeps them awake.`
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
                            src: ['vascc', 'scc'],
                            message: `Should the city pay to keep enough power available as the data center uses more electricity? Paying through electricity rates would add up to 0.4 cents per kWh (about $2.13 a month per home).`,
                            story: `Virginia regulators approved a Dominion rate increase of $11.24 a month for a typical home in 2026.`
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
                            src: ['eagle', 'ohio'],
                            message: `Should the city cover the shortfall as the data center's tax burden falls? Paying through property tax would add up to 0.15 mills (about $59 a year per home).`,
                            story: `Eagle Mountain, Utah, gave data centers tax breaks and later raised its city property tax by about 0.37 mills, or $99 a year per home.`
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
                            src: ['mdback', 'harvard'],
                            message: `Should the city help pay the data center's power grid costs? Paying through electricity rates would add up to 0.3 cents per kWh (about $1.60 a month per home).`,
                            story: `Maryland's consumer advocate said a data center grid deal could add up to $562 million to bills over 15 years. Our city is also asking businesses to contribute.`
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
                            src: ['dalles', 'dalles28', 'columbus'],
                            message: `Should the city upgrade its water system to support the data center? Paying through sewer rates would add up to 25 cents per 1,000 gallons (about $1 a month per home).`,
                            story: `Google's data centers in The Dalles, Oregon, used 274.5 million gallons of water in one year. The city's water system needed a $28 million upgrade, which Google paid for.`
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
                            src: ['georgia'],
                            message: `Should the city help pay for expanded power infrastructure for the data center? Paying through electricity rates would add up to 0.2 cents per kWh (about $1.07 a month per home).`,
                            story: `Georgia approved a $16.3 billion power buildout driven by data centers; customers may pay $50 billion to $60 billion.`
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
                            src: ['eenews'],
                            message: `Should the city help pay for power lines serving the data center? Paying through electricity rates would add up to 0.2 cents per kWh (about $1.07 a month per home).`,
                            story: `In Virginia, $2.8 billion of power lines built since 2021 were tied to specific data centers. In our city, factories are also being asked to pay.`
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
                            src: ['ucs'],
                            message: `Should the city help pay for the data center's new power lines? Paying through electricity rates would add up to 0.2 cents per kWh (about $1.07 a month per home).`,
                            story: `In 2024, ratepayers were assigned more than 95% of $4.3 billion in data center hookup costs.`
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
                        src: ['jlarc'],
                        message: `Should the city fund job retraining as data center construction crews leave? Paying through property tax would add up to 0.06 mills (about $24 a year per home).`,
                        story: `A Virginia study found that a typical data center keeps about 50 full-time jobs and saves $9 million to $15.5 million in sales tax.`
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
            this.yearElapsed += elapsed;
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
        // only 5 bubbles on the map at once, oldest goes first
        if (this.publicMessages.length > 5) this.publicMessages.shift();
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
        this.startedAt = Date.now();
        this.startedAtMonotonic = performance.now();
        this.lastUpdateTime = performance.now();
        this.hum.start();   // has to happen on a click or browsers block it
        document.getElementById('intro')?.remove();
        this.yearTimer = setInterval(() => this.update(performance.now()), 100);
        this.endTimer = setTimeout(() => this.finishIfTimeUp(), this.gameSecs * 1000);
        this.residentMessageTimer = setInterval(() => {
            if (this.finishIfTimeUp()) return;
            if (!this.paused && !this.pendingDecision && this.gameState === 'playing') {
                this.addResidentMessage();
            }
        }, this.residentMsgSecs * 1000);
        this.smallIssueTimer = setInterval(() => {
            if (this.finishIfTimeUp()) return;
            if (!this.paused && !this.pendingDecision && this.gameState === 'playing' && this.smallIssueIdx > 0) {
                this.addSmallIssue();
            }
        }, this.smallIssueSecs * 1000);
        this.addSmallIssue();
        this.updateUI();
        this.updateTimeLeft();
        this.showYearUpdate();
        this.addResidentMessage();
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
        const score = Math.round((this.stats.happiness * 0.4 + (100 - this.stats.pollution) * 0.3 + (100 - this.stats.noise) * 0.2) / 0.9);
        
        // Calculate changes from start (absolute and percentage)
        const happinessChange = this.stats.happiness - this.initialStats.happiness;
        const pollutionChange = this.stats.pollution - this.initialStats.pollution;
        const pollutionPercent = ((this.stats.pollution - this.initialStats.pollution) / this.initialStats.pollution * 100).toFixed(1);
        
        const jobsChange = this.stats.jobs - this.initialStats.jobs;
        const jobsPercent = ((this.stats.jobs - this.initialStats.jobs) / this.initialStats.jobs * 100).toFixed(1);
        
        const propertyTaxChange = this.stats.propertyTaxRate - this.initialStats.propertyTaxRate;
        const propertyTaxPercent = ((this.stats.propertyTaxRate - this.initialStats.propertyTaxRate) / this.initialStats.propertyTaxRate * 100).toFixed(1);
        
        const electricityChange = this.stats.electricityRate - this.initialStats.electricityRate;
        const electricityPercent = ((this.stats.electricityRate - this.initialStats.electricityRate) / this.initialStats.electricityRate * 100).toFixed(1);
        
        const sewerChange = this.stats.sewerRate - this.initialStats.sewerRate;
        const sewerPercent = ((this.stats.sewerRate - this.initialStats.sewerRate) / this.initialStats.sewerRate * 100).toFixed(1);
        
        // Show custom end game modal
        const modal = document.createElement('div');
        modal.className = 'game-over-modal';
        modal.innerHTML = `
            <div class="game-over-content">
                <h2>${quit ? `🚪 You left office in Year ${this.year}` : timedOut ? `⏱️ Time is up - Year ${this.year}` : '🎮 Game Over'}</h2>
                ${timedOut && this.activeIssues.length ? '<p>Unanswered issues were not counted as ignored.</p>' : ''}
                <div class="score-display">
                    <div class="final-score">Score: <span>${score}</span>/100</div>
                </div>
                
                <div class="game-over-body">
                <div class="stats-summary">
                    <div class="stat-line">
                        <span>😊 Happiness</span>
                        <span class="value">${this.stats.happiness}% <small style="color: ${happinessChange < 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${happinessChange > 0 ? '+' : ''}${happinessChange} points)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>🌍 Pollution</span>
                        <span class="value">${this.stats.pollution}% <small style="color: ${pollutionChange > 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${pollutionChange > 0 ? '+' : ''}${pollutionChange}% / ${pollutionPercent > 0 ? '+' : ''}${pollutionPercent}%)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>💼 Jobs</span>
                        <span class="value">${this.stats.jobs} <small style="color: ${jobsChange < 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${jobsChange > 0 ? '+' : ''}${jobsChange} / ${jobsPercent > 0 ? '+' : ''}${jobsPercent}%)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>🏘️ Property Tax</span>
                        <span class="value">${this.stats.propertyTaxRate.toFixed(2)} m <small style="color: ${propertyTaxChange > 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${propertyTaxChange > 0 ? '+' : ''}${propertyTaxChange.toFixed(2)} m / ${propertyTaxPercent > 0 ? '+' : ''}${propertyTaxPercent}%)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>⚡ Electricity Rate</span>
                        <span class="value">${this.stats.electricityRate.toFixed(2)}¢ <small style="color: ${electricityChange > 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${electricityChange > 0 ? '+' : ''}${electricityChange.toFixed(2)}¢ / ${electricityPercent > 0 ? '+' : ''}${electricityPercent}%)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>💧 Sewer Rate</span>
                        <span class="value">$${this.stats.sewerRate.toFixed(2)} <small style="color: ${sewerChange > 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${sewerChange > 0 ? '+' : ''}$${sewerChange.toFixed(2)} / ${sewerPercent > 0 ? '+' : ''}${sewerPercent}%)</small></span>
                    </div>
                    <div class="stat-line">
                        <span>✅ Taxes Raised</span>
                        <span class="value">${this.taxesRaised || 0}</span>
                    </div>
                    <div class="stat-line">
                        <span>✂️ Programs Cut</span>
                        <span class="value">${this.cuts.length ? this.cuts.map(p => p.name).join(', ') + ` ($${this.cuts.reduce((s, p) => s + p.amt, 0).toLocaleString()}/yr)` : 'None'}</span>
                    </div>
                    <div class="stat-line">
                        <span>🚫 Issues Ignored</span>
                        <span class="value">${this.unfixed}</span>
                    </div>
                </div>
                
                <div class="research-section">
                    <h4>📏 Tax limits (from real cases)</h4>
                    <ul class="source-list">
                        ${Object.entries(this.caps).map(([t, c]) => {
                            const used = this.stats[this.rateKey[t]] - this.initialStats[this.rateKey[t]];
                            return `<li><strong>${t[0].toUpperCase() + t.slice(1)}:</strong> used ${used.toFixed(2)} of ${c.max} ${c.unit}. ${c.why}</li>`;
                        }).join('')}
                    </ul>
                </div>
                
                <div class="research-section">
                    <h4>📚 Sources (every issue in the game comes from these)</h4>
                    <ul class="source-list">
                        ${Object.values(this.sources).map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a> ${s.finding}</li>`).join('')}
                    </ul>
                    <p class="source-note">$ figures are real events. Each tax bump is a slice of the real-world limits above. Not every town sees rises: Loudoun, VA cut taxes because its data centers pay full tax.</p>
                </div>
                </div>
                
                <div class="end-buttons">
                    <button class="restart-btn" onclick="location.reload()">Play Again</button>
                    <a class="next-btn" href="/course/using_ai_safely?module=module_3">Next Module: AI Self-Assessment →</a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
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
    
    // how much tax room is left before hitting the real-world cap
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
        document.getElementById('propertyTaxValue').textContent = this.stats.propertyTaxRate.toFixed(2) + ' m';
        document.getElementById('electricityValue').textContent = this.stats.electricityRate.toFixed(2) + '¢';
        document.getElementById('sewerValue').textContent = '$' + this.stats.sewerRate.toFixed(2);
        document.getElementById('happinessValue').textContent = this.stats.happiness + '%';
        document.getElementById('pollutionValue').textContent = this.stats.pollution + '%';
        document.getElementById('waterValue').textContent = this.stats.water + '%';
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
                document.getElementById('topWarningText').textContent = this.pendingDecision.message;
                document.getElementById('decisionHelp').textContent = this.decisionsMade === 0
                    ? 'Raise the tax or rate, choose a program to cut, or ignore the issue. City activity pauses while you decide, but the 10-minute clock keeps running.'
                    : 'City activity pauses while you decide, but the 10-minute clock keeps running.';
                const d = this.pendingDecision;
                const story = document.createElement('span');
                story.className = 'issue-story';
                story.textContent = 'Background: ' + d.story;
                document.getElementById('topWarningText').appendChild(story);
                const src = (d.src || []).map(k => this.sources[k].name).join('; ');
                if (src) {
                    const s = document.createElement('small');
                    s.className = 'issue-source';
                    s.textContent = 'Source: ' + src;
                    document.getElementById('topWarningText').appendChild(s);
                }
                // show how close we are to the real-world cap
                const cap = this.caps[d.taxType];
                const left = this.room(d.taxType);
                const progs = this.programs;
                const rateName = {
                    property: 'property tax',
                    electricity: 'electricity rate',
                    sewer: 'sewer rate'
                }[d.taxType];
                if (cap) {
                    const c = document.createElement('small');
                    c.className = 'issue-cap';
                    c.textContent = left > 0
                        ? `Remaining ${rateName} increase: ${left} of ${cap.max} ${cap.unit} (limit based on real cases).`
                        : `The ${rateName} limit is reached (${cap.max} ${cap.unit}, based on real cases). Cut a program or ignore the issue.`;
                    document.getElementById('topWarningText').appendChild(c);
                }
                document.getElementById('topWarningButtons').innerHTML = `
                    <button class="btn-warning-approve" id="topYes" ${left > 0 ? '' : 'disabled'}>${left > 0 ? `✓ Raise ${rateName}` : '✓ Limit reached'}</button>
                    ${progs.length ? `<button class="btn-warning-cut" id="topCut">✂️ Cut a program instead</button>` : ''}
                    <button class="btn-warning-reject" id="topNo">✗ Ignore</button>
                    <div class="cut-list" id="cutList" hidden>
                        <p>Pick what the city stops paying for (real FY26 budget amounts):</p>
                        ${progs.map((p, i) => `<button class="cut-pick" data-i="${i}">${p.name} <small>$${p.amt.toLocaleString()}/yr</small></button>`).join('')}
                    </div>
                `;
                panel.style.display = 'block';
                
                const done = (how) => {
                    if (this.gameState !== 'playing' || this.finishIfTimeUp() || !this.pendingDecision) return;
                    this.spendMoney(this.pendingDecision, how);
                    this.decisionsMade++;
                    this.pendingDecision = null;
                    document.getElementById('topWarning').style.display = 'none';
                    this.updateUI();
                };
                document.getElementById('topYes').addEventListener('click', () => done(true));
                document.getElementById('topNo').addEventListener('click', () => done(false));
                if (progs.length) {
                    document.getElementById('topCut').addEventListener('click', () => {
                        const l = document.getElementById('cutList');
                        l.hidden = !l.hidden;
                    });
                    document.querySelectorAll('#cutList .cut-pick').forEach(b =>
                        b.addEventListener('click', () => done({ cut: +b.dataset.i })));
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
            this.messageClock += elapsed * 1000;
            this.updateWalkers(elapsed);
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
    const quit = document.getElementById('quitBtn');
    // big PLAY under the instructions starts it, top button is just pause after that
    document.getElementById('introPlay').addEventListener('click', () => {
        sim.startGame();
        btn.style.display = quit.style.display = '';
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
