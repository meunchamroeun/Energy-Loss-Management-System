'use strict';
/* ═══════════════════════════════════════════════════════════
   GenMeterDoc — the plant meters of the Generation Department, copied from
   Doc/Study Requirements/នាយកដ្ឋានផលិតកម្ម/ទិន្នន័យនាឡិកាស្ទង់តាមបណ្តាលរោងចក្រអគ្គិសនី.pdf
   PLANTS: the summary table (pages 1–2), meters per brand.
   DETAIL: every meter (pages 3–21, sections 1–47), as printed: description, Main / Backup,
   meter ID, brand, model, protocol, DLMS/Modbus address, remarks.
   Used by GenMeter (the meter list) and GenForms (the report pages).
   ═══════════════════════════════════════════════════════════ */
const GenMeterDoc = (() => {
  /* plants of the meter document, in its order: type, plant, meters per brand [L+G, EDMI, Mitsubishi, CEWE] */
  const PLANTS = [
    ['Fuel', 'C2', [4]], ['Fuel', 'C3', [0, 0, 4]], ['Fuel', 'C6', [2]], ['Fuel', 'C5', [0, 2, 2]], ['Fuel', 'C7', [4, 6]], ['Fuel', 'KEP', [6]],
    ['Fuel', 'CEP', [4]], ['Fuel', 'GTS', [0, 4]], ['Fuel', 'SNTA', [4]],
    ['Hydro', 'K1', [6]], ['Hydro', 'K3', [2]], ['Hydro', 'Kamchay', [8]], ['Hydro', 'Atay', [6]], ['Hydro', 'LSRC', [8]], ['Hydro', 'Tatay', [6]],
    ['Hydro', 'HPLSS2', [8, 0, 0, 2]], ['Hydro', 'SEKSORK', [2]], ['Hydro', 'KPSP', [0, 2]],
    ['Coal', 'CEL', [4]], ['Coal', 'CEL-II', [2]], ['Coal', 'CIIDG', [8]], ['Coal', 'HSPGC', [6]], ['Coal', 'ODMPI', [4]],
    ['Biomass', 'IED', [2]], ['Biomass', 'KYSR', [2]], ['Biomass', 'PPS', [2]],
    ['Solar', 'SNTF', [2]], ['Solar', 'SNTD', [0, 6]], ['Solar', 'SNO-Ph1', [0, 12]], ['Solar', 'SNO-Ph2', [0, 6]], ['Solar', 'SNTS-KCHN', [10]],
    ['Solar', 'SNTJ', [20]], ['Solar', 'SNTR', [16]], ['Solar', 'Enegreen', [0, 10]], ['Solar', 'SNTZ', [0, 2]], ['Solar', 'SNTI', [6, 2]],
    ['Solar', 'SNTS-PST', [10]], ['Solar', 'SNTB', [0, 10]], ['Solar', 'SNTV', [0, 8]], ['Solar', 'Minebea', [0, 2]], ['Solar', 'Banyan', [0, 22]],
    ['Solar', 'DMF', [0, 4]], ['Solar', 'Risen', [16]], ['Solar', 'Ray', [0, 10]], ['Solar', 'GSV', [0, 6]], ['Solar', 'Prime Road', [8]],
    ['Solar', 'K Cement', [12]], ['Solar', 'Tai Seng', [2]],
  ];
  /* meter details from the document (page 3 onwards): section title, then items [description, [role, meter ID, brand, model, protocol, address, remarks, plant]] */
  const DLMS_K = 'Interface: RS485\nBaudrate: 9600 Meter\nAddress: I Client Address: 16\nAuthentication : None';
  const pair = (desc, main, backup) => [desc, main, backup].filter(Boolean);
  /* sections 12–47 are written short: base brand / model / protocol / remark for the section, then per meter [role, meter ID, address, remark, overrides] */
  const M = (id, addr, remark, o) => ['Main', id, addr, remark, o];
  const B = (id, addr, remark, o) => ['Backup', id, addr, remark, o];
  const pairs = rows => rows.map(([d, m, ma, b, ba]) => [d, M('S/N: ' + m, ma), B('S/N: ' + b, ba)]);
  const MK6 = { brand: 'EDMI', model: 'Mk6E GENIUS', proto: 'Modbus' };
  const sec = (title, plants, base, items) => ({ title, plants, items: items.map(([desc, ...ms]) => [desc, ...ms.map(([role, id, addr, remark, o]) => {
    const x = Object.assign({}, base, o || {});
    return [role, id, x.brand, x.model, x.proto || '', addr === undefined || addr === '' ? 'N/A' : addr, remark || x.remark || ''];
  })]) });
  const DETAIL = [
    { title: 'រោងចក្រអគ្គិសនីទី២ (C2_Phnom Penh)', plants: ['C2'], items: [
      pair('Incoming/ Outgoing\n(Kwh)', ['Main', 'S/N: 66815952', 'Landis & Gyr', 'ZMT102.2cr 13-1/2', 'N/A', 'N/A', ''], ['Backup', 'S/N: 66815953', 'Landis & Gyr', 'ZMT102.2cr 13-1/2', 'N/A', 'N/A', '']),
      pair('Incoming/ Outgoing\n(Kvarh)', ['Main', 'S/N: 66815954', 'Landis & Gyr', 'ZMT105R1.2cr 13-1/2', 'N/A', 'N/A', ''], ['Backup', 'S/N: 66815955', 'Landis & Gyr', 'ZMT105R1.2cr 13-1/2', 'N/A', 'N/A', ''])] },
    { title: 'រោងចក្រអគ្គិសនីទី៣ (C3_Phnom Penh)', plants: ['C3'], items: [
      pair('F6-3', ['Main', 'S/N: 072971', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72971', '3PHSE4WIRE Meter'], ['Backup', 'S/N: 072973', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72973', '3PHSE4WIRE Meter']),
      pair('F6-4', ['Main', 'S/N: 072965', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72965', '3PHSE4WIRE Meter'], ['Backup', 'S/N: 072969', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72969', '3PHSE4WIRE Meter'])] },
    { title: 'រោងចក្រអគ្គិសនីទី៥-៦ (C5-6_Phnom Penh)', plants: ['C6', 'C5'], items: [
      pair('C6 F3', ['Main', 'No: 99811149', 'Landis+Gyr', 'Landis + Gyr650', 'DLMS', 'ZMD410CR44.0007.00S3', '3PHSE4WIRE Meter', 'C6'], ['Backup', 'Bo: 99811149', 'Landis+Gyr', 'Landis + Gyr650', 'DLMS', 'ZMD410CR44.0007.00S3', '3PHSE4WIRE Meter', 'C6']),
      pair('C6 F5', ['Main', 'S/N: 216450278', 'EDMI', 'ATLAS MK10E', 'EDMI', 'S/N: 216450278', '3PHSE4WIRE Meter', 'C5'], ['Backup', 'S/N: 216450279', 'EDMI', 'ATLAS MK10E', 'EDMI', 'S/N: 216450279', '3PHSE4WIRE Meter', 'C5']),
      pair('C5 F7', ['Main', 'No: 022740', 'MITSUBISHI', 'Type Approval No:794', 'M2BH-VR', 'No:022740', '', 'C5'], ['Backup', 'No: 022741', 'MITSUBISHI', 'Type Approval No:794', 'M2BH-VR', 'No:022741', '', 'C5'])] },
    { title: 'រោងចក្រអគ្គិសនីទី៧ (C7_Kandal)', plants: ['C7'], items: [
      pair('Incoming F1', ['Main', 'S/N: 53675519', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F2', ['Main', 'S/N: 44516504', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F3', ['Main', 'S/N: 53675520', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F4', ['Main', 'S/N: 219216697', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216662', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F5', ['Main', 'S/N: 219216690', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216633', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F6', ['Main', 'S/N: 219215695', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216691', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F7', ['Main', 'S/N: 51402899', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant'])] },
    { title: 'រោងចក្រអគ្គិសនី Khmer Electrical Power Co., Ltd (KEP_Phnom Penh)', plants: ['KEP'], items: [
      ['Incoming F1', ['Main', 'S/N: 59301626', '(C.90.2) 02626'], ['Backup', 'S/N: 59301625', '(C.90.2) 02625']],
      ['Incoming F2', ['Main', 'S/N: 59301628', '(C.90.2) 02628'], ['Backup', 'S/N: 59301648', '(C.90.2) 02648']],
      ['Incoming F3', ['Main', 'S/N: 59301640', '(C.90.2) 02640'], ['Backup', 'S/N: 59301650', '(C.90.2) 02650']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650 ZMD402CT44.0457', 'DLMS', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី (Cambodia) Electricity Private Co., Ltd (CEP_Phnom Penh)', plants: ['CEP'], items: [
      ['Line 1', ['Main', 'S/N: 59301645', '2645'], ['Backup', 'S/N: 59301646', '2646']],
      ['Line 2', ['Main', 'S/N: 59301647', '2647'], ['Backup', 'S/N: 59301549', '2649']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650', 'DL/T645-07 DLMS (RS485)', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី GTS Power LTD (GTS_Kampong Cham)', plants: ['GTS'], items: [
      ['Incoming F2', ['Main', 'S/N: 251308431', '131'], ['Backup', 'S/N: 251308439', '139']],
      ['Incoming F4', ['Main', 'S/N: 251308440', '140'], ['Backup', 'S/N: 251308441', '141']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'EDMI Mk6E GENIUS', '2000-06XX Mk6', 'DLMS (General Protocol)', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី Schneitec Alternative Co., Ltd (SNTA_Preah Sihaknouk)', plants: ['SNTA'], items: [
      ['Incoming BAC 908', ['Main', 'S/N: 54778032'], ['Backup', 'S/N: 54778033']],
      ['Outgoing BAC 901', ['Main', 'S/N: 51401458'], ['Backup', 'S/N: 51401459']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id]) => [r, id, 'Landis+Gyr', 'Dialog, E650', 'DLMS', 'RS232', ''])]) },
    { title: 'រោងចក្រវារីអគ្គិសនីគីរីរម្យ១ (K1_Preah Sihaknouk)', plants: ['K1'], items: [
      ['CB15', ['Main', 'S/N: 51401464'], ['Backup', 'S/N: 51401465']],
      ['CB14', ['Main', 'S/N. 51401460'], ['Backup', 'S/N. 51401461']],
      ['F21', ['Main', 'S/N. 50768352'], ['Backup', 'S/N. 50768350']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id]) => [r, id, 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, ''])]) },
    { title: 'រោងចក្រវារីអគ្គិសនីគីរីរម្យ៣ (K3_Koh Kong)', plants: ['K3'], items: [
      ['CB13', ['Main', 'S/N: 50337224', 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, ''], ['Backup', 'S/N: 50310463', 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, '']]] },
    { title: 'រោងចក្រវារីអគ្គិសនីកំចាយ (Kamchay_Kampot)', plants: ['Kamchay'], items: [
      ['Incoming F2', ['Main', 'S/N: 97815883', '6883'], ['Backup', 'S/N: 50438811', '9811']],
      ['Incoming F6', ['Main', 'S/N: 50818676', '9676'], ['Backup', 'S/N: 50818677', '9677']],
      ['Incoming 272', ['Main', 'S/N: 97551634', '2634'], ['Backup', 'S/N: 99860278', '1278']],
      ['Incoming 273', ['Main', 'S/N: 97551633', '2633'], ['Backup', 'S/N: 99860279', '1279']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650', 'IEC62056-21 or DLMS', a, 'GS Kampot'])]) },
    /* sections 12–47: pages 7–21 of the document */
    sec('រោងចក្រវារីអគ្គិសនីស្ទឹងអាតៃ (Atay_Pursat)', ['Atay'], { brand: 'Landis+Gyr E650', model: 'ZMD402CT44.0457', proto: 'DLT645 IEC62056-21', remark: 'At GS OSOM' }, [
      ['Line 175', M('S/N: 50311788', '2788'), B('S/N: 96857215', '8215')],
      ['Line 176', M('S/N. 50311792', '2792'), B('S/N. 96857213', '8213')],
      ['Line 177', M('S/N. 50311791', '2791'), B('S/N. 96857214', '8214')]]),
    sec('រោងចក្រវារីអគ្គិសនីស្ទឹងឫស្សីជ្រុំក្រោម (LSRC_Koh Kong)', ['LSRC'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['No. 1 main transformer\nhigh voltage side', M('S/N: 61713685', '61713685', 'Upper Station'), B('S/N: 61713686', '61713686', 'Upper Station')],
      ['No. 2 main transformer\nhigh voltage side', M('S/N. 50358772', '50358772', 'Upper Station'), B('S/N. 59081173', '59081173', 'Lower Station')],
      ['No. 3 main transformer\nhigh voltage side', M('S/N. 50358776', '50358776', 'Lower Station'), B('S/N. 50358777', '50358777', 'Lower Station')],
      ['No. 4 main transformer\nhigh voltage side', M('S/N. 50358778', '50358778', 'Lower Station'), B('S/N. 50358779', '50358779', 'Lower Station')]]),
    sec('រោងចក្រវារីអគ្គិសនីស្ទឹងតាតៃ (Tatay_Koh Kong)', ['Tatay'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS', remark: 'At GS Tatay' }, [
      ['T1 (CB231)', M('S/N: 50728241', '9241'), B('S/N: 50728244', '9244')],
      ['T2 (CB232)', M('S/N. 50728242', '9242'), B('S/N. 50728245', '9245')],
      ['T3 (CB232)', M('S/N. 50728243', '9243'), B('S/N. 50728246', '9246')]]),
    sec('រោងចក្រវារីអគ្គិសនីសេសានក្រោម២ (HPLSS2_Stung Treng)', ['HPLSS2'], { brand: 'Landis+Gyr', model: 'Dialog E650', proto: 'Modbus' }, [
      ['230kV Rata 1 Line (272)', M('S/N: 53054060', '53054060', 'At Sesan 2 Plant'), B('S/N: WP017172', '2', 'At Sesan 2 Plant', { brand: 'CEWE', model: 'Prometer 100' })],
      ['230kV Prich 1 Line (273)', M('S/N. 32828625', '53054060', 'At Sesan 2 Plant'), B('S/N: WP017138', '4', 'At Sesan 2 Plant', { brand: 'CEWE', model: 'Prometer 100' })],
      ['230kV Sesan 1Line(274)', M('S/N: 38850318', '38850318', 'At GS Stung Treng'), B('S/N: 38850319', '38850319', 'At GS Stung Treng')],
      ['230kV Sesan 2Line(275)', M('S/N: 38850317', '38850317', 'At GS Stung Treng'), B('S/N: 38850316', '38850316', 'At GS Stung Treng')],
      ['35kV Line', M('S/N: 50768341', '50768341', 'At Sesan 2 Plant'), B('S/N: 50768342', '50768342', 'At Sesan 2 Plant')]]),
    sec('រោងចក្រវារីអគ្គិសនី សេកសក (Sek Sork_Battambang)', ['SEKSORK'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['SEK SORK Power', M('S/N: 81264885', '5885'), B('S/N: 81264884', '5884')]]),
    sec('រោងចក្រវារីអគ្គិសនី KPSP (KPSP_Kampong Spue)', ['KPSP'], { brand: 'EDMI', model: 'ATLAS MK 10E', proto: 'Modbus' }, [
      ['KPSP Power', M('S/N: 251153438', '138'), B('S/N: 216450374', '174')]]),
    sec('រោងចក្រអគ្គិសនីធ្យូងថ្ម Cambodian Energy Limited (CEL_Preah Sihaknouk)', ['CEL'], { brand: 'Landis Gyr', model: 'E850 (ZMQ202C.4r4af6)', proto: 'DLMS/COSEM (IEC62056)' }, [
      ['CEL Unit #1\nMT-1 (230kV)', M('S/N: 59997956', '8956', '', { model: 'E650 (ZMD402CT44.0457)', proto: 'DLMS/COSEM (IEC 1107, RS485)' }), B('S/N: 50329550', '10550')],
      ['CEL Unit #2\nMT-1 (230kV)', M('S/N: 50329547', '109547'), B('S/N: 50329549', '109549')]]),
    sec('រោងចក្រអគ្គិសនីធ្យូងថ្ម Cambodian Energy II Co., Ltd (CEL-II_Preah Sihaknouk)', ['CEL-II'], { brand: 'Landis Gyr', model: 'E850 (ZMQ202C.4r4af6)', proto: 'DLMS/COSEM (IEC62056)' }, [
      ['CEL-II (230kV)', M('S/N: 55431529', '2529'), B('S/N: 51584098', '5098')]]),
    sec('រោងចក្រអគ្គិសនីធ្យូងថ្ម C.I.I.D.G Endos Hongun Electric Power Co., Ltd (CIIDG_Preah Sihaknouk)', ['CIIDG'], { brand: 'Landis+Gyr', model: 'E650 (ZMD402CT44. 0457)' }, [
      ['Unit #1', M('S/N: 37102324', '3324', '', { proto: 'DLMS (DL645-97 / IEC62056-21/DLMS)' }), B('S/N: 37102325', '3325', '', { proto: 'DLMS (DL645-97 / IEC62056-22/DLMS)' })],
      ['Unit #2', M('S/N: 37102326', '3326', '', { proto: 'DLMS (DL645-97 / IEC62056-23/DLMS)' }), B('S/N: 37102327', '3327', '', { proto: 'DLMS (DL645-97 / IEC62056-24/DLMS)' })],
      ['Unit #3', M('S/N: 37102061', '3061', '', { proto: 'DLMS (DL645-97 / IEC62056-25/DLMS)' }), B('S/N: 37102062', '3062', '', { proto: 'DLMS (DL645-97 / IEC62056-26/DLMS)' })],
      ['Start-up Transformer', M('S/N: 50663100', '4100', '', { proto: 'DLMS (DL645-97 / IEC62056-21)' }), B('S/N: 50663103', '4103', '', { proto: 'DLMS (DL645-97 / IEC62056-22)' })]]),
    sec('រោងចក្រអគ្គិសនីធ្យូងថ្ម Huadian Sihaknoukville Power Generation Co., Ltd (HSPGC_Preah Sihaknouk)', ['HSPGC'], { brand: 'Landis+Gyr', model: 'E650 3x63.5/110, 3x1A, 50Hz, 20000imp/kwh', proto: 'DLMS' }, [
      ['#1 Main Transformer', M('S/N: 56724125', '5125'), B('S/N: 56724121', '5121')],
      ['#2 Main Transformer', M('S/N: 56724124', '5124'), B('S/N: 56724126', '5126')],
      ['Standby Transformer', M('S/N: 56724123', '5123'), B('S/N: 56724128', '5128')]]),
    sec('រោងចក្រអគ្គិសនីធ្យូងថ្ម Oddormeanchey Power Industrial Co., Ltd (ODMPI_Oddor Meanchey)', ['ODMPI'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['CB 231\n(Step-Up Tr #1)', M('S/N: 61169476', '10476'), B('S/N: 61169473', '10473')],
      ['CB 232\n(Step-Up Tr #2)', M('S/N: 61169461', '10461'), B('S/N: 61169462', '10462')]]),
    sec('រោងចក្រអគ្គិសនីជីវម៉ាស IED Invest Cambodia (IED_Preah Vihear)', ['IED'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['IED Invest Cambodia', M('S/N: 55048821', '9821'), B('S/N: 60499811', '10811')]]),
    sec('រោងចក្រអគ្គិសនីជីវម៉ាស Kasekam Youveakchun Svay Rieng Co., Ltd (KYSR_Kratie)', ['KYSR'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['Incoming F1', M('S/N: 54778030', '9030'), B('S/N: 54778031', '9031')]]),
    sec('រោងចក្រអគ្គិសនីជីវម៉ាស Phnom Penh Sugar (PPS_Kampong Spue)', ['PPS'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ['Phnom Penh Sugar\nPower Plant', M('S/N: 90031779', '2779'), B('S/N: 53998362', '9362')]]),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Fundamental Co., Ltd (SNTF_Svay Rieng)', ['SNTF'], { brand: 'Landis+Gyr', model: 'Dialog, E650', proto: 'DLMS' }, [
      ['Incoming F1', M('S/N: 42104879', '5879'), B('S/N: 50768348', '9348')]]),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Dynamic Co., Ltd (SNTD_Kampong Chhnang)', ['SNTD'], MK6, pairs([
      ['Incoming F04', '251308425', '125', '250943808', '108'], ['Incoming F11', '250943809', '109', '253626644', '144'], ['Incoming F12', '251981382', '182', '250943811', '111']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Optimizer Co., Ltd (SNTO_PH1_ Kampong Chhnang)', ['SNO-Ph1'], MK6, pairs([
      ['Incoming F1', '250943812', '112', '251308434', '134'], ['Incoming F5', '251308453', '153', '251308427', '127'], ['Incoming F6', '251308460', '160', '251308454', '154'],
      ['Incoming F7', '251308447', '147', '251308455', '155'], ['Incoming F8', '251308432', '132', '251308459', '159'], ['Incoming F10', '251308450', '150', '251308437', '137']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Optimizer Co., Ltd (SNTO_PH2_ Kampong Chhnang)', ['SNO-Ph2'], MK6, pairs([
      ['Incoming F1', '251981381', '181', '251981380', '180'], ['Incoming F6', '251981377', '177', '251981378', '178'], ['Incoming F9', '251981376', '176', '251981379', '179']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Sustainable Co., Ltd (SNTS_Kampong Chhnang)', ['SNTS-KCHN'], { brand: 'Landis+Gyr', model: 'Dialog, E650', proto: 'DLMS' }, pairs([
      ['Incoming F1', '55548486', '9486', '54644113', '5113'], ['Incoming F2', '54644116', '5116', '54644119', '5119'], ['Incoming F3', '55548492', '9492', '54644115', '5115'],
      ['Incoming F4', '54644122', '5122', '54644114', '5114'], ['Incoming F5', '54644118', '5118', '54644121', '5121']])),
    /* the summary page lists SNTJ under Landis & Gyr (20); the detail page lists 20 EDMI meters: kept as each page shows */
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Jupiter Co., Ltd (SNTJ_Pursat)', ['SNTJ'], MK6, pairs([
      ['Incoming F1', '253626631', '131', '253626636', '136'], ['Incoming F2', '253626643', '143', '253596924', '124'], ['Incoming F3', '253626634', '134', '253626641', '141'],
      ['Incoming F4', '253626642', '142', '253626637', '137'], ['Incoming F25', '253596957', '157', '253596953', '153'], ['Incoming F26', '253596950', '150', '254230304', '104'],
      ['Incoming F27', '253596948', '148', '253596954', '154'], ['Incoming F41', '253596951', '151', '253596955', '155'], ['Incoming F42', '253596952', '152', '253626647', '147'],
      ['Incoming F43', '253596949', '149', '253596956', '156']])),
    /* the model column counts up E650…E665 on the paper: kept as printed */
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Renewable Co., Ltd (SNTR_Kampong Spue)', ['SNTR'], { brand: 'Landis+Gyr', proto: 'DLMS or Modbus' }, [
      ['Incoming F1', M('S/N: 53260891', '1891', '', { model: 'Landis+Gyr E650' }), B('S/N: 53260885', '1885', '', { model: 'Landis+Gyr E651' })],
      ['Incoming F2', M('S/N: 53260886', '1886', '', { model: 'Landis+Gyr E652' }), B('S/N: 53260883', '1883', '', { model: 'Landis+Gyr E653' })],
      ['Incoming F3', M('S/N: 53260887', '1887', '', { model: 'Landis+Gyr E654' }), B('S/N: 50438929', '9929', '', { model: 'Landis+Gyr E655' })],
      ['Incoming F4', M('S/N: 53260884', '1884', '', { model: 'Landis+Gyr E656' }), B('S/N: 53260894', '1894', '', { model: 'Landis+Gyr E657' })],
      ['Incoming F5', M('S/N: 53260893', '1893', '', { model: 'Landis+Gyr E658' }), B('S/N: 53260888', '1888', '', { model: 'Landis+Gyr E659' })],
      ['Incoming F6', M('S/N: 53260890', '1890', '', { model: 'Landis+Gyr E660' }), B('S/N: 53260892', '1892', '', { model: 'Landis+Gyr E661' })],
      ['Incoming F7', M('S/N: 53797818', '8818', '', { model: 'Landis+Gyr E662' }), B('S/N: 53797817', '8817', '', { model: 'Landis+Gyr E663' })],
      ['Incoming F8', M('S/N: 53797822', '8822', '', { model: 'Landis+Gyr E664' }), B('S/N: 53797816', '8816', '', { model: 'Landis+Gyr E665' })]]),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Enegreen Co., Ltd (ENG_Battambang)', ['Enegreen'], MK6, pairs([
      ['Incoming F2', '253596947', '147', '253596937', '137'], ['Incoming F3', '253596922', '122', '253596946', '146'], ['Incoming F4', '253596944', '144', '253596945', '145'],
      ['Incoming F5', '253596941', '141', '253596943', '143'], ['Incoming F6', '253596932', '132', '253626645', '143']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Zealous Co., Ltd (SNTZ_Pursat)', ['SNTZ'], MK6, pairs([
      ['Incoming F1', '251981374', '174', '251509341', '141']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Infinite Co., Ltd (SNTI_Pursat)', ['SNTI'], { brand: 'Landis', model: 'Landis+Gyr E650', proto: 'Modbus' }, [
      ...pairs([['Incoming F1', '55548472', '9472', '55548473', '9473'], ['Incoming F2', '55548471', '9471', '55548470', '9470'], ['Incoming F3', '55548469', '9469', '55548468', '9468']]),
      ['F1-1 (ARC)', M('S/N: 216450171', 'N/A', '', MK6), B('S/N: 216450180', 'N/A', '', MK6)]]),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Sustainable Co., Ltd (SNTS_Pursat)', ['SNTS-PST'], { brand: 'Landis', model: 'Landis+Gyr E650', proto: 'Modbus' }, pairs([
      ['Incoming F1', '53260889', '1889', '53797825', '8825'], ['Incoming F2', '55548497', '9497', '53797824', '8824'], ['Incoming F3', '54644126', '5126', '55548495', '9495'],
      ['Incoming F5', '53797819', '8819', '55548491', '9491'], ['Outgoing F1', '54644135', '5135', '54644134', '5134']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Beyond Co., Ltd (SNTB_Pursat)', ['SNTB'], MK6, pairs([
      ['Incoming F1', '251981358', '158', '251981349', '149'], ['Incoming F5', '251981362', '162', '251981355', '155'], ['Incoming F8', '251981353', '153', '251981350', '150'],
      ['Incoming F11', '251981359', '159', '251981360', '160'], ['Outgoing F14', '251981385', '185', '251981351', '151']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Schneitec Vibrant Co., Ltd (SNTV_Svay Rieng)', ['SNTV'], MK6, pairs([
      ['Incoming F1', '253626549', '149', '251509333', '133'], ['Incoming F2', '253626552', '152', '251981391', '191'], ['Incoming F3', '251509334', '134', '251981393', '193'],
      ['Incoming F4', '251509332', '132', '253596958', '158']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Minebea Schneitec Green Power Co., Ltd (Minebea_Pursat)', ['Minebea'], MK6, pairs([
      ['Incoming F1', '253626556', '156', '253626558', '158']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Banyan Energy Co., Ltd (BYE_ Kampong Chhnang)', ['Banyan'], MK6, pairs([
      ['Incoming F1', '251509380', '180', '251509367', '167'], ['Incoming F2', '251981369', '169', '251509362', '162'], ['Incoming F3', '251509379', '179', '251509361', '161'],
      ['Incoming F4', '251509368', '168', '251509372', '172'], ['Incoming F5', '251981368', '168', '251509377', '177'], ['Incoming F6', '251981370', '170', '251981372', '172'],
      ['Incoming F7', '251509363', '163', '251509381', '181'], ['Incoming F8', '251981371', '171', '251509374', '174'], ['Incoming F9', '251981388', '188', '251509378', '178'],
      ['Incoming F10', '251981373', '173', '251509373', '173'], ['Incoming F10', '251509375', '175', '251509376', '176']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Dynamic Fusion Co., Ltd (DMF_ Kampong Chhnang)', ['DMF'], MK6, pairs([
      ['Incoming F10', '251981383', '183', '251981345', '145'], ['Incoming F11', '251981348', '148', '253596968', '168']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Risen Energy (Cambodia) Battambang Co., Ltd (Risen Energy_Battambang)', ['Risen'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, [
      ...pairs([['F1', '56378834', '9834', '56378835', '9835'], ['F2', '56378836', '9836', '56378837', '9837'], ['F3', '56378838', '9838', '56378839', '9839'],
        ['F4', '56378840', '9840', '56378841', '9841'], ['F5', '56378842', '9842', '56378843', '9843'], ['F6', '56378844', '9844', '56378845', '9845'],
        ['Aux', '56378846', '9846', '56378847', '9847']]),
      ['ETH#1', M('S/N: 56378849', '9849')],
      ['ETH#2', B('S/N: 56378850', '9850')]]),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Ray Power Supply Co., Ltd (Ray Power_Banteay Meanchey)', ['Ray'], MK6, pairs([
      ['J01 (Earthing\nTransformer)', '250710673', '173', '250710672', '172'], ['J02 (Auxiliary\nTransformer)', '250710671', '171', '250710670', '170'],
      ['J03 (Incoming\nF1_Solar)', '250710664', '164', '250710665', '165'], ['J04 (Incoming\nF2_Solar)', '250710666', '166', '250317619', '119'],
      ['J05 (Incoming\nF3_Solar)', '250710668', '168', '250710669', '169']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Green Sustainable Ventures (Cambodia) Co., Ltd (GSV_Svay Rieng)', ['GSV'], { brand: 'EDMI', model: 'Mk6E', proto: 'Modbus' }, pairs([
      ['Incoming F1\n(H01 - STX1)', '920809277', '177', '920809278', '178'], ['Incoming F2\n(H03 - STX4)', '920809279', '179', '920809280', '180'],
      ['Harmonic Filter\n(H05)', '250691873', '173', '250691875', '175']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Prime Road Alternative (Cambodia) Co., Ltd (Prime Road_Kampong Chhnang)', ['Prime Road'], { brand: 'Landis+Gyr', model: 'E650 3P4W', proto: 'DLMS' }, pairs([
      ['Incoming F1', '55548513', '9513', '55548515', '9515'], ['Incoming F2', '55548514', '9514', '55580597', '1597'], ['Incoming F3', '55548500', '9500', '55580600', '1600'],
      ['Incoming F5', '55548498', '9498', '55548501', '9501']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Kampot Cement Co., Ltd (K Cement_Kampot)', ['K Cement'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, pairs([
      ['Incoming KCC1', '50454453', '5453', '50454455', '5455'], ['Incoming KCC2', '50454454', '5454', '50454457', '5457'], ['KPP Solar01', '54193774', '4774', '44133393', '4393'],
      ['KPP Solar02', '50768356', '9356', '50768355', '9355'], ['CM3-Solar01', '50768357', '9357', '50768358', '9358'], ['CM3-Solar02', '50768359', '9359', '50768353', '9353']])),
    sec('រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ Tai Seng Green Energy SEZ (Tai Seng_Svay Rieng)', ['Tai Seng'], { brand: 'Landis+Gyr', model: 'E650', proto: 'DLMS' }, pairs([
      ['Tai Seng Power Plant', '43839462', '10462', '43839463', '10463']])),
  ];

  return { PLANTS, DETAIL };
})();
