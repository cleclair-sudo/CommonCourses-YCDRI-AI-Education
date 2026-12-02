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
        this.yearSecs = 180;        // one game year. big issues get checked once per year
        this.smallIssueSecs = 50;   // a small issue pops up this often
        this.residentMsgSecs = 10;  // new resident post in the feed
        this.decideSecs = 25;       // time to pick on an issue before it's ignored
        this.hum = new Hum(document.getElementById('muteBtn')?.dataset.src);
        this.yearElapsed = 0;
        this.lastUpdateTime = null;
        this.yearTimer = null;
        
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
        this.issues = [];
        this.activeIssues = [];
        this.queuedIssues = [];
        this.publicMessages = [];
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
              message: `DATA CENTER trucks are wrecking our roads. Sullivan County, IN made its developer pay $250K+ and a $500K/mile bond - our deal didn't. Repave: property tax up 0.04 mills (~$16/yr per home), or ignore?` },
            { type: 'pollution', taxType: 'property', taxIncrease: 0.03, src: ['memphis', 'deq'],
              message: `DATA CENTER backup generators are running near homes. Memphis neighbors had to raise $250K for their own air monitors. City monitoring: property tax up 0.03 mills (~$12/yr per home), or ignore?` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.15, src: ['pjm', 'imm', 'imm26'],
              message: `Grid capacity prices jumped from $28.92 to $269.92/MW-day, and DATA CENTERS drove $9.3B of it. Buy enough power: +0.15¢/kWh (~$0.80/mo per home), or ignore?` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1, src: ['ucs', 'opc'],
              message: `New lines are needed to feed the DATA CENTER. In 2024, 95%+ of $4.3B in hookups landed on regular customers. Electricity up 0.1¢/kWh (~$0.53/mo per home), or ignore?` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.05, src: ['korea', 'swatara'],
              message: `DATA CENTER battery rooms are a fire risk (S. Korea 2025). Swatara Twp, PA got $8M in fire trucks in its deal - we got nothing. Buy gear: property tax up 0.05 mills (~$20/yr per home), or ignore?` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.04, src: ['gjf', 'gjfga'],
              message: `Texas thought its DATA CENTER tax break would cost $130M - it hit $1B. With rising education costs & the lack of income from the data center, our schools are underfunded. Property tax up 0.04 mills (~$16/yr per home), or ignore?` },
            { type: 'water', taxType: 'sewer', taxIncrease: 0.05, src: ['columbus'],
              message: `Columbus, OH raised sewer rates 8% in 2026 and residents blamed DATA CENTERS. Our pumps are straining too: sewer up $0.05/1000 gal (~$0.20/mo per home), or ignore?` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.03, src: ['palm', 'apa'],
              message: `Planning office is swamped with DATA CENTER applications. Palm Beach County priced a consultant at $199,900. Hire help: property tax up 0.03 mills (~$12/yr per home), or ignore?` },
            { type: 'unhappy', taxType: 'property', taxIncrease: 0.02, src: ['scc', 'harvard'],
                // TODO make this one more clear please
              message: `Utility wants a rate hike for DATA CENTER growth. Virginia's review cut Dominion's $1.2B ask to $775.6M. Hire a rate expert: property tax up 0.02 mills (~$8/yr per home), or ignore?` },
            { type: 'unhappy', taxType: 'electricity', taxIncrease: 0.1, src: ['vamerc'],
              message: `Homes are covering grid costs the DATA CENTER causes (VA est. ~$5.52/mo per home). Keep the grid up: electricity +0.1¢/kWh (~$0.53/mo per home), or ignore?` }
        ];
        this.selectedBuilding = null;
        this.mousePos = { x: 0, y: 0 };
        this.pendingDecision = null;
        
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
            grid: { x: 5, y: 5 },
            type: 'datacenter',
            level: 1,
            happiness: 0,
            workers: 150,
            issues: [],
            isDataCenter: true
        });
    }
    
    setupEvents() {
        this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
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
        // Find clicked building
        for (let b of this.buildings) {
            const screen = this.gridToScreen(b.grid.x, b.grid.y);
            const dist = Math.hypot(m.x - screen.x, m.y - screen.y);
            if (dist < 25) {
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
                this.stats.happiness -= 2;
                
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
                            message: `DATA CENTER hum is keeping people up at night. Virginia is paying $250K-$900K just to study data center noise. Noise barriers + study: property tax up 0.08 mills (~$32/yr per home), or ignore?`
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
                            message: `DATA CENTER is eating grid power. Virginia regulators approved a Dominion hike of +$11.24/mo per home for 2026. Keep enough power flowing: electricity up 0.4¢/kWh (~$2.13/mo per home), or ignore?`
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
                            message: `Eagle Mountain, UT gave its DATA CENTERS tax breaks, then raised city property tax 0.37 mills (+$99/yr per home). Ours is shifting the load onto homeowners too: property tax up 0.15 mills (~$59/yr per home), or ignore?`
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
                            message: `Maryland's consumer advocate says a DATA CENTER grid deal could add up to $562M to bills. Ours wants businesses to chip in: electricity up 0.3¢/kWh (~$1.60/mo per home), or ignore?`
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
                            message: `Google's data centers in The Dalles, OR used 274.5M gal in a year and the city needed a $28M water upgrade. Our DATA CENTER needs one too: sewer up $0.25/1000 gal (~$1.00/mo per home), or ignore?`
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
                            message: `Georgia approved a $16.3B power buildout for DATA CENTERS - customers may pay $50-60B. Our utility wants the same: electricity up 0.2¢/kWh (~$1.07/mo per home), or ignore?`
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
                            message: `In Virginia, $2.8B of power lines since 2021 were built for specific DATA CENTERS. Factories here are next in line to pay. Electricity up 0.2¢/kWh (~$1.07/mo per home), or ignore?`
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
                            message: `New power lines for the DATA CENTER get billed to everyone - 95%+ of $4.3B in 2024 hookups went to ratepayers. Electricity up 0.2¢/kWh (~$1.07/mo per home), or ignore?`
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
                        message: `Construction crews are leaving. A typical DATA CENTER keeps ~50 full-time jobs but saves $9-15.5M in sales tax (VA). Job retraining: property tax up 0.06 mills (~$24/yr per home), or ignore?`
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
        
        if (this.lastUpdateTime === null) {
            this.lastUpdateTime = timestamp;
            return;
        }

        const elapsed = Math.min((timestamp - this.lastUpdateTime) / 1000, this.yearSecs);
        this.lastUpdateTime = timestamp;

        const live = !this.paused && this.gameState === 'playing';
        this.hum.set(live ? this.stats.noise / 100 : 0);

        if (live) {
            this.yearElapsed += elapsed;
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
        const b = this.pickSpeaker(message.text);
        this.publicMessages.push({
            ...message,
            year: this.year,
            id: this.residentMessageIndex,
            buildingId: b ? b.id : null,
            born: performance.now()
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
        const now = performance.now();
        const life = 14000; // new one every 10s so ~2 are up at a time
        // drop old ones (keep them around while paused)
        if (!this.paused) this.publicMessages = this.publicMessages.filter(m => now - m.born < life);
        
        const colors = { complaint: '#da3633', health: '#f0883e', warning: '#d29922', demand: '#3fb950', concern: '#58a6ff' };
        const ctx = this.ctx;
        ctx.font = '13px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        // the decision/year panels float over the top-left of the canvas - keep bubbles out from under them
        const v = this.view();
        const cr = this.canvas.getBoundingClientRect();
        const nr = document.querySelector('.notifications-area')?.getBoundingClientRect();
        const box = nr && nr.height > 0 ? {
            l: (nr.left - cr.left - v.ox) / v.z - 6, r: (nr.right - cr.left - v.ox) / v.z + 6,
            t: (nr.top - cr.top - v.oy) / v.z - 6, b: (nr.bottom - cr.top - v.oy) / v.z + 6
        } : null;
        const taken = box ? [box] : [];
        
        for (const m of this.publicMessages) {
            const b = this.buildings.find(x => x.id === m.buildingId);
            if (!b) continue;
            const pos = this.gridToScreen(b.grid.x, b.grid.y);
            
            // wrap text
            const maxW = 210;
            const words = (m.emoji + ' ' + m.text).split(' ');
            const lines = [];
            let line = '';
            for (const w of words) {
                const test = line ? line + ' ' + w : w;
                if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
                else line = test;
            }
            if (line) lines.push(line);
            
            const lh = 16, pad = 8;
            const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2;
            const h = lines.length * lh + pad * 2;
            // fade in/out
            const age = now - m.born;
            const alpha = this.paused ? 1 : Math.min(1, age / 300, (life - age) / 600);
            
            // keep bubbles inside the visible canvas (we're in zoomed map coords here)
            const left = -v.ox / v.z + 6, right = (this.canvas.width - v.ox) / v.z - 6, top = -v.oy / v.z + 6;
            let x = pos.x - w / 2;
            let y = pos.y - 45 - h;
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
            // little ring on the building that's talking
            ctx.strokeStyle = colors[m.type] || '#58a6ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
            ctx.stroke();
            
            // bubble + tail
            ctx.fillStyle = this.pal().bubble;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 8);
            ctx.moveTo(pos.x - 8, y + h);
            ctx.lineTo(pos.x, pos.y - 30);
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
        this.lastUpdateTime = performance.now();
        this.hum.start();   // has to happen on a click or browsers block it
        document.getElementById('intro')?.remove();
        this.yearTimer = setInterval(() => this.update(performance.now()), 100);
        this.residentMessageTimer = setInterval(() => {
            if (!this.paused && this.gameState === 'playing') {
                this.addResidentMessage();
            }
        }, this.residentMsgSecs * 1000);
        this.smallIssueTimer = setInterval(() => {
            if (!this.paused && this.gameState === 'playing') this.addSmallIssue();
        }, this.smallIssueSecs * 1000);
        this.addSmallIssue();
        this.showYearUpdate();
        this.addResidentMessage();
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
    
    endGame(quit = false) {
        this.gameState = 'over';
        this.hum.set(0);
        clearInterval(this.yearTimer);
        this.yearTimer = null;
        clearInterval(this.residentMessageTimer);
        this.residentMessageTimer = null;
        clearInterval(this.smallIssueTimer);
        this.smallIssueTimer = null;
        clearInterval(this.decTimer);
        this.decTimer = null;
        const score = Math.round(this.stats.happiness * 0.4 + (100 - this.stats.pollution) * 0.3 + (100 - this.stats.noise) * 0.2);
        
        // Calculate changes from start (absolute and percentage)
        const happinessChange = this.stats.happiness - this.initialStats.happiness;
        const happinessPercent = ((this.stats.happiness - this.initialStats.happiness) / this.initialStats.happiness * 100).toFixed(1);
        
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
                <h2>${quit ? `🚪 You left office in Year ${this.year}` : '🎮 Game Over'}</h2>
                <div class="score-display">
                    <div class="final-score">Score: <span>${score}</span>/100</div>
                </div>
                
                <div class="game-over-body">
                <div class="stats-summary">
                    <div class="stat-line">
                        <span>😊 Happiness</span>
                        <span class="value">${this.stats.happiness}% <small style="color: ${happinessChange < 0 ? 'var(--accent-red)' : 'var(--accent-green)'}">(${happinessChange > 0 ? '+' : ''}${happinessChange}% / ${happinessPercent > 0 ? '+' : ''}${happinessPercent}%)</small></span>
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
        if (issue.type === 'unhappy') this.stats.happiness += 20;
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
                const d = this.pendingDecision;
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
                if (cap) {
                    const c = document.createElement('small');
                    c.className = 'issue-cap';
                    c.textContent = left > 0
                        ? `Tax room left: ${left} of ${cap.max} ${cap.unit} (real-world limit)`
                        : `Tax limit hit (${cap.max} ${cap.unit} max, based on real cases). Cut a program or say no.`;
                    document.getElementById('topWarningText').appendChild(c);
                }
                document.getElementById('topWarningButtons').innerHTML = `
                    <button class="btn-warning-approve" id="topYes" ${left > 0 ? '' : 'disabled'}>${left > 0 ? '✓ Raise tax' : '✓ Tax limit hit'}</button>
                    ${progs.length ? `<button class="btn-warning-cut" id="topCut">✂️ Cut a program instead</button>` : ''}
                    <button class="btn-warning-reject" id="topNo">✗ Ignore (${this.decideSecs}s)</button>
                    <div class="cut-list" id="cutList" hidden>
                        <p>Pick what the city stops paying for (real FY26 budget amounts):</p>
                        ${progs.map((p, i) => `<button class="cut-pick" data-i="${i}">${p.name} <small>$${p.amt.toLocaleString()}/yr</small></button>`).join('')}
                    </div>
                `;
                panel.style.display = 'block';
                
                // a few secs to decide or it gets ignored. freezes while paused
                let secs = this.decideSecs;
                clearInterval(this.decTimer);
                this.decTimer = setInterval(() => {
                    if (this.paused) return;
                    if (this.gameState === 'over') return clearInterval(this.decTimer);
                    secs--;
                    const b = document.getElementById('topNo');
                    if (b) b.textContent = `✗ Ignore (${secs}s)`;
                    if (secs <= 0) done(false);
                }, 1000);
                
                const done = (how) => {
                    clearInterval(this.decTimer);
                    this.decTimer = null;
                    if (!this.pendingDecision) return;
                    this.spendMoney(this.pendingDecision, how);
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
    
    drawBuilding(building, x, y) {
        const size = this.tileSize * 0.8;
        
        // Get colors based on type
        const colors = {
            residential: '#90EE90',
            commercial: '#87CEEB',
            industrial: '#FFB6C1',
            park: '#98FB98',
            datacenter: '#8B0000'
        };
        
        const color = colors[building.type] || '#999';
        
        // Draw isometric diamond shape
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.9;
        
        this.ctx.beginPath();
        const hw = size / 2 * (this.sx || 1); // widen with the tiles
        this.ctx.moveTo(x, y - size / 2);
        this.ctx.lineTo(x + hw, y);
        this.ctx.lineTo(x, y + size / 2);
        this.ctx.lineTo(x - hw, y);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Border
        this.ctx.strokeStyle = this.pal().edge;
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        
        // Draw building-specific details
        this.ctx.globalAlpha = 1;
        this.ctx.font = 'bold 32px Arial'; // LARGER emoji
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        if (building.type === 'residential') {
            this.ctx.fillStyle = '#333';
            this.ctx.fillText('🏠', x, y);
        } else if (building.type === 'commercial') {
            this.ctx.fillStyle = '#333';
            this.ctx.fillText('🏢', x, y);
        } else if (building.type === 'industrial') {
            this.ctx.fillStyle = '#333';
            this.ctx.fillText('🏭', x, y);
        } else if (building.type === 'park') {
            this.ctx.fillStyle = '#333';
            this.ctx.fillText('🌳', x, y);
        } else if (building.type === 'datacenter') {
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.fillText('DC', x, y);
        }
        
        // Unhappy indicator
        if (building.issues.includes('unhappy')) {
            this.ctx.fillStyle = '#FF6B6B';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.fillText('😞', x + size / 2 - 15, y - size / 2 + 15);
        }
        
        // Highlight if selected
        if (this.selectedBuilding?.id === building.id) {
            this.ctx.strokeStyle = '#00ff00';
            this.ctx.lineWidth = 4;
            this.ctx.stroke();
        }
    }
    
    animate() {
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
            
            // Draw grid
            this.ctx.strokeStyle = p.grid;
            this.ctx.lineWidth = 1;
            
            for (let i = 0; i <= this.gridSize; i++) {
                const screen1 = this.gridToScreen(i, 0);
                const screen2 = this.gridToScreen(i, this.gridSize);
                this.ctx.beginPath();
                this.ctx.moveTo(screen1.x, screen1.y);
                this.ctx.lineTo(screen2.x, screen2.y);
                this.ctx.stroke();
                
                const screen3 = this.gridToScreen(0, i);
                const screen4 = this.gridToScreen(this.gridSize, i);
                this.ctx.beginPath();
                this.ctx.moveTo(screen3.x, screen3.y);
                this.ctx.lineTo(screen4.x, screen4.y);
                this.ctx.stroke();
            }
            
            // Draw buildings
            for (let b of this.buildings) {
                const screen = this.gridToScreen(b.grid.x, b.grid.y);
                this.drawBuilding(b, screen.x, screen.y);
            }
            
            // bubbles go on top of everything
            this.drawBubbles();
            this.ctx.restore();
        }
        
        requestAnimationFrame(() => this.animate());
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
        if (!confirm('Quit the game? You\'ll see how your city did so far.')) return;
        btn.style.display = quit.style.display = 'none';
        sim.endGame(true);
    });
    btn.addEventListener('click', (e) => {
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
            if (sim.pendingDecision) {
                sim.spendMoney(sim.pendingDecision, true);
                sim.pendingDecision = null;
                document.getElementById('decisionPanel').style.display = 'none';
            }
        });
    }
    
    if (chooseNo) {
        chooseNo.addEventListener('click', () => {
            if (sim.pendingDecision) {
                sim.spendMoney(sim.pendingDecision, false);
                sim.pendingDecision = null;
                document.getElementById('decisionPanel').style.display = 'none';
            }
        });
    }
});
