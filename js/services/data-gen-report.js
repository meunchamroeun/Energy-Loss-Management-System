'use strict';
/* ═══════════════════════════════════════════════════════════
   GenReport — monthly net energy dispatched into the national grid,
   per plant, 2026 (kWh). Plant names, source (EDC / IPPs), type and
   the January–September values are transcribed from the Generation
   Department's monthly report (September 2026, Tab 2). Every row and
   column was checked against the report's own totals.
   Thailand is listed without dispatch values in the source.
   October onwards: values are entered in ELMS (prototype: this browser).
   Add / edit / delete and entries are kept in localStorage and logged.
   ═══════════════════════════════════════════════════════════ */
const GenReport = (() => {
  const MONTHS = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09'];
  const PLAN_BASE_YEAR = MONTHS[0].slice(0, 4);
  const SRCS = ['EDC', 'IPPs'];
  const TYPES = ['Fuel', 'Import', 'Laos (Hydro)', 'Hydro', 'Coal', 'Biomass', 'Solar', 'BESS'];
  const KVS = ['230', '115', '35', '22'];
  const OMMD_SITES = [];
  const PROVINCES = ['Phnom Penh', 'Banteay Meanchey', 'Battambang', 'Kampong Cham', 'Kampong Chhnang', 'Kampong Speu', 'Kampong Thom', 'Kampot', 'Kandal', 'Kep', 'Koh Kong', 'Kratie', 'Mondulkiri', 'Oddar Meanchey', 'Pailin', 'Preah Sihanouk', 'Preah Vihear', 'Prey Veng', 'Pursat', 'Ratanakiri', 'Siem Reap', 'Stung Treng', 'Svay Rieng', 'Takeo', 'Tbong Khmum'];
  const BASE = [
    { id: 'P01', src: 'EDC', type: 'Fuel', name: "C2 (GMT)", plan: 25000000, m: [0, 100375, 92950, 91575, 88550, 0, 0, 0, 0] },
    { id: 'P02', src: 'EDC', type: 'Fuel', name: "C3 (GM, CAT)", plan: 2600000, m: [0, 38000, 36000, 38000, 38000, 0, 0, 0, 0] },
    { id: 'P03', src: 'EDC', type: 'Fuel', name: "C5 (MIT)", plan: 10000000, m: [0, 57000, 48000, 47000, 44000, 0, 0, 0, 0] },
    { id: 'P04', src: 'EDC', type: 'Fuel', name: "C6 (WAR)", plan: 20000000, m: [0, 76060, 107772, 133309, 127527, 0, 0, 0, 0] },
    { id: 'P05', src: 'EDC', type: 'Fuel', name: "C7 (WAR)", plan: 700800000, m: [31621327, 69951615, 38752668, 51462194, 38555714, 903319, 0, 0, 0] },
    { id: 'P06', src: 'EDC', type: 'Fuel', name: "C7 (MAN)", plan: 700800000, m: [31770108, 64903308, 43314108, 53925308, 38445508, 969808, 0, 0, 0] },
    { id: 'P07', src: 'IPPs', type: 'Import', name: "Vietnam (230kV)", plan: 957720316, m: [91000718, 72936733, 109461415, 109895172, 132011541, 74645950, 20005926, 14486270, 14588655] },
    { id: 'P08', src: 'IPPs', type: 'Import', name: "Vietnam (22/35kV)", plan: 264114000, m: [16734978, 9450840, 24198290, 20409228, 20434803, 8163366, 7268711, 8338518, 7074409] },
    { id: 'TH115', src: 'IPPs', type: 'Import', name: 'Thailand (115kV)', code: 'TH-115', kv: '115', plan: 0, m: [] },
    { id: 'P09', src: 'IPPs', type: 'Import', name: "Laos (Preah Vihear)", plan: 100000000, m: [29518184.42, 29624117.31, 35115735.9, 36634412.42, 36449134.59, 32139302.04, 2520485.91, 3080.34, 1195883.6] },
    { id: 'P10', src: 'IPPs', type: 'Import', name: "Laos (22kV)", plan: 8760000, m: [883400, 1210487, 1395211, 1475529, 961595, 533295, 429708, 505291, 481875] },
    { id: 'P11', src: 'IPPs', type: 'Laos (Hydro)', name: "Laos (Don Sahong)", plan: 1521000000, m: [138000000, 125000000, 123000000, 122000000, 133000000, 119000000, 123000000, 123000000, 119000000] },
    { id: 'P12', src: 'IPPs', type: 'Laos (Hydro)', name: "Laos (Atapeu 1)", plan: 1100000000, m: [86613079.59, 92672241.68, 152584121.69, 129196396.14, 126035422.13, 126808713.89, 142907032.02, 132459998.37, 141273077.86] },
    { id: 'P13', src: 'IPPs', type: 'Laos (Hydro)', name: "Nam Phak Hybrid", plan: 652400000, m: [0, 0, 0, 40653073.45, 81422202.87, 18503680.39, 71324186.66, 82476603.87, 94162987.36] },
    { id: 'P14', src: 'IPPs', type: 'Hydro', name: "KIRI. I", plan: 41400000, m: [238300, 849100, 2327200, 1264100, 931600, 1936100, 5743800, 7628900, 7368800] },
    { id: 'P15', src: 'IPPs', type: 'Hydro', name: "KIRI. III", plan: 88467760, m: [219800, 2619300, 7128900, 4732000, 3284200, 7843200, 13025900, 13378900, 12943600] },
    { id: 'P16', src: 'IPPs', type: 'Hydro', name: "KCH", plan: 473100000, m: [575940, 5876410, 15140490, 13004790, 33389750, 20711600, 87226370, 107682620, 104966780] },
    { id: 'P17', src: 'IPPs', type: 'Hydro', name: "ATAY", plan: 256239500, m: [70600, 718500, 18183300, 10246700, 19614500, 2771200, 36608900, 48901800, 43648800] },
    { id: 'P18', src: 'IPPs', type: 'Hydro', name: "LSCR", plan: 954000000, m: [4820200, 8434500, 35206800, 38571200, 44047200, 83850500, 220837000, 240374500, 238837400] },
    { id: 'P19', src: 'IPPs', type: 'Hydro', name: "TATAY", plan: 849000000, m: [48788000, 31029800, 40757900, 41521300, 14195100, 28485500, 167150400, 184457100, 177565400] },
    { id: 'P20', src: 'IPPs', type: 'Hydro', name: "LS.II", plan: 1822698706, m: [99377860, 58642320, 64340340, 71740490, 61892980, 86870600, 191754900, 286202560, 281683320] },
    { id: 'P21', src: 'IPPs', type: 'Hydro', name: "Koh Kong Hydro (Stung Meteuk)", plan: 150000000, m: [0, 0, 0, 0, 0, 51083563, 56602559, 50260899, 21345761] },
    { id: 'P22', src: 'IPPs', type: 'Hydro', name: "Upper Tatay", plan: 250000000, m: [0, 0, 0, 0, 0, 8335600, 70573700, 64089200, 42378800] },
    { id: 'P23', src: 'IPPs', type: 'Hydro', name: "KPSP", plan: 5256000, m: [76451, 141570, 67920, 49770, 33380, 67010, 408310, 834350, 776400] },
    { id: 'P24', src: 'IPPs', type: 'Hydro', name: "SEK SORK", plan: 41610000, m: [3001580, 712750, 360990, 283130, 448960, 1740830, 8498370, 9174620, 7498270] },
    { id: 'P25', src: 'IPPs', type: 'Hydro', name: "EDC Gen Provinces (Hydro)", plan: 4000000, m: [146287, 106725, 217391, 171448, 186490, 180393, 217959, 643860, 944599] },
    { id: 'P26', src: 'IPPs', type: 'Coal', name: "CEL", plan: 753058656, m: [75447830, 46140040, 76535520, 71741930, 76365590, 73755330, 3704740, 0, 0] },
    { id: 'P27', src: 'IPPs', type: 'Coal', name: "CEL II", plan: 996695280, m: [46180000, 90709000, 99945000, 95615000, 100164000, 96483000, 25612000, 0, 0] },
    { id: 'P28', src: 'IPPs', type: 'Coal', name: "CIIDG-270MW", plan: 1975572720, m: [200209800, 182348600, 201230700, 191583000, 201881500, 193958400, 85240300, 88525200, 49707800] },
    { id: 'P29', src: 'IPPs', type: 'Coal', name: "CIIDG-135MW", plan: 987786360, m: [100886600, 91636100, 101032200, 96525600, 101574300, 98036900, 9464600, 0, 34233500] },
    { id: 'P30', src: 'IPPs', type: 'Coal', name: "HSPGC #1 (350MW)", plan: 2432608200, m: [245084300, 223155900, 246224300, 233645100, 247470200, 236890100, 156649600, 97413700, 99675000] },
    { id: 'P31', src: 'IPPs', type: 'Coal', name: "HSPGC #2 (350MW)", plan: 2432608200, m: [246442600, 225028000, 247541800, 231419700, 247707000, 238024200, 90016100, 88237900, 98740200] },
    { id: 'P32', src: 'IPPs', type: 'Coal', name: "Sihanoukville Special Economy Zone", plan: 0, m: [84613, 147357, 99436, 165933, 55904, 32648, 31473, 17925, 36847] },
    { id: 'P33', src: 'IPPs', type: 'Coal', name: "ODMPI", plan: 439314000, m: [11005200, 27444700, 32216100, 38928800, 36661200, 38708100, 27447400, 0, 0] },
    { id: 'P34', src: 'IPPs', type: 'Fuel', name: "KEP", plan: 132889200, m: [8387000, 7719000, 5167000, 4151000, 10299000, -151000, -161000, -166000, -159000] },
    { id: 'P35', src: 'IPPs', type: 'Fuel', name: "CEP", plan: 147825000, m: [13840900, 10310600, 5739300, 4833500, 12093700, -182500, -196400, -191500, -174300] },
    { id: 'P36', src: 'IPPs', type: 'Fuel', name: "GTS", plan: 3504000, m: [0, 0, 0, 0, 4842, 0, 0, 0, 0] },
    { id: 'P37', src: 'IPPs', type: 'Fuel', name: "SNT-HFO-SHV", plan: 15111000, m: [0, 0, 0, 0, 17810, 0, 0, 0, 0] },
    { id: 'P38', src: 'IPPs', type: 'Fuel', name: "EDC Gen Provinces (Fuel)", plan: 6120000, m: [150, 90561, 114534, 113990, 108122, 150, 0, 0, 0] },
    { id: 'P39', src: 'IPPs', type: 'Biomass', name: "PP Sugar", plan: 52560000, m: [11044180, 11022030, 3992700, 1794810, 2572730, 1904470, 1160870, 0, 0] },
    { id: 'P40', src: 'IPPs', type: 'Biomass', name: "IED-Invest", plan: 4730400, m: [518554, 459627, 503731, 483734, 501665, 453783, 575221, 568932, 530936] },
    { id: 'P41', src: 'IPPs', type: 'Biomass', name: "KYSR", plan: 10800000, m: [4858420, 3967470, 2606650, 0, 0, 0, 0, 0, 10] },
    { id: 'P42', src: 'IPPs', type: 'Solar', name: "Schneitec Fundamental", plan: 35040000, m: [3611010, 3202310, 3798970, 3406810, 3325660, 3339860, 3337850, 3434690, 3161570] },
    { id: 'P43', src: 'IPPs', type: 'Solar', name: "Prime Solar (Tai Seng) 5MW", plan: 8760000, m: [448990, 426800, 591240, 527620, 449340, 487530, 454430, 443290, 468110] },
    { id: 'P44', src: 'IPPs', type: 'Solar', name: "SNTR (KPS-60MW)", plan: 105120000, m: [9909500, 8084900, 9922600, 9585100, 8240100, 8378800, 8368900, 8802400, 7537300] },
    { id: 'P45', src: 'IPPs', type: 'Solar', name: "SNTR (KPS-20MW)", plan: 35040000, m: [3320000, 2714700, 3315700, 3211400, 2758900, 2769300, 2772600, 2922400, 2490300] },
    { id: 'P46', src: 'IPPs', type: 'Solar', name: "SNTS (KCN-60MW)", plan: 105120000, m: [9637100, 8009200, 10033200, 9444800, 8150500, 7755500, 7951200, 7785900, 7284000] },
    { id: 'P47', src: 'IPPs', type: 'Solar', name: "SNTI (PST-30MW)", plan: 52560000, m: [5415860, 4447591, 5413878, 4937351, 4481381, 4629800, 4623451, 4457527, 3586612] },
    { id: 'P48', src: 'IPPs', type: 'Solar', name: "SNTS (PST-60MW)", plan: 105120000, m: [10900800, 8959300, 10883300, 10005000, 9045500, 9347800, 9306400, 8961000, 7232400] },
    { id: 'P49', src: 'IPPs', type: 'Solar', name: "SNTO (KCN-100MW)", plan: 175200000, m: [19797872, 16630137, 20297396, 19227231, 16933552, 16351087, 16406214, 15854889, 14409824] },
    { id: 'P50', src: 'IPPs', type: 'Solar', name: "SNTO (KCN-50MW)", plan: 87600000, m: [11349573, 9430607, 11568746, 10933505, 9707660, 9363585, 9423353, 9093024, 8451242] },
    { id: 'P51', src: 'IPPs', type: 'Solar', name: "SNTD (KCN-60MW)", plan: 105120000, m: [12307870, 10065859, 12323211, 12124090, 10731527, 10552305, 10493228, 10691825, 9312583] },
    { id: 'P52', src: 'IPPs', type: 'Solar', name: "Ray Power (BTC-30MW)", plan: 52560000, m: [5785910, 5082548, 5809576, 5650226, 5238260, 5387022, 4876565, 4515211, 4352797] },
    { id: 'P53', src: 'IPPs', type: 'Solar', name: "Risen (BTB-60MW)", plan: 105120000, m: [10010800, 8988030, 10933440, 9944110, 9249050, 8884700, 8559300, 8556270, 7234080] },
    { id: 'P54', src: 'IPPs', type: 'Solar', name: "GSV (Bavet-20MW)", plan: 35040000, m: [2853183, 2422844, 3061938, 2717565, 2715985, 2782869, 2768190, 2917181, 2629588] },
    { id: 'P55', src: 'IPPs', type: 'Solar', name: "Prime Road (KCN-60MW)", plan: 105120000, m: [12098260, 9844220, 13195420, 13398800, 11254530, 11377550, 11039340, 10950610, 8982710] },
    { id: 'P56', src: 'IPPs', type: 'Solar', name: "SNTB (PST-150MW)", plan: 262800000, m: [32039521, 26261393, 31850638, 28922273, 27294174, 28016968, 27393692, 26215930, 20876791] },
    { id: 'P57', src: 'IPPs', type: 'Solar', name: "Dynamic Fusion (KCN-30MW)", plan: 52560000, m: [6106455, 5049049, 6172911, 6122599, 5377554, 5284932, 5326563, 5377387, 4661270] },
    { id: 'P58', src: 'IPPs', type: 'Solar', name: "Bayan Energy (KCN-300MW)", plan: 525600000, m: [60659498, 49949417, 61430711, 61250203, 54161913, 52436621, 50816107, 52053609, 44426963] },
    { id: 'P59', src: 'IPPs', type: 'Solar', name: "Schneitec Zealous (PST-10MW)", plan: 17520000, m: [2266463, 1864066, 2206947, 2022699, 1845286, 1902579, 1934818, 1862606, 1492854] },
    { id: 'P60', src: 'IPPs', type: 'Solar', name: "Schneitec Vibrant (SVR-60MW)", plan: 105120000, m: [12095787, 10324065, 12985594, 12298983, 10887094, 11184642, 11475050, 11738381, 10605814] },
    { id: 'P61', src: 'IPPs', type: 'Solar', name: "Engreen (BTB-100MW)", plan: 175200000, m: [17397866, 18916691, 22610183, 20965585, 19726821, 18363557, 17578066, 17581881, 14604163] },
    { id: 'P62', src: 'IPPs', type: 'Solar', name: "Minebea (MSGP, PST-20MW)", plan: 35040000, m: [4464450, 3735992, 4417912, 4136458, 3791231, 3855486, 3861338, 3739830, 2979119] },
    { id: 'P63', src: 'IPPs', type: 'Solar', name: "Minebea (MSGP, PST-30MW)", plan: 0, m: [0, 0, 0, 0, 0, 0, 0, 0, 421390] },
    { id: 'P64', src: 'IPPs', type: 'Solar', name: "Schneitec Jupiter (PST-350MW)", plan: 367920000, m: [0, 0, 13538524, 30818313, 51502835, 63766847, 64888055, 60897540, 48126635] },
    { id: 'P65', src: 'IPPs', type: 'BESS', name: "Scheitec BESS (GS.73)", plan: 0, m: [] },
    { id: 'P66', src: 'IPPs', type: 'BESS', name: "Scheitec BESS (GS.68)", plan: 0, m: [] },
    { id: 'P67', src: 'IPPs', type: 'BESS', name: "EDC-ZTT (GS Bek Chan)", plan: 0, m: [] },
    { id: 'P68', src: 'IPPs', type: 'BESS', name: "EDC-Sungrow (GS Kandal Stung)", plan: 0, m: [] },
    { id: 'P69', src: 'IPPs', type: 'BESS', name: "EDC-CHMC (GS. Takeo)", plan: 0, m: [] },
  ];
  /* report totals for checking (kWh) */
  const TOTALS = {
    EDC:   { plan: 1459200000,  m: [63391435, 135126358, 82351498, 105697386, 77299299, 1873127, 0, 0, 0] },
    IPPs:  { plan: 22585229298, m: [1736532293.01, 1574614097.99, 1928797010.59, 1894501557.01, 2022685274.59, 1937803324.32, 1909303831.59, 1928158608.58, 1835653925.81] },
    grand: { plan: 24044429298, m: [1799923728.01, 1709740455.99, 2011148508.59, 2000198943.01, 2099984573.59, 1939676451.32, 1909303831.59, 1928158608.58, 1835653925.81] },
  };
  /* report plant name → plant code in the meter list (for the meter view) */
  const METER_CODE = { 'KIRI. I': 'K1', 'KIRI. III': 'K3', 'KCH': 'Kamchay', 'ATAY': 'Atay', 'LSCR': 'LSRC', 'TATAY': 'Tatay', 'LS.II': 'HPLSS2',
    'CEL': 'CEL', 'CEL II': 'CEL‑II', 'CIIDG-270MW': 'CIIDG', 'CIIDG-135MW': 'CIIDG', 'HSPGC #1 (350MW)': 'HSPGC', 'HSPGC #2 (350MW)': 'HSPGC',
    'ODMPI': 'ODMPI', 'KEP': 'KEP', 'C7 (WAR)': 'C7', 'C7 (MAN)': 'C7', 'IED-Invest': 'IED', 'Prime Solar (Tai Seng) 5MW': 'Tai Seng' };

  const st = k => Storage.get('genrep_' + k);
  const put = (k, v) => Storage.set('genrep_' + k, v);
  const fmt = v => Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });

  /* plant code (unique) and MW for the listed plants; MW from the plant name or the plant's published size. Edits in the plant form win. */
  const SEED = { P01: { code: 'C2-GMT' }, P02: { code: 'C3-GMCAT' }, P03: { code: 'C5-MIT' }, P04: { code: 'C6-WAR' }, P05: { code: 'C7-WAR' }, P06: { code: 'C7-MAN' }, P07: { code: 'EVN-230' }, P08: { code: 'EVN-22' }, P09: { code: 'EDL-PVH' }, P10: { code: 'EDL-22' }, P11: { code: 'DSH', mw: 260 }, P12: { code: 'ATP1' }, P13: { code: 'NPH' }, P14: { code: 'K1', mw: 12 }, P15: { code: 'K3', mw: 18 }, P16: { code: 'KCH', mw: 194.1 }, P17: { code: 'ATAY', mw: 240 }, P18: { code: 'LSRC', mw: 338 }, P19: { code: 'TATAY', mw: 246 }, P20: { code: 'HPLSS2', mw: 400 }, P21: { code: 'SMTK' }, P22: { code: 'UTATAY' }, P23: { code: 'KPSP' }, P24: { code: 'SEKSORK' }, P25: { code: 'EDC-PH' }, P26: { code: 'CEL' }, P27: { code: 'CEL2' }, P28: { code: 'CIIDG270', mw: 270 }, P29: { code: 'CIIDG135', mw: 135 }, P30: { code: 'HSPGC1', mw: 350 }, P31: { code: 'HSPGC2', mw: 350 }, P32: { code: 'SSEZ' }, P33: { code: 'ODMPI' }, P34: { code: 'KEP' }, P35: { code: 'CEP' }, P36: { code: 'GTS' }, P37: { code: 'SNT-HFO' }, P38: { code: 'EDC-PF' }, P39: { code: 'PPSUGAR' }, P40: { code: 'IED' }, P41: { code: 'KYSR' }, P42: { code: 'SNT-FUND' }, P43: { code: 'TAISENG', mw: 5 }, P44: { code: 'SNTR-KPS60', mw: 60 }, P45: { code: 'SNTR-KPS20', mw: 20 }, P46: { code: 'SNTS-KCN60', mw: 60 }, P47: { code: 'SNTI-PST30', mw: 30 }, P48: { code: 'SNTS-PST60', mw: 60 }, P49: { code: 'SNTO-KCN100', mw: 100 }, P50: { code: 'SNTO-KCN50', mw: 50 }, P51: { code: 'SNTD-KCN60', mw: 60 }, P52: { code: 'RAY-BTC30', mw: 30 }, P53: { code: 'RISEN-BTB60', mw: 60 }, P54: { code: 'GSV-BVT20', mw: 20 }, P55: { code: 'PRD-KCN60', mw: 60 }, P56: { code: 'SNTB-PST150', mw: 150 }, P57: { code: 'DF-KCN30', mw: 30 }, P58: { code: 'BAYAN-KCN300', mw: 300 }, P59: { code: 'SNTZ-PST10', mw: 10 }, P60: { code: 'SNTV-SVR60', mw: 60 }, P61: { code: 'ENG-BTB100', mw: 100 }, P62: { code: 'MSGP-PST20', mw: 20 }, P63: { code: 'MSGP-PST30', mw: 30 }, P64: { code: 'SNTJ-PST350', mw: 350 }, P65: { code: 'BESS-GS73' }, P66: { code: 'BESS-GS68' }, P67: { code: 'BESS-BKC' }, P68: { code: 'BESS-KDS' }, P69: { code: 'BESS-TKO' } };
  function rows() {
    const edits = st('edit') || {}, del = st('del') || [];
    return BASE.concat(st('add') || []).filter(r => !del.includes(r.id)).map(r => { const e = Object.assign({}, edits[r.id] || {}); if (SEED[r.id]) ['code', 'mw'].forEach(k => { if (e[k] === '' || e[k] === undefined) delete e[k]; }); return Object.assign({}, r, SEED[r.id] || {}, e, { planEdited: e.plan != null && Number(e.plan) !== r.plan }); });
  }
  // Listed in the meter register only. Keep dispatch totals and plans independent.
  const cement = { id: 'K-CEMENT', code: 'K Cement', name: 'K Cement (Kampot Cement Co., Ltd)', type: 'Solar', meterOnly: true };
  function meterPlants() { return rows().concat(cement); }
  function find(id) { return id === cement.id ? cement : rows().find(r => r.id === id) || null; }
  function value(r, m) {
    const v = (st('val') || {})[r.id];
    if (v && v[m] !== undefined) return v[m];
    const i = MONTHS.indexOf(m);
    if (i >= 0) return r.m && r.m.length ? r.m[i] : null;   /* null = no value yet */
    return null;
  }
  function unchangedSource(list, src, m) {
    const expected = BASE.filter(p => p.src === src);
    const ids = new Set(list.map(p => p.id));
    return expected.length === list.length && expected.every(p => ids.has(p.id) && !entered(p, m));
  }
  function entered(r, m) { const v = (st('val') || {})[r.id]; return !!(v && v[m] !== undefined); }
  function ytd(r, m) { return DataService.yearMonths(m).filter(x => x <= m).reduce((s, x) => s + (value(r, x) || 0), 0); }
  function hasData(r) { return DataService.MONTHS.some(m => { const v = value(r, m); return v !== null && v !== 0; }); }
  function total(list, m) { return list.reduce((s, r) => s + (value(r, m) || 0), 0); }

  /* ── validation ── */
  /* owner and kind: an import source (type Import or Laos) is owned by “Import” unless set */
  /* owner: EDC or IPP (import is a source type, not an owner) */
  const ownOf = r => (r.own === 'EDC' || r.own === 'IPP') ? r.own : (r.src === 'EDC' ? 'EDC' : 'IPP');
  const kindOf = r => r.kind || (['Import', 'Laos (Hydro)'].includes(r.type) ? 'import' : 'plant');
  function check(x, id) {
    const e = [];
    const name = (x.name || '').trim();
    if (!name) e.push(i18n.L('ត្រូវបញ្ចូលឈ្មោះរោងចក្រ', 'Plant name is required'));
    /* the same plant name may be used by more than one plant; the plant code is what must be unique */
    if (x.own === undefined && !SRCS.includes(x.src)) e.push(i18n.L('ត្រូវជ្រើសប្រភព (EDC ឬ IPPs)', 'Choose the source (EDC or IPPs)'));
    if (!TYPES.includes(x.type)) e.push(i18n.L('ត្រូវជ្រើសប្រភេទប្រភព', 'Choose the source type'));
    if (x.own !== undefined) {
      if (!['plant', 'import'].includes(x.kind)) e.push(i18n.L('ត្រូវជ្រើសប្រភេទ (រោងចក្រ ឬប្រភពនាំចូល)', 'Choose the kind (plant or import source)'));
      if (!['no', 'yes'].includes(x.direct)) e.push(i18n.L('ត្រូវជ្រើស ផ្គត់ផ្គង់ផ្ទាល់ 22 ឬ 35 kV', 'Choose direct supply 22 or 35 kV'));
      if (!['EDC', 'IPP'].includes(x.own)) e.push(i18n.L('ត្រូវជ្រើសប្រភព', 'Choose the source'));
    }
    /* plant fields from the study (Generation · Update: create a plant or import source) */
    const isNew = !id;
    const code = String(x.code || '').trim();
    if (!code) { if (isNew) e.push(i18n.L('ត្រូវបញ្ចូលលេខកូដរោងចក្រ', 'Plant code is required')); }
    else if (!/^[A-Za-z0-9.\-]{2,15}$/.test(code)) e.push(i18n.L('លេខកូដរោងចក្រមាន 2–15 តួ (អក្សរ លេខ . ឬ -)', 'Plant code has 2–15 characters (letters, digits, . or -)'));
    else if (rows().some(r => r.id !== id && r.code && r.code.toLowerCase() === code.toLowerCase())) e.push(i18n.L('លេខកូដរោងចក្រនេះមានរួចហើយ', 'This plant code is already used'));
    const mw = String(x.mw === undefined || x.mw === null ? '' : x.mw).replace(/,/g, '').trim();
    if (mw === '') { if (isNew) e.push(i18n.L('ត្រូវបញ្ចូលថាមពលអាចផលិតបាន', 'Available generation energy is required')); }
    else if (isNaN(+mw) || +mw <= 0 || !/^\d+(\.\d{1,2})?$/.test(mw)) e.push(i18n.L('ថាមពលអាចផលិតបានត្រូវធំជាង 0 ទសភាគយ៉ាងច្រើន 2 ខ្ទង់', 'Available capacity must be above 0, at most 2 decimals'));
    if (!x.kv) { if (isNew) e.push(i18n.L('ត្រូវជ្រើសតង់ស្យុងភ្ជាប់', 'Choose the connection voltage')); }
    else if (!KVS.includes(String(x.kv))) e.push(i18n.L('តង់ស្យុងភ្ជាប់៖ 230, 115, 35 ឬ 22 kV', 'Connection voltage: 230, 115, 35 or 22 kV'));
    if (x.direct === 'yes') {
      if (!['22', '35'].includes(String(x.kv))) e.push(i18n.L('ផ្គត់ផ្គង់ផ្ទាល់មានតែ 22 ឬ 35 kV', 'Direct supply is only at 22 or 35 kV'));
    }
    if (isNew && !x.prov) e.push(i18n.L('ត្រូវជ្រើសទីតាំង', 'Choose the location'));
    const la = String(x.lat || '').trim(), lo = String(x.lng || '').trim();
    if ((la === '') !== (lo === '')) e.push(i18n.L('ទីតាំង៖ ត្រូវបញ្ចូលទាំងរយៈទទឹង និងរយៈបណ្តោយ', 'Location: enter both latitude and longitude'));
    else if (la !== '' && (isNaN(+la) || isNaN(+lo) || +la < 9.5 || +la > 15 || +lo < 102 || +lo > 108)) e.push(i18n.L('ទីតាំង៖ រយៈទទឹង 9.5–15 និងរយៈបណ្តោយ 102–108 (ក្នុងកម្ពុជា)', 'Location: latitude 9.5–15 and longitude 102–108 (in Cambodia)'));
    /* plant owner name and company are no longer asked in the plant form */
    if (x.cod && !/^\d{4}-\d{2}-\d{2}$/.test(x.cod)) e.push(i18n.L('ថ្ងៃ COD មិនត្រឹមត្រូវ', 'COD date is not valid'));
    /* tariff per register (System Configuration › Tariff tables) */
    const tl = (x.tariffs || []);
    tl.forEach((t, i) => {
      const n = '#' + (i + 1);
      if (!t.reg || !GenConf.reg(t.reg)) e.push(i18n.L('តារាងតម្លៃ ' + n + '៖ ត្រូវជ្រើសលេខកូដស្រង់អំណាន', 'Tariff ' + n + ': choose the reading code'));
      const tf = t.tariff && GenConf.tariff(t.tariff);
      if (!tf) { if (t.tariff) e.push(i18n.L('តារាងតម្លៃ ' + n + '៖ រកមិនឃើញ', 'Tariff ' + n + ': not found')); }   /* an empty tariff is reported by the plant form, by meter and reading code */
      else if (GenConf.reg(t.reg) && tf.unit !== GenConf.reg(t.reg).unit) e.push(i18n.L('តារាងតម្លៃ ' + n + '៖ ឯកតាមិនត្រូវនឹង Register (' + tf.unit + ')', 'Tariff ' + n + ': the unit does not match the register (' + tf.unit + ')'));
    });
    const tregs = tl.filter(t => t.reg).map(t => (t.meterId || '') + '|' + t.reg);
    if (new Set(tregs).size !== tregs.length) e.push(i18n.L('លេខកូដស្រង់អំណានមួយ មានតារាងតម្លៃតែមួយ ក្នុងនាឡិកាស្ទង់នីមួយៗ', 'A reading code has one tariff only on each meter'));
    /* the annual plan is set in its own operation (Annual plan), not in the plant form: empty here means no plan yet */
    const p = String(x.plan === undefined || x.plan === null ? '' : x.plan).replace(/,/g, '').trim();
    if (p !== '' && (isNaN(+p) || +p < 0 || !Number.isInteger(+p))) e.push(i18n.L('ផែនការប្រចាំឆ្នាំ ២០២៦ ត្រូវជាចំនួនគត់ kWh មិនអវិជ្ជមាន', 'Annual plan 2026 must be a whole kWh number, not negative'));
    return e;
  }
  const plan = x => +String(x.plan === undefined || x.plan === null ? '' : x.plan).replace(/,/g, '').trim() || 0;
  const extra = x => ({ own: x.own || '', kind: x.kind || '', code: String(x.code || '').trim(), owner: String(x.owner || '').trim(), site: x.site || '', prov: x.prov || '', location: x.location, lat: String(x.lat || '').trim() === '' ? '' : +x.lat, lng: String(x.lng || '').trim() === '' ? '' : +x.lng, mw: String(x.mw || '').trim() === '' ? '' : +String(x.mw).replace(/,/g, ''), kv: String(x.kv || ''),
    direct: x.direct === 'yes' ? 'yes' : 'no', cod: x.cod || '', note: String(x.note || '').trim(), tariffs: (x.tariffs || []).filter(t => t.reg || t.tariff).map(t => ({ meterId: t.meterId || '', reg: t.reg, tariff: t.tariff })) });
  function add(x) {
    const e = check(x, null); if (e.length) return e;
    const list = st('add') || [];
    const id = 'N' + String(Date.now()).slice(-6);
    list.push(Object.assign({ id, src: x.src, type: x.type, name: x.name.trim(), plan: plan(x), m: [] }, extra(x)));
    put('add', list);
    DataService.logAudit(i18n.L('បន្ថែមរោងចក្រ', 'Add plant'), x.name.trim(), String(x.code || '').trim() + ' · ' + x.src + ' · ' + x.type + ' · ' + x.mw + ' MW · ' + x.kv + ' kV · ' + i18n.L('ផែនការ', 'plan') + ' ' + fmt(plan(x)));
    return [];
  }
  /* BR-12: a plan to review (not blocking): a round figure, or a change above 20% */
  function planFlags(v, old) {
    const f = [];
    v = +String(v === undefined || v === null ? '' : v).replace(/,/g, '');
    if (!v) return f;
    if (v >= 1e6 && v % 1e6 === 0) f.push(i18n.L('ផែនការជាលេខមូល (គត់លាន kWh)', 'Round figure (whole millions of kWh)'));
    if (old && Math.abs(v - old) / old > 0.2) f.push(i18n.L('ប្រែប្រួល ', 'Changed by ') + Math.round((v - old) / old * 100) + i18n.L('% ពីផែនការមុន', '% from the previous plan'));
    return f;
  }
  function edit(id, x) {
    const e = check(x, id); if (e.length) return e;
    const old = find(id);
    if (String(plan(x)) !== String(old.plan) && !String(x.planWhy || '').trim()) return [i18n.L('ត្រូវបញ្ចូលមូលហេតុកែប្រែផែនការ', 'Give the reason for changing the plan')];
    const edits = st('edit') || {};
    edits[id] = Object.assign({ src: x.src, type: x.type, name: x.name.trim(), plan: plan(x) }, extra(x));
    put('edit', edits);
    const ch = ['kind', 'own', 'code', 'owner', 'site', 'lat', 'lng', 'name', 'src', 'type', 'mw', 'kv', 'direct', 'cod', 'plan'].filter(k => String(old[k] === undefined ? '' : old[k]) !== String(edits[id][k])).map(k => k + ': ' + (old[k] === undefined ? '' : old[k]) + ' → ' + edits[id][k]);
    const oldLocation = CambodiaLocations.format(old.location, old.prov);
    const newLocation = CambodiaLocations.format(x.location, x.prov);
    if (oldLocation !== newLocation) ch.push(i18n.L('ទីតាំង', 'Location') + ' · ' + (oldLocation || '—') + ' → ' + (newLocation || '—'));
    const tf = l => (l || []).map(t => t.reg + '=' + t.tariff).join(', ');
    if (tf(old.tariffs) !== tf(edits[id].tariffs)) ch.push(i18n.L('តារាងតម្លៃ', 'tariffs') + ': ' + (tf(old.tariffs) || '—') + ' → ' + (tf(edits[id].tariffs) || '—'));
    DataService.logAudit(i18n.L('កែប្រែរោងចក្រ', 'Edit plant'), old.name, (ch.join(' · ') || '—') + (String(x.planWhy || '').trim() ? ' · ' + i18n.L('មូលហេតុកែប្រែផែនការ៖ ', 'plan reason: ') + String(x.planWhy).trim() : ''));
    return [];
  }
  /* plans for a month as printed in the monthly report (column 16, «ផែនការ ខែ»); '-' on the paper = 0. A plan saved in ELMS for that month comes first. */
  const DOC_MONTH_PLAN = { '2026-09': {
    P01: 0, P02: 0, P03: 0, P04: 0, P05: 42109172, P06: 42109172,
    P07: 30000000, P08: 20000000, P09: 0, P10: 730000, P11: 119000000, P12: 110000000, P13: 84900000,
    P14: 7656000, P15: 13229000, P16: 111591000, P17: 41864000, P18: 183834000, P19: 164467000, P20: 278054000, P21: 43000000, P22: 40500000,
    P23: 968000, P24: 7000000, P25: 850000, P26: 55256256, P27: 48600000, P28: 72252000, P29: 82620000, P30: 151252200, P31: 35244000, P32: 0,
    P33: 42480000, P34: 2400000, P35: 3000000, P36: 0, P37: 0, P38: 350000, P39: 0, P40: 394200, P41: 0, P42: 2920000, P43: 730000,
    P44: 8760000, P45: 2920000, P46: 8760000, P47: 4380000, P48: 8760000, P49: 14600000, P50: 7300000, P51: 8760000, P52: 4380000, P53: 8760000,
    P54: 2920000, P55: 8760000, P56: 21900000, P57: 4380000, P58: 43800000, P59: 1460000, P60: 8760000, P61: 14600000, P62: 2920000, P63: 0,
    P64: 38760000, P65: 0, P66: 0, P67: 0, P68: 0, P69: 0 } };
  function monthlyPlans(month) { return Object.assign({}, DOC_MONTH_PLAN[month] || {}, st('month_plan')?.[month] || {}); }
  function annualPlans(year) {
    if (year === PLAN_BASE_YEAR) return Object.fromEntries(rows().filter(r => +r.plan > 0).map(r => [r.id, +r.plan]));
    return st('year_plan')?.[year] || {};
  }

  /* Save the plant's annual plan, or its plan for a selected month. */
  function setPlan(id, raw, why, period = PLAN_BASE_YEAR) {
    const r = find(id); if (!r) return [i18n.L('រកមិនឃើញរោងចក្រ', 'Plant not found')];
    const month = DataService.isMonth(period);
    if (!month && !DataService.isMonth(period + '-01')) return [i18n.L('រយៈពេលផែនការមិនត្រឹមត្រូវ', 'Invalid plan period')];
    const p = String(raw === undefined || raw === null ? '' : raw).replace(/,/g, '').trim();
    if (!/^\d+$/.test(p) || !Number.isSafeInteger(+p)) return [r.name + '៖ ' + i18n.L('ផែនការត្រូវជាចំនួនគត់ kWh មិនអវិជ្ជមាន', 'the plan must be a whole kWh number, not negative')];
    const v = +p, old = (month ? monthlyPlans(period) : annualPlans(period))[id] ?? null;
    if (v === old) return [];
    let stored;
    if (period === PLAN_BASE_YEAR) {
      const edits = st('edit') || {};
      edits[id] = { ...edits[id], plan: v };
      stored = put('edit', edits);
    } else {
      const key = month ? 'month_plan' : 'year_plan';
      const plans = st(key) || {};
      plans[period] = { ...plans[period], [id]: v };
      stored = put(key, plans);
    }
    if (!stored) return [i18n.L('មិនអាចរក្សាទុកផែនការបានទេ', 'The plan could not be saved')];
    const action = month ? i18n.L('ផែនការប្រចាំខែ', 'Monthly plan') : i18n.L('ផែនការប្រចាំឆ្នាំ', 'Annual plan');
    const target = r.name + ' · ' + period;
    DataService.logAudit(action, target, (old === null ? '—' : fmt(old)) + ' → ' + fmt(v) + ' kWh' + (String(why || '').trim() ? ' · ' + String(why).trim() : ''));
    return [];
  }
  function remove(id) {
    const r = find(id);
    if (!r) return [i18n.L('រកមិនឃើញរោងចក្រ', 'Plant not found')];
    if (hasData(r)) return [i18n.L('លុបមិនបាន៖ រោងចក្រនេះមានទិន្នន័យថាមពលរួចហើយ។ សូមប្តូរស្ថានភាពជា «ឈប់ប្រើ» ជំនួសវិញ។', 'Cannot delete: this plant already has energy data. Set its status to “Retired” instead.')];
    put('del', (st('del') || []).concat(id));
    DataService.logAudit(i18n.L('លុបរោងចក្រ', 'Delete plant'), r.name, r.src + ' · ' + r.type);
    return [];
  }
  /* monthly value check: { errors, warnings }; save only with no errors (warnings need a second click) */
  function checkValue(r, m, raw) {
    const errors = [], warnings = [];
    const s = String(raw).replace(/,/g, '').trim();
    if (s === '' || isNaN(+s)) errors.push(i18n.L('តម្លៃត្រូវជាលេខ kWh', 'The value must be a kWh number'));
    else if (!/^-?\d+(\.\d{1,2})?$/.test(s)) errors.push(i18n.L('ទសភាគយ៉ាងច្រើន ២ ខ្ទង់', 'At most 2 decimal places'));
    if (!errors.length) {
      const v = +s;
      if (v < 0) warnings.push(i18n.L('ថាមពលបញ្ចេញសុទ្ធអវិជ្ជមាន (រោងចក្រទាញថាមពលពីបណ្តាញ)។ សញ្ញាត្រូវរក្សាទុក។', 'Negative net energy (the plant draws from the grid). The sign is kept.'));
      if (r.type === 'BESS' && v !== 0) warnings.push(i18n.L('BESS៖ សូមពិនិត្យការសាក និងបញ្ចេញ', 'BESS: check charge and discharge'));
      const prev = DataService.MONTHS.filter(x => x < m).map(x => value(r, x)).filter(x => x !== null && x > 0);
      const mx = prev.length ? Math.max(...prev) : null;
      if (mx && v > mx * 1.5) { const p = Math.round((v / mx - 1) * 100); warnings.push(i18n.L('ខ្ពស់ជាងខែខ្ពស់បំផុតមុន ' + p + ' ភាគរយ', p + ' percent above the highest earlier month')); }
      if (r.plan && ytd(r, m) - (value(r, m) || 0) + v > r.plan) warnings.push(i18n.L('សរុបពីដើមឆ្នាំលើសផែនការទាំងឆ្នាំ', 'Year to date goes above the plan for the whole year'));
    }
    return { errors, warnings };
  }
  function setValue(r, m, raw) {
    const v = +String(raw).replace(/,/g, '').trim();
    const all = st('val') || {};
    const old = value(r, m);
    (all[r.id] = all[r.id] || {})[m] = v;
    put('val', all);
    DataService.logAudit(i18n.L('បញ្ចូលថាមពលបញ្ចេញសុទ្ធ', 'Enter net energy'), r.name + ' · ' + m, (old === null ? '—' : fmt(old)) + ' → ' + fmt(v) + ' kWh');
  }
  function clearValue(r, m) {
    const all = st('val') || {};
    const old = value(r, m);
    if (all[r.id]) { delete all[r.id][m]; put('val', all); }
    DataService.logAudit(i18n.L('លុបតម្លៃដែលបានបញ្ចូល', 'Delete entered value'), r.name + ' · ' + m, old === null ? '' : fmt(old) + ' kWh');
  }

  return { ownOf, kindOf, MONTHS, PLAN_BASE_YEAR, SRCS, TYPES, KVS, PROVINCES, OMMD_SITES, TOTALS, METER_CODE, rows, meterPlants, find, value, unchangedSource, entered, ytd, hasData, total, check, planFlags, add, edit, annualPlans, monthlyPlans, setPlan, remove, checkValue, setValue, clearValue };
})();
