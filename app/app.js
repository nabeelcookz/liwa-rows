/* Liwa Rows prototype: a restaurant rents a growing row on a Liwa family farm and follows it live.
   Runs entirely in the browser. Data is stored in localStorage on this device only. */
(function () {
  'use strict';

  const STORE = 'liwa-rows-v2';
  const DAY = 864e5;
  const $app = document.getElementById('app');

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loc = () => (db.ui && db.ui.lang === 'ar') ? 'ar-AE-u-nu-latn' : 'en-GB';
  const fmtDate = iso => new Date(iso).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtTime = iso => new Date(iso).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const aed = n => 'AED ' + Math.round(n).toLocaleString('en-US');
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
  }

  /* ---------- language for farm and row-keeper screens ---------- */
  const T = {
    en: {
      farmTitle: 'Farm', farmLead: 'Accept restaurant bookings and log the work on each row.', youAre: 'You are', requests: 'New requests', noRequests: 'No new requests right now.',
      accept: 'Accept', decline: 'Decline', yourRows: 'Rows you grow', noRows: 'No rows yet. Accepted requests appear here.',
      logPlanting: 'Log planting', logInput: 'Log water or input', logHarvest: 'Log harvest', view: 'View row page',
      keeperTitle: 'Row keeper', keeperLead: 'Visit each row, take photos in the app and check the sensor. Each visit is added to the row\'s record.',
      startVisit: 'Start visit', lastVisit: 'Last visit', never: 'never', save: 'Save to record', cancel: 'Cancel',
      crop: 'Crop', date: 'Date', kind: 'What was applied', amount: 'Amount', organic: 'Organic or natural input', note: 'Note (optional)', kg: 'Harvest weight (kg)',
      photo: 'Take a photo of the row', photoHint: 'Opens the camera on a phone. The time and, if you allow it, the location are saved with the photo.',
      checks: 'Checklist', healthy: 'Plants look healthy', pests: 'No pests or disease seen', irrigation: 'Irrigation working', sensorOk: 'Sensor in place and working',
      location: 'Add my location to this visit', saved: 'Saved to the row\'s record', rowFor: 'Row for', lang: 'العربية',
      rowDays: 'Row day requests', rowDayFor: 'guests from', confirmDay: 'Confirm row day',
      confirmDecline: 'Decline this booking? The restaurant would have to send a new request.', termsFarm: 'If a crop fails, you replant when the season allows. You still receive the reservation fee, and the restaurant pays per kg only for what is delivered.',
      acceptedMsg: 'Accepted. Log the planting when it goes in.', dayMsg: 'Row day confirmed and added to the record.', kgMsg: 'Enter the weight in kg.', noGeo: 'Location not available; saving without it.', kgMax: 'That is more than one row can give in one harvest. Check the weight (200 kg at most).'
    },
    ar: {
      farmTitle: 'المزرعة', farmLead: 'اقبل حجوزات المطاعم وسجّل العمل في كل صف.', youAre: 'أنت', requests: 'طلبات جديدة', noRequests: 'لا توجد طلبات جديدة الآن.',
      accept: 'قبول', decline: 'رفض', yourRows: 'الصفوف التي تزرعها', noRows: 'لا توجد صفوف بعد. تظهر الطلبات المقبولة هنا.',
      logPlanting: 'تسجيل الزراعة', logInput: 'تسجيل الري أو التسميد', logHarvest: 'تسجيل الحصاد', view: 'صفحة الصف',
      keeperTitle: 'مسؤول الصف', keeperLead: 'زر كل صف، والتقط الصور من التطبيق، وافحص الحساس. تُضاف كل زيارة إلى سجل الصف.',
      startVisit: 'ابدأ الزيارة', lastVisit: 'آخر زيارة', never: 'لم تتم', save: 'حفظ في السجل', cancel: 'إلغاء',
      crop: 'المحصول', date: 'التاريخ', kind: 'ما الذي أُضيف', amount: 'الكمية', organic: 'مادة عضوية أو طبيعية', note: 'ملاحظة (اختياري)', kg: 'وزن الحصاد (كغ)',
      photo: 'التقط صورة للصف', photoHint: 'تفتح الكاميرا على الهاتف. يُحفظ الوقت، والموقع إذا سمحت، مع الصورة.',
      checks: 'قائمة الفحص', healthy: 'النباتات بحالة جيدة', pests: 'لا آفات أو أمراض', irrigation: 'الري يعمل', sensorOk: 'الحساس في مكانه ويعمل',
      location: 'أضف موقعي إلى هذه الزيارة', saved: 'حُفظ في سجل الصف', rowFor: 'صف لـ', lang: 'English',
      rowDays: 'طلبات يوم الصف', rowDayFor: 'ضيوف من', confirmDay: 'تأكيد يوم الصف',
      confirmDecline: 'رفض هذا الحجز؟ سيحتاج المطعم إلى إرسال طلب جديد.', termsFarm: 'إذا فشل المحصول فإنك تعيد الزراعة عندما يسمح الموسم. وتستلم رسوم حجز الصف في كل الأحوال، ولا يدفع المطعم عن الكيلوغرام إلا ما سُلِّم فعلاً.',
      acceptedMsg: 'تم القبول. سجّل الزراعة عند تنفيذها.', dayMsg: 'تم تأكيد يوم الصف وأُضيف إلى السجل.', kgMsg: 'أدخل الوزن بالكيلوغرام.', noGeo: 'الموقع غير متاح؛ سيُحفظ بدونه.', kgMax: 'هذا أكثر مما يعطيه صف واحد في حصاد واحد. تحقق من الوزن (٢٠٠ كغ كحد أقصى).'
    }
  };
  const tr = k => (T[db.ui.lang] || T.en)[k] || T.en[k] || k;
  // display-only Arabic for farm and row-keeper screens; stored record values stay English so hashes are unchanged
  const AR = {"Cherry tomatoes": "طماطم كرزية", "Cucumbers": "خيار", "Rocket (jarjeer)": "جرجير", "Mint": "نعناع", "Coriander": "كزبرة", "Okra": "بامية", "Zucchini": "كوسا", "Heritage tomatoes": "طماطم بلدية", "Capsicum": "فلفل رومي", "Eggplant": "باذنجان", "Dill": "شبت", "Lettuce": "خس", "Purslane (baqla)": "بقلة", "Radish": "فجل", "Spinach": "سبانخ", "Demo farm A": "المزرعة التجريبية أ", "Demo farm B": "المزرعة التجريبية ب", "Demo farm C": "المزرعة التجريبية ج", "Mezaira'a, Liwa": "مزيرعة، ليوا", "Hamim, Liwa": "حميم، ليوا", "Arada, Liwa": "عرادة، ليوا", "Demo restaurant, Dubai": "مطعم تجريبي، دبي", "Waiting for the farm": "بانتظار المزرعة", "Accepted, not planted yet": "مقبول، لم يُزرع بعد", "Growing": "قيد النمو", "Harvesting": "قيد الحصاد", "Declined by the farm": "رفضته المزرعة", "season": "موسم", "4 weeks": "٤ أسابيع", "Monday": "الاثنين", "Tuesday": "الثلاثاء", "Wednesday": "الأربعاء", "Thursday": "الخميس", "Friday": "الجمعة", "Saturday": "السبت", "Sunday": "الأحد", "Irrigation": "ري", "Compost": "سماد عضوي", "Manure": "روث", "Fertiliser": "سماد", "Neem oil spray": "رش زيت النيم", "Other pest control": "مكافحة آفات أخرى", "Other": "أخرى", "Seedlings transplanted": "نُقلت الشتلات", "40 kg, 2 L, 30 minutes": "٤٠ كغ، لترين، ٣٠ دقيقة", "Restaurant": "المطعم", "Farm": "المزرعة", "Row keeper": "مسؤول الصف", "Live record": "السجل المباشر"};

  Object.assign(AR, {
    '← Back': '→ رجوع', 'row to be assigned': 'سيُحدَّد الصف', 'trial month': 'شهر تجريبي', 'full season': 'موسم كامل',
    'Menu card': 'بطاقة القائمة', 'Download record': 'تنزيل السجل', 'Row status': 'حالة الصف', 'Requested': 'مطلوب', 'Accepted': 'مقبول',
    'harvested so far': 'تم حصاده حتى الآن', 'photos': 'صور', 'delivery day': 'يوم التسليم', 'Harvest on its way': 'الحصاد في الطريق',
    'Confirm delivery received': 'تأكيد استلام التوصيل', 'Photos from the row': 'صور من الصف',
    'No photos yet. The row keeper adds them on each visit.': 'لا توجد صور بعد. يضيفها مسؤول الصف في كل زيارة.',
    'location saved': 'تم حفظ الموقع', 'Example photo, not this row.': 'صورة مثال وليست من هذا الصف.', 'Example photo': 'صورة مثال', 'Row photo taken': 'صورة الصف بتاريخ',
    'Harvests': 'الحصاد', 'total so far': 'المجموع حتى الآن', 'Date': 'التاريخ', 'Crop': 'المحصول', 'No harvest yet.': 'لا حصاد بعد.',
    'Soil sensor': 'حساس التربة', 'Simulated readings': 'قراءات محاكاة', 'Full record and tamper check': 'السجل الكامل وفحص التلاعب', 'Check the record': 'افحص السجل',
    'tamper note': 'سجل مقاوم للتلاعب: يحمل كل إدخال بصمة للإدخال الذي قبله، فإذا عُدِّل إدخال قديم يفشل الفحص ويُظهر مكانه. يثبت الفحص أن الإدخالات لم تتغير بعد حفظها، ولا يثبت أنها كانت صحيحة عند إدخالها. وفي هذا النموذج يبقى السجل على هذا الجهاز فقط.',
    'Record intact.': 'السجل سليم.', 'the link to the entry before it is broken': 'الرابط مع الإدخال السابق مكسور', 'it was changed after it was saved': 'تم تغييره بعد حفظه',
    'Checked': 'تم الفحص', 'Sensor': 'الحساس', 'demo': 'تجريبي',
    'Soil moisture': 'رطوبة التربة', 'Soil temperature': 'حرارة التربة', 'Soil salinity (EC)': 'ملوحة التربة (EC)',
    'No sensor readings yet. Readings appear once the sensor is installed.': 'لا توجد قراءات بعد. تظهر القراءات بعد تركيب الحساس.',
    'Last reading': 'آخر قراءة', 'simulated sensor': 'حساس محاكى', '(no hardware connected yet)': '(لم يُوصَل أي جهاز بعد)',
    '7-day range': 'المدى خلال 7 أيام', 'Simulated sensor: a new reading every 5 seconds': 'حساس محاكى: قراءة جديدة كل 5 ثوانٍ',
    'Row day: visit your row': 'يوم الصف: زر صفّك',
    'Bring your team and diners to Liwa to harvest the row with the farm family. The row keeper guides the visit.': 'أحضر فريقك وضيوفك إلى ليوا لحصاد الصف مع عائلة المزرعة. يرشدكم مسؤول الصف في الزيارة.',
    'Guests': 'الضيوف', 'Note (optional)': 'ملاحظة (اختياري)', 'Request a row day': 'اطلب يوم صف',
    'Delivery confirmed and added to the record.': 'تم تأكيد التوصيل وأُضيف إلى السجل.',
    'Row day requested. Switch to Farm to confirm it.': 'تم طلب يوم الصف. انتقل إلى المزرعة لتأكيده.',
    'Choose a date and the number of guests.': 'اختر التاريخ وعدد الضيوف.', 'Received.': 'تم الاستلام.', 'Row not found.': 'لم يُعثر على الصف.'
  });
  const L = s => db.ui.lang !== 'ar' ? s : AR[s] || String(s).replace(/^Row (\d+)$/, 'الصف $1');
  const crops = r => r.crops.map(L).join(db.ui.lang === 'ar' ? '، ' : ', ');

  /* ---------- photos: openly licensed, from Wikimedia Commons, credited on the About page ---------- */
  const WM = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
  const PHOTOS = {
    oasis: { src: WM + '3/38/Liwa_Oasis_-_panoramio_%281%29.jpg/960px-Liwa_Oasis_-_panoramio_%281%29.jpg', alt: 'Farms and date palms between the dunes of Liwa Oasis', credit: 'Xiaotong Gao, CC BY-SA 3.0, Wikimedia Commons', page: 'https://commons.wikimedia.org/wiki/File:Liwa_Oasis_-_panoramio_(1).jpg', where: 'Liwa Oasis' },
    palms: { src: WM + 'a/a2/Liwa_%D8%B4%D9%8A%D8%A7_-_panoramio.jpg/960px-Liwa_%D8%B4%D9%8A%D8%A7_-_panoramio.jpg', alt: 'Date palm farm in Liwa', credit: 'greeeen2008, CC BY 3.0, Wikimedia Commons', page: 'https://commons.wikimedia.org/wiki/File:Liwa_%D8%B4%D9%8A%D8%A7_-_panoramio.jpg', where: 'Liwa' },
    rows: { src: WM + '7/79/Rows_of_vegetables_in_a_plastic_greenhouse%2C_Jordan_Valley%2C_Jordan%2C_2018.jpg/960px-Rows_of_vegetables_in_a_plastic_greenhouse%2C_Jordan_Valley%2C_Jordan%2C_2018.jpg', alt: 'Rows of vegetables in a greenhouse', credit: 'MENA Water Review, CC BY 4.0, Wikimedia Commons', page: 'https://commons.wikimedia.org/wiki/File:Rows_of_vegetables_in_a_plastic_greenhouse,_Jordan_Valley,_Jordan,_2018.jpg', where: 'Jordan Valley (example only)' },
    tomatoes: { src: WM + '7/7b/Cherry_tomatoes_ripening_on_the_vine_on_the_%C3%8Ele_d%27Orl%C3%A9ans.jpg/960px-Cherry_tomatoes_ripening_on_the_vine_on_the_%C3%8Ele_d%27Orl%C3%A9ans.jpg', alt: 'Cherry tomatoes ripening on the vine', credit: 'Wilfredo Rodríguez, CC0, Wikimedia Commons', page: "https://commons.wikimedia.org/wiki/File:Cherry_tomatoes_ripening_on_the_vine_on_the_%C3%8Ele_d'Orl%C3%A9ans.jpg", where: 'example only' },
    salad: { src: WM + '1/1e/Coleslaw_with_rocket_%28arugula%29_and_lemon_dressing.jpg/960px-Coleslaw_with_rocket_%28arugula%29_and_lemon_dressing.jpg', alt: 'A salad made with rocket leaves', credit: 'Horacio Cambeiro, CC BY-SA 3.0, Wikimedia Commons', page: 'https://commons.wikimedia.org/wiki/File:Coleslaw_with_rocket_(arugula)_and_lemon_dressing.jpg', where: 'example only' }
  };
  const pic = (k, cls) => { const p = PHOTOS[k]; return `<figure class="pic ${cls || ''}" tabindex="0"><img src="${p.src}" alt="${esc(p.alt)}" loading="lazy"><figcaption>Photo: ${esc(p.credit)}</figcaption></figure>`; };

  /* ---------- data ---------- */
  // Pay mostly for what you receive: a small fixed fee to reserve the row, then a price per kg delivered.
  // Local vegetables sell for roughly AED 4-9 per kg in UAE shops; the per-kg price adds a premium for grown-to-order produce.
  const PRICE_DEFAULTS = { reservation: 100, keeperPerVisit: 40, visitsPerMonth: 2, pricePerKg: 10, kgPerMonth: 40, deliveryPerDrop: 15, dropsPerMonth: 4, platformPct: 8 };

  function canon(e) { return JSON.stringify({ i: e.i, t: e.t, type: e.type, by: e.by, data: e.data }); }
  function chain(list, type, by, data, t) {
    const prev = list.length ? list.at(-1).hash : 'GENESIS';
    const e = { i: list.length, t: t || new Date().toISOString(), type, by, data };
    e.prev = prev; e.hash = window.sha256(prev + canon(e));
    list.push(e); return e;
  }

  function simulateReading(time, ec0) {
    const d = new Date(time);
    const hour = d.getHours() + d.getMinutes() / 60;
    const sinceIrrigation = ((hour - 6) + 24) % 24; // irrigation at 06:00 each day
    const moisture = 34 - Math.min(sinceIrrigation, 22) * 0.62 + (Math.sin(time / 3.7e6) * 0.8);
    const temp = 21 + 5 * Math.sin((hour - 9) / 24 * 2 * Math.PI) + Math.sin(time / 9.1e6) * 0.6;
    const ec = ec0 + Math.sin(time / 2.1e8) * 0.15 + (sinceIrrigation / 24) * 0.25;
    return { t: new Date(time).toISOString(), moisture: +moisture.toFixed(1), tempC: +temp.toFixed(1), ec: +ec.toFixed(2), simulated: true };
  }

  function seed() {
    const now = Date.now();
    const db = {
      version: 1,
      ui: { role: 'restaurant', lang: 'en', farmId: 'f1', restaurant: 'Demo restaurant, Dubai' },
      prices: { ...PRICE_DEFAULTS },
      farms: [
        { id: 'f1', name: 'Demo farm A', area: "Mezaira'a, Liwa", note: 'Family farm with open field and one greenhouse.', crops: ['Cherry tomatoes', 'Cucumbers', 'Rocket (jarjeer)', 'Mint', 'Coriander', 'Okra', 'Zucchini'], rowsFree: 4, rowLength: 30, photo: 'palms' },
        { id: 'f2', name: 'Demo farm B', area: 'Hamim, Liwa', note: 'Family farm, open field, date palms on the border.', crops: ['Heritage tomatoes', 'Capsicum', 'Eggplant', 'Dill', 'Lettuce'], rowsFree: 2, rowLength: 25, photo: 'oasis' },
        { id: 'f3', name: 'Demo farm C', area: 'Arada, Liwa', note: 'Family farm with a shade-net house.', crops: ['Rocket (jarjeer)', 'Purslane (baqla)', 'Mint', 'Radish', 'Spinach'], rowsFree: 3, rowLength: 30, photo: 'rows' }
      ],
      rows: [],
      logs: {},
      sensor: {}
    };
    const start = now - 23 * DAY;
    const r = { id: 'r1', farmId: 'f1', label: 'Row 3', restaurant: 'Demo restaurant, Dubai', crops: ['Rocket (jarjeer)', 'Cherry tomatoes'], plan: 'season', deliveryDay: 'Thursday', created: new Date(start).toISOString(), demo: true };
    db.rows.push(r);
    const L = db.logs.r1 = [];
    const at = d => new Date(start + d * DAY + 9 * 3600e3).toISOString();
    chain(L, 'booked', 'restaurant', { restaurant: r.restaurant, crops: r.crops, plan: 'season', deliveryDay: 'Thursday', demo: true }, at(0));
    chain(L, 'accepted', 'farm', { farm: 'Demo farm A', row: 'Row 3', demo: true }, at(1));
    chain(L, 'planted', 'farm', { crop: 'Rocket (jarjeer)', note: 'Direct-sown', demo: true }, at(2));
    chain(L, 'planted', 'farm', { crop: 'Cherry tomatoes', note: 'Seedlings transplanted', demo: true }, at(2));
    chain(L, 'input', 'farm', { kind: 'Compost', amount: '40 kg', organic: true, demo: true }, at(3));
    chain(L, 'visit', 'keeper', { checks: { healthy: true, pests: true, irrigation: true, sensorOk: true }, note: 'Germination even along the row.', photoKey: 'rows', demo: true }, at(8));
    chain(L, 'input', 'farm', { kind: 'Neem oil spray', amount: '2 L', organic: true, demo: true }, at(12));
    chain(L, 'visit', 'keeper', { checks: { healthy: true, pests: false, irrigation: true, sensorOk: true }, note: 'A few aphids on two tomato plants; farm sprayed neem oil.', photoKey: 'tomatoes', demo: true }, at(12));
    chain(L, 'harvest', 'farm', { crop: 'Rocket (jarjeer)', kg: 3.8, demo: true }, at(21));
    chain(L, 'delivered', 'restaurant', { note: 'Received in good condition.', demo: true }, new Date(start + 21 * DAY + 17 * 3600e3).toISOString());
    const S = db.sensor.r1 = [];
    for (let t = now - 7 * DAY; t <= now; t += 3 * 3600e3) S.push(simulateReading(t, 2.4));
    return db;
  }

  function load() {
    try { const raw = localStorage.getItem(STORE); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(db)); return true; }
    catch (e) { toast('Could not save. The browser storage may be full: remove some photos or reset the demo.'); return false; }
  }
  let db = load() || seed();
  db.farms.forEach((f, i) => { f.photo = f.photo || ['palms', 'oasis', 'rows'][i % 3]; });
  db.ui = db.ui || {}; db.prices = { ...PRICE_DEFAULTS, ...(db.prices || {}) };
  save();

  const farmOf = id => db.farms.find(f => f.id === id);
  const rowOf = id => db.rows.find(r => r.id === id);
  const logOf = id => (db.logs[id] = db.logs[id] || []);

  function addEntry(rowId, type, by, data) { const e = chain(logOf(rowId), type, by, data); save(); return e; }

  function verify(rowId) {
    let prev = 'GENESIS';
    for (const e of logOf(rowId)) {
      if (e.prev !== prev) return { ok: false, at: e.i, why: 'the link to the entry before it is broken' };
      if (window.sha256(prev + canon(e)) !== e.hash) return { ok: false, at: e.i, why: 'it was changed after it was saved' };
      prev = e.hash;
    }
    return { ok: true, count: logOf(rowId).length, last: prev };
  }

  function statusOf(rowId) {
    const types = logOf(rowId).map(e => e.type);
    if (types.includes('declined')) return 'declined';
    if (types.includes('harvest')) return 'harvesting';
    if (types.includes('planted')) return 'growing';
    if (types.includes('accepted')) return 'accepted';
    return 'requested';
  }
  const STATUS_LABEL = { requested: 'Waiting for the farm', accepted: 'Accepted, not planted yet', growing: 'Growing', harvesting: 'Harvesting', declined: 'Declined by the farm' };
  const STEPS = ['requested', 'accepted', 'growing', 'harvesting'];
  const STEP_LABEL = { requested: 'Requested', accepted: 'Accepted', growing: 'Growing', harvesting: 'Harvesting' };

  function fee(plan) {
    const p = db.prices;
    const fixed = p.reservation + p.keeperPerVisit * p.visitsPerMonth;
    const produce = p.pricePerKg * p.kgPerMonth;
    const delivery = p.deliveryPerDrop * p.dropsPerMonth;
    const platform = (fixed + produce) * p.platformPct / 100;
    const discount = plan === 'trial' ? p.reservation : 0; // first month: no reservation fee; the platform pays it, so the farm still gets it
    const total = fixed + produce + delivery + platform - discount;
    const parts = [
      [`Row reservation and ${p.visitsPerMonth} photo visits by the row keeper`, fixed],
      [`Produce: about ${p.kgPerMonth} kg × ${aed(p.pricePerKg)} per kg`, produce],
      [`Chilled delivery: ${p.dropsPerMonth} weekly drops × ${aed(p.deliveryPerDrop)}`, delivery],
      [`Platform fee (${p.platformPct}%)`, platform]
    ];
    return { parts, discount, total, fixed, perKg: total / p.kgPerMonth, perDish: total / (p.kgPerMonth * 10), toLiwa: fixed + produce };
  }

  /* ---------- sensor simulator ---------- */
  let simTimer = null;
  function startSim(rowId, onTick) {
    stopSim();
    simTimer = setInterval(() => {
      const S = db.sensor[rowId] = db.sensor[rowId] || [];
      S.push(simulateReading(Date.now(), 2.4));
      if (S.length > 400) S.splice(0, S.length - 400);
      save(); onTick();
    }, 5000);
  }
  function stopSim() { if (simTimer) { clearInterval(simTimer); simTimer = null; } }

  function sparkline(values, color) {
    if (values.length < 2) return '<svg viewBox="0 0 200 56" aria-hidden="true"></svg>';
    const min = Math.min(...values), max = Math.max(...values), span = (max - min) || 1;
    const pts = values.map((v, i) => `${(i / (values.length - 1) * 196 + 2).toFixed(1)},${(52 - (v - min) / span * 46).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" style="stroke:${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  function ensureSensor(rowId) {
    const planted = logOf(rowId).find(e => e.type === 'planted');
    if (!planted) return;
    const S = db.sensor[rowId] = db.sensor[rowId] || [];
    const step = 30 * 60e3, now = Date.now();
    let t = S.length ? Date.parse(S.at(-1).t) + step : Date.parse(planted.t);
    if (now - t > 8 * DAY) t = now - 8 * DAY;
    let added = 0;
    for (; t <= now; t += step) { S.push(simulateReading(t, 2.4)); added++; }
    if (S.length > 600) S.splice(0, S.length - 600);
    if (added) save();
  }

  function sensorBlock(rowId) {
    ensureSensor(rowId);
    const A = db.ui.lang === 'ar', S = (db.sensor[rowId] || []);
    if (!S.length) return `<div class="empty">${L('No sensor readings yet. Readings appear once the sensor is installed.')}</div>`;
    const last = S.at(-1);
    const recent = S.filter(r => Date.parse(r.t) > Date.now() - 7 * DAY);
    const few = recent.length < 6;
    const range = k => { if (few) return A ? `نجمع القراءات (${recent.length} حتى الآن)` : `collecting readings (${recent.length} so far)`; const v = recent.map(r => r[k]); return `${L('7-day range')} ${Math.min(...v)}–${Math.max(...v)}`; };
    return `
      <div class="sensors">
        <div class="sensor"><div class="muted">${L('Soil moisture')}</div><div class="val">${last.moisture}<small> %</small></div>${sparkline(recent.map(r => r.moisture), 'var(--blue)')}<div class="muted">${range('moisture')}${few ? '' : ' %'}</div></div>
        <div class="sensor"><div class="muted">${L('Soil temperature')}</div><div class="val">${last.tempC}<small> °C</small></div>${sparkline(recent.map(r => r.tempC), 'var(--amber)')}<div class="muted">${range('tempC')}${few ? '' : ' °C'}</div></div>
        <div class="sensor"><div class="muted">${L('Soil salinity (EC)')}</div><div class="val">${last.ec}<small> dS/m</small></div>${sparkline(recent.map(r => r.ec), 'var(--green)')}<div class="muted">${range('ec')}${few ? '' : ' dS/m'}</div></div>
      </div>
      <p class="muted" style="margin:8px 0 0"><span class="live-dot" aria-hidden="true"></span> ${L('Last reading')} ${fmtTime(last.t)}${last.simulated ? ` · <b>${L('simulated sensor')}</b> ${L('(no hardware connected yet)')}` : ''}</p>`;
  }

  /* ---------- describing record entries ---------- */
  function describe(e) {
    const d = e.data || {}, A = db.ui.lang === 'ar';
    if (A) {
      const bad = e.type === 'visit' ? ['healthy', 'pests', 'irrigation', 'sensorOk'].filter(k => (d.checks || {})[k] === false) : [];
      switch (e.type) {
        case 'booked': return `<b>تم حجز الصف</b> بواسطة <bdi>${esc(L(d.restaurant))}</bdi> · <bdi>${esc((d.crops || []).map(L).join('، '))}</bdi> · ${d.plan === 'trial' ? 'تجربة لأربعة أسابيع' : 'موسم'} · التسليم يوم ${esc(L(d.deliveryDay))}`;
        case 'accepted': return `<b>قبلت المزرعة</b> · <bdi>${esc(L(d.farm))}، ${esc(L(d.row))}</bdi>`;
        case 'declined': return `<b>رفضت المزرعة</b>${d.note ? ' · ' + esc(d.note) : ''}`;
        case 'planted': return `<b>تمت الزراعة</b> <bdi>${esc(L(d.crop))}</bdi>${d.note ? ' · ' + esc(L(d.note)) : ''}`;
        case 'input': return `<b>إدخال</b> ${esc(L(d.kind))}${d.amount ? ' · ' + esc(L(d.amount)) : ''}${d.organic ? ' · <span class="pill green">عضوي أو طبيعي</span>' : ''}${d.note ? ' · ' + esc(d.note) : ''}`;
        case 'visit': return `<b>زيارة مسؤول الصف</b> · ${bad.length ? `<span class="pill sand">${bad.length} ${bad.length > 1 ? 'مشكلات' : 'مشكلة'} مسجلة</span>` : '<span class="pill green">اجتازت كل الفحوصات</span>'}${d.photo ? ' · صورة' : ''}${d.geo ? ` · الموقع <span class="mono">${d.geo.lat.toFixed(4)}, ${d.geo.lon.toFixed(4)}</span>` : ''}${d.note ? '<br>' + esc(d.note) : ''}`;
        case 'harvest': return `<b>حصاد</b> <bdi>${esc(L(d.crop))}</bdi> · ${Number(d.kg).toFixed(1)} كغ`;
        case 'rowday': return `<b>طلب يوم صف</b> · ${esc(d.date)} · ${Number(d.guests)} ضيفاً (الطاهي والفريق والضيوف)${d.note ? ' · ' + esc(d.note) : ''}`;
        case 'rowday-confirmed': return `<b>أكدت المزرعة يوم الصف</b> · ${esc(d.date)} · يرشد مسؤول الصف الزيارة`;
        case 'delivered': return `<b>استلم المطعم التوصيل</b>${d.note ? ' · ' + esc(L(d.note)) : ''}`;
        default: return `<b>${esc(e.type)}</b>`;
      }
    }
    switch (e.type) {
      case 'booked': return `<b>Row booked</b> by ${esc(d.restaurant)} · ${esc((d.crops || []).join(', '))} · ${d.plan === 'trial' ? '4-week trial' : 'season'} · deliveries on ${esc(d.deliveryDay)}`;
      case 'accepted': return `<b>Farm accepted</b> · ${esc(d.farm)}, ${esc(d.row)}`;
      case 'declined': return `<b>Farm declined</b>${d.note ? ' · ' + esc(d.note) : ''}`;
      case 'planted': return `<b>Planted</b> ${esc(d.crop)}${d.note ? ' · ' + esc(d.note) : ''}`;
      case 'input': return `<b>Input</b> ${esc(d.kind)}${d.amount ? ' · ' + esc(d.amount) : ''}${d.organic ? ' · <span class="pill green">organic or natural</span>' : ''}${d.note ? ' · ' + esc(d.note) : ''}`;
      case 'visit': {
        const c = d.checks || {}; const bad = ['healthy', 'pests', 'irrigation', 'sensorOk'].filter(k => c[k] === false);
        return `<b>Row keeper visit</b> · ${bad.length ? `<span class="pill sand">${bad.length} issue${bad.length > 1 ? 's' : ''} flagged</span>` : '<span class="pill green">all checks passed</span>'}${d.photo ? ' · photo' : ''}${d.geo ? ` · location <span class="mono">${d.geo.lat.toFixed(4)}, ${d.geo.lon.toFixed(4)}</span>` : ''}${d.note ? '<br>' + esc(d.note) : ''}`;
      }
      case 'harvest': return `<b>Harvest</b> ${esc(d.crop)} · ${Number(d.kg).toFixed(1)} kg`;
      case 'rowday': return `<b>Row day requested</b> · ${esc(d.date)} · ${Number(d.guests)} guests (chef, team and diners)${d.note ? ' · ' + esc(d.note) : ''}`;
      case 'rowday-confirmed': return `<b>Row day confirmed by the farm</b> · ${esc(d.date)} · row keeper guides the visit`;
      case 'delivered': return `<b>Delivery received</b> by the restaurant${d.note ? ' · ' + esc(d.note) : ''}`;
      default: return `<b>${esc(e.type)}</b>`;
    }
  }
  const WHO = { restaurant: 'Restaurant', farm: 'Farm', keeper: 'Row keeper', sensor: 'Sensor' };

  /* ---------- views ---------- */
  let navRole = null;
  function setRoleNav(role) {
    navRole = role;
    document.querySelectorAll('.roles a').forEach(a => { if (a.dataset.role === role) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    moveIndicator();
  }
  function moveIndicator() {
    const a = document.querySelector(`.roles a[data-role="${navRole}"]`), i = document.querySelector('.roles .ind');
    i.style.opacity = a ? 1 : 0;
    if (a) i.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth / 100})`;
  }
  const bannerEl = document.querySelector('.demo-banner p'), bannerEn = bannerEl.innerHTML;
  function chromeLang(view) {
    const ar = db.ui.lang === 'ar' && ['farm', 'keeper', 'log', 'row'].includes(view);
    const en = { restaurant: 'Restaurant', farm: 'Farm', keeper: 'Row keeper', record: 'Live record' };
    document.querySelectorAll('.roles a').forEach(a => { a.textContent = ar ? AR[en[a.dataset.role]] : en[a.dataset.role]; });
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.querySelector('.roles').dir = bannerEl.dir = ar ? 'rtl' : 'ltr';
    bannerEl.innerHTML = ar ? '<b>نسخة تجريبية:</b> المزارع والأسعار والصور أمثلة. <a href="#/about">المزيد</a>' : bannerEn;
    moveIndicator();
  }

  function viewHome() {
    setRoleNav(null);
    return `
      <section class="hero-photo">
        <img src="${PHOTOS.oasis.src}" alt="${esc(PHOTOS.oasis.alt)}">
        <div class="hero-text">
          <div class="kicker">Tatweer Hackathon · Track 2: Community</div>
          <h1>Your restaurant's own row on a Liwa farm</h1>
          <p class="lead">A restaurant rents a row on a Liwa family farm. The farm grows what the chef asks for, and the chef watches it grow on their phone.</p>
          <div class="btns"><button class="btn primary big" id="tourstart">Take the 2-minute tour</button><a class="btn" href="#/restaurant">Explore on my own</a></div>
        </div>
        <small class="hero-credit">Liwa Oasis. Photo: ${esc(PHOTOS.oasis.credit)}</small>
      </section>
      <section class="section">
        <h2>How it works</h2>
        <div class="grid grid-3 how-cards">
          <div class="card"><div class="how-n">1</div>${pic('salad')}<h3>The chef books a row</h3><p class="muted">Pick the crops. Pay a small monthly fee, then pay per kilo delivered.</p></div>
          <div class="card"><div class="how-n">2</div>${pic('palms')}<h3>A Liwa family farm grows it</h3><p class="muted">The farm logs planting and harvests. A young person from Liwa visits and takes photos.</p></div>
          <div class="card"><div class="how-n">3</div>${pic('tomatoes')}<h3>The kitchen gets it every week</h3><p class="muted">Chilled delivery, a live page for the row, and a row day for diners to visit Liwa.</p></div>
        </div>
      </section>`;
  }

  function rowCard(r) {
    const f = farmOf(r.farmId), st = statusOf(r.id), S = db.sensor[r.id] || [], last = S.at(-1);
    const harvested = logOf(r.id).filter(e => e.type === 'harvest').reduce((s, e) => s + Number(e.data.kg || 0), 0);
    const pill = st === 'requested' ? 'sand' : st === 'declined' ? 'red' : 'green';
    return `<a href="#/row/${r.id}" style="text-decoration:none;color:inherit"><div class="card">
      <div class="row-head"><div><h3>${esc(f.name)} · ${esc(r.label || 'Row to be assigned')}</h3><div class="muted">${esc(f.area)} · ${esc(r.crops.join(', '))}</div></div><span class="pill ${pill}">${STATUS_LABEL[st]}</span></div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:12px">
        <div class="stat"><b>${last ? last.moisture + '%' : '–'}</b><span>soil moisture</span></div>
        <div class="stat"><b>${harvested.toFixed(1)} kg</b><span>harvested</span></div>
        <div class="stat"><b>${esc(r.deliveryDay)}</b><span>delivery day</span></div>
      </div></div></a>`;
  }

  function viewRestaurant() {
    db.ui.role = 'restaurant'; save(); setRoleNav('restaurant');
    const mine = db.rows.filter(r => r.restaurant === db.ui.restaurant);
    return `
      <div class="row-head"><div><div class="kicker">Restaurant</div><h1>Your rows in Liwa</h1><p class="lead">Signed in as <b>${esc(db.ui.restaurant)}</b>. Each row is grown only for you.</p></div>
      <a class="btn primary" href="#/restaurant/farms">Rent a new row</a></div>
      ${mine.length ? `<div class="grid grid-2">${mine.map(rowCard).join('')}</div>` : '<div class="empty">You have no rows yet. <a href="#/restaurant/farms">Rent your first row</a>.</div>'}`;
  }

  function viewFarms() {
    setRoleNav('restaurant');
    return `
      <a href="#/restaurant" class="muted">← Your rows</a>
      <h1>Choose a Liwa farm</h1>
      <p class="lead">Pick a farm. Each one shows what it can grow this season.</p>
      <div class="grid grid-2">${db.farms.map(f => `
        <div class="card farm-card">
          ${pic(f.photo || 'palms', 'card-pic')}
          <div class="row-head"><div><h3>${esc(f.name)}</h3><div class="muted">${esc(f.area)}</div></div><span class="pill ${f.rowsFree ? 'green' : 'red'}">${f.rowsFree} row${f.rowsFree === 1 ? '' : 's'} free</span></div>
          <p style="margin:10px 0">${esc(f.note)}</p>
          <div class="chips" style="margin-bottom:12px">${f.crops.map(c => `<span class="pill">${esc(c)}</span>`).join('')}</div>
          <a class="btn primary" href="#/restaurant/book/${f.id}" ${f.rowsFree ? '' : 'aria-disabled="true"'}>Rent a row here</a>
        </div>`).join('')}</div>`;
  }

  function feeTable(plan) {
    const x = fee(plan);
    return `<div class="price-big"><b>${aed(x.total)}</b><span>a month, for about ${db.prices.kgPerMonth} kg</span></div>
      <p class="price-dish">About <b>AED ${x.perDish.toFixed(2)} per dish</b> (100 g of produce on a plate)</p>
      <details class="fee-details"><summary>See the breakdown</summary>
      <table class="fee">${x.parts.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${aed(v)}</td></tr>`).join('')}
      ${x.discount ? `<tr><td>First month: no reservation fee (the platform pays it to the farm)</td><td>− ${aed(x.discount)}</td></tr>` : ''}
      <tr class="total"><td>Per month</td><td>${aed(x.total)}</td></tr></table>
      <p class="muted" style="margin:8px 0 0">You pay mainly for what is delivered: if the row gives less, you pay less. ${aed(x.toLiwa)} of it stays in Liwa with the farm family and the row keeper. Local vegetables cost roughly AED 4–9 per kg in UAE shops; the extra pays for a row grown only for you, with photos and delivery. <b>Illustrative prices:</b> a restaurant owner and a farm owner have reviewed them, and they are not quotes.</p></details>`;
  }

  function viewBook(farmId) {
    setRoleNav('restaurant');
    const f = farmOf(farmId);
    if (!f) return '<p>Farm not found.</p>';
    return `
      <a href="#/restaurant/farms" class="muted">← All farms</a>
      <h1>Rent a row at ${esc(f.name)}</h1>
      <p class="lead">${esc(f.area)} · ${esc(f.note)}</p>
      <div class="grid" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start" id="bookgrid">
        <form class="card" id="bookform">
          <label class="field"><span>Restaurant name</span><input type="text" name="restaurant" required value="${esc(db.ui.restaurant)}"></label>
          <fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">Crops to grow (up to 3)</legend>
            <div class="chips">${f.crops.map((c, i) => `<label class="chip-check"><input type="checkbox" name="crops" value="${esc(c)}" ${i === 0 ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div>
            <small class="muted" id="cropmsg"></small></fieldset>
          <fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">How long</legend>
            <div class="options">
              <label class="option"><input type="radio" name="plan" value="trial" checked><span><b>Try it for a month</b><br><span class="muted">No reservation fee in the first month.</span></span></label>
              <label class="option"><input type="radio" name="plan" value="season"><span><b>A full season</b><br><span class="muted">October to April, ready for your menu.</span></span></label>
            </div></fieldset>
          <input type="hidden" name="deliveryDay" value="Thursday">
          <p class="muted" style="margin:0 0 14px">Deliveries come every Thursday in a shared chilled van.</p>
          <button class="btn primary big" type="submit">Book this row</button>
        </form>
        <div class="card" id="feecard"><h2>What it costs</h2><div id="feetable">${feeTable('trial')}</div>
          <h3 style="margin-top:20px">If something goes wrong</h3>
          <ul class="terms" style="margin:8px 0;padding-left:18px">
            <li>If a crop fails because of weather, heat or pests, the farm replants when the season allows. You pay per kg only for what is delivered, and you can end the plan after a month with no harvest.</li>
            <li>If a weekly delivery is more than a day late, that drop's ${aed(db.prices.deliveryPerDrop)} delivery charge is not billed.</li>
            <li>Every harvest, photo and delivery goes into the row's record, so both sides can see what happened.</li></ul>
          <p class="muted small" style="margin:0">Proposed terms for the pilot. We will agree final terms with each farm and restaurant.</p></div>
      </div>`;
  }

  function bindBook(farmId) {
    const form = document.getElementById('bookform'); if (!form) return;
    const f = farmOf(farmId);
    const mq = window.matchMedia('(max-width: 760px)');
    const grid = document.getElementById('bookgrid');
    const lay = () => { grid.style.gridTemplateColumns = mq.matches ? '1fr' : 'minmax(0,1.3fr) minmax(0,1fr)'; };
    lay(); mq.addEventListener('change', lay);
    form.addEventListener('change', () => {
      const plan = form.plan.value; document.getElementById('feetable').innerHTML = feeTable(plan);
      const n = form.querySelectorAll('input[name=crops]:checked').length;
      document.getElementById('cropmsg').textContent = n > 3 ? 'Choose up to 3 crops.' : '';
    });
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const crops = [...form.querySelectorAll('input[name=crops]:checked')].map(i => i.value);
      if (!crops.length || crops.length > 3) { toast('Choose between 1 and 3 crops.'); return; }
      const restaurant = form.restaurant.value.trim() || 'My restaurant';
      db.ui.restaurant = restaurant;
      const r = { id: uid('r'), farmId, label: '', restaurant, crops, plan: form.plan.value, deliveryDay: form.deliveryDay.value, created: new Date().toISOString() };
      db.rows.push(r);
      f.rowsFree = Math.max(0, f.rowsFree - 1);
      db.sensor[r.id] = [];
      addEntry(r.id, 'booked', 'restaurant', { restaurant, crops, plan: r.plan, deliveryDay: r.deliveryDay, monthlyFeeAED: Math.round(fee(r.plan).total) });
      if (db.ui.tour && !db.ui.tour.rowId) db.ui.tour.rowId = r.id;
      save();
      toast('Booked. The farm now needs to accept it.');
      location.hash = db.ui.tour && db.ui.tour.rowId === r.id ? '#/farm' : '#/row/' + r.id;
    });
  }

  function viewRow(id) {
    const r = rowOf(id); if (!r) return `<p>${L('Row not found.')} <a href="#/restaurant">${L('← Back')}</a></p>`;
    const A = db.ui.lang === 'ar';
    const f = farmOf(r.farmId), st = statusOf(id), LG = logOf(id);
    const role = db.ui.tour && db.ui.tour.rowId === id ? 'restaurant' : (db.ui.role || 'restaurant'); setRoleNav('record');
    document.querySelector('[data-role=record]').href = '#/row/' + id;
    const photos = LG.filter(e => e.type === 'visit' && (e.data.photo || e.data.photoKey));
    const harvests = LG.filter(e => e.type === 'harvest');
    const totalKg = harvests.reduce((s, e) => s + Number(e.data.kg || 0), 0);
    const stepIdx = STEPS.indexOf(st);
    const lastHarvest = harvests.at(-1), lastDelivered = LG.filter(e => e.type === 'delivered').at(-1);
    const canConfirm = lastHarvest && (!lastDelivered || lastDelivered.i < lastHarvest.i);
    const back = role === 'farm' ? '#/farm' : role === 'keeper' ? '#/keeper' : '#/restaurant';
    const kgU = A ? 'كغ' : 'kg';
    return `<div dir="${A ? 'rtl' : 'ltr'}" lang="${db.ui.lang}">
      <a href="${back}" class="muted no-print">${L('← Back')}</a>
      <div class="row-head">
        <div><div class="kicker">${A ? `صف <bdi>${esc(L(r.restaurant))}</bdi>` : `${esc(r.restaurant)}'s row`}</div><h1><bdi>${esc(L(f.name))}</bdi> · <bdi>${esc(L(r.label || 'row to be assigned'))}</bdi></h1>
        <div class="muted"><bdi>${esc(L(f.area))}</bdi> · <bdi>${esc(crops(r))}</bdi> · ${L(r.plan === 'trial' ? 'trial month' : 'full season')} · ${A ? 'التسليم يوم' : 'deliveries on'} ${esc(L(r.deliveryDay))}</div></div>
        <div class="btns no-print"><a class="btn" href="#/card/${r.id}">${L('Menu card')}</a><button class="btn" id="dl">${L('Download record')}</button>${langButton()}</div>
      </div>
      <div class="steps" aria-label="${L('Row status')}">${st === 'declined' ? `<span class="now">${L('Declined by the farm')}</span>` : STEPS.map((s, i) => `<span class="${i < stepIdx ? 'done' : i === stepIdx ? 'now' : ''}">${L(STEP_LABEL[s])}</span>`).join('')}</div>

      <div class="grid summary-stats section"><div class="stat"><b>${totalKg.toFixed(1)} ${kgU}</b><span>${L('harvested so far')}</span></div><div class="stat"><b>${photos.length}</b><span>${L('photos')}</span></div><div class="stat"><b>${esc(L(r.deliveryDay))}</b><span>${L('delivery day')}</span></div></div>

      ${role === 'restaurant' && canConfirm ? `<div class="card section no-print" style="border-color:var(--green)"><div class="row-head"><div><h3>${L('Harvest on its way')}</h3><div class="muted"><bdi>${esc(L(lastHarvest.data.crop))}</bdi> · ${Number(lastHarvest.data.kg).toFixed(1)} ${kgU}, ${A ? 'تم الحصاد' : 'harvested'} ${fmtDate(lastHarvest.t)}</div></div><button class="btn primary" id="confirm">${L('Confirm delivery received')}</button></div></div>` : ''}

      ${rowDayBlock(r, role, st)}

      <section class="section card"><h2>${L('Photos from the row')}</h2>
        ${photos.length ? `<div class="photos">${photos.slice().reverse().map(e => { const ex = e.data.photoKey && PHOTOS[e.data.photoKey]; return `<figure class="photo${ex ? ' pic' : ''}" style="margin:0" tabindex="0"><img src="${ex ? ex.src : e.data.photo}" alt="${ex ? L('Example photo') + ': ' + esc(ex.alt) : L('Row photo taken') + ' ' + fmtTime(e.t)}" loading="lazy"><div>${fmtTime(e.t)}${e.data.geo ? ' · ' + L('location saved') : ''}${ex ? `<br><span class="muted">${L('Example photo, not this row.')}</span>` : ''}</div>${ex ? `<figcaption>Photo: ${esc(ex.credit)}</figcaption>` : ''}</figure>`; }).join('')}</div>` : `<div class="empty">${L('No photos yet. The row keeper adds them on each visit.')}</div>`}
      </section>

      <section class="section card"><div class="row-head"><h2>${L('Harvests')}</h2><div class="stat" style="text-align:${A ? 'left' : 'right'}"><b>${totalKg.toFixed(1)} ${kgU}</b><span>${L('total so far')}</span></div></div>
        ${harvests.length ? `<table class="simple"><thead><tr><th>${L('Date')}</th><th>${L('Crop')}</th><th class="num">${kgU}</th></tr></thead><tbody>${harvests.slice().reverse().map(e => `<tr><td>${fmtDate(e.t)}</td><td><bdi>${esc(L(e.data.crop))}</bdi></td><td class="num">${Number(e.data.kg).toFixed(1)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">${L('No harvest yet.')}</div>`}
      </section>

      <details class="section card more"><summary><h2>${L('Soil sensor')}</h2><span class="muted">${L('Simulated readings')}</span></summary><div class="row-head"><span class="muted" id="simnote"></span></div><div id="sensors">${sensorBlock(id)}</div></details>

      <details class="section card more" id="recordbox"><summary><h2>${L('Full record and tamper check')}</h2><span class="muted">${LG.length} ${A ? (LG.length >= 3 && LG.length <= 10 ? 'إدخالات' : 'إدخالاً') : 'entries'}</span></summary>
        <div class="row-head"><span></span><button class="btn small no-print" id="verify">${L('Check the record')}</button></div>
        <p class="muted" style="margin-top:0">${A ? AR['tamper note'] : 'Tamper-evident: every entry carries a fingerprint of the entry before it, so if an old entry is edited the check below fails and shows where. It proves entries were not changed after saving, not that they were true when entered; in this prototype the record lives on this device only.'}</p>
        <div id="verifyout" aria-live="polite"></div>
        <ol class="record">${LG.slice().reverse().map((e, n) => `<li data-i="${e.i}" style="--n:${Math.min(n, 8)}"><div><time datetime="${e.t}">${fmtTime(e.t)}</time><div class="who">${L(WHO[e.by] || esc(e.by))}${e.data && e.data.demo ? ' · ' + L('demo') : ''}</div></div><div>${describe(e)}<div class="hash" dir="ltr">#${e.i} · SHA-256 ${e.hash.slice(0, 16)}…</div></div></li>`).join('')}</ol>
      </details></div>`;
  }

  function rowDayBlock(r, role, st) {
    if (!['accepted', 'growing', 'harvesting'].includes(st)) return '';
    const A = db.ui.lang === 'ar';
    const LG = logOf(r.id);
    const req = LG.filter(e => e.type === 'rowday').at(-1);
    const conf = req && LG.find(e => e.type === 'rowday-confirmed' && e.i > req.i);
    const status = req ? (conf ? `<span class="pill green">${A ? 'مؤكد ليوم' : 'Confirmed for'} ${esc(req.data.date)}</span>` : `<span class="pill sand">${A ? `مطلوب ليوم ${esc(req.data.date)}، بانتظار المزرعة` : `Requested for ${esc(req.data.date)}, waiting for the farm`}</span>`) : '';
    const form = role === 'restaurant' && !(req && !conf) ? `<form id="rowdayform" class="grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));align-items:end;margin-top:12px">
        <label class="field" style="margin:0"><span>${L('Date')}</span><input type="date" name="date" required></label>
        <label class="field" style="margin:0"><span>${L('Guests')}</span><input type="number" name="guests" min="1" max="40" value="8" required></label>
        <label class="field" style="margin:0"><span>${L('Note (optional)')}</span><input type="text" name="note" placeholder="${A ? 'غداء حصاد لضيوفنا الدائمين' : 'Harvest lunch for regulars'}"></label>
        <button class="btn primary" type="submit">${L('Request a row day')}</button></form>` : '';
    return `<section class="section card no-print"><div class="row-head"><div><h2>${L('Row day: visit your row')}</h2><p class="muted" style="margin:0">${L('Bring your team and diners to Liwa to harvest the row with the farm family. The row keeper guides the visit.')}</p></div>${status}</div>${form}</section>`;
  }

  function bindRow(id) {
    const r = rowOf(id); if (!r) return;
    const out = document.getElementById('verifyout');
    const runVerify = () => {
      const v = verify(id);
      out.className = 'verify-banner ' + (v.ok ? 'good' : 'bad');
      document.querySelectorAll('.record li').forEach(li => li.classList.toggle('broken', !v.ok && +li.dataset.i === v.at));
      if (!v.ok) { const box = document.getElementById('recordbox'); if (box) box.open = true; }
      const A = db.ui.lang === 'ar';
      out.innerHTML = v.ok ? (A ? `<span class="verify-ok">${L('Record intact.')}</span> تم فحص ${v.count} ${v.count >= 3 && v.count <= 10 ? 'إدخالات' : 'إدخالاً'} ولم يتغير أي منها منذ حفظه.` : `<span class="verify-ok">Record intact.</span> ${v.count} entries checked, none changed since they were saved.`) : (A ? `<span class="verify-bad">السجل مكسور عند الإدخال رقم ${v.at}:</span> ${esc(L(v.why))}.` : `<span class="verify-bad">Record broken at entry #${v.at}:</span> ${esc(v.why)}.`);
    };
    document.getElementById('verify').addEventListener('click', () => {
      runVerify();
      out.animate([{ transform: 'scale(0.98)', opacity: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 220 });
      const list = document.querySelector('.record');
      [list, out].forEach(el => { el.classList.remove('sweep'); void el.offsetWidth; el.classList.add('sweep'); });
      out.insertAdjacentHTML('beforeend', ` <span class="mono">${L('Checked')} ${new Date().toLocaleTimeString(loc())}</span>`);
      out.scrollIntoView({ block: 'nearest' });
    });
    runVerify();
    bindLang();
    document.getElementById('dl').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ row: r, farm: farmOf(r.farmId), record: logOf(id), sensor: db.sensor[id] || [], verified: verify(id) }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `liwa-rows-${id}-record.json`; a.click(); URL.revokeObjectURL(a.href);
    });
    const c = document.getElementById('confirm');
    if (c) c.addEventListener('click', () => { addEntry(id, 'delivered', 'restaurant', { note: 'Received.' }); toast(L('Delivery confirmed and added to the record.')); render(); });
    const rd = document.getElementById('rowdayform');
    if (rd) {
      rd.date.min = new Date(Date.now() + DAY).toISOString().slice(0, 10);
      rd.addEventListener('submit', ev => {
        ev.preventDefault();
        const guests = parseInt(rd.guests.value, 10);
        if (!rd.date.value || !(guests > 0)) { toast(L('Choose a date and the number of guests.')); return; }
        addEntry(id, 'rowday', 'restaurant', { date: rd.date.value, guests, note: rd.note.value.trim() });
        toast(L('Row day requested. Switch to Farm to confirm it.')); render();
      });
    }
    if (['growing', 'harvesting'].includes(statusOf(id))) {
      document.getElementById('simnote').innerHTML = L('Simulated sensor: a new reading every 5 seconds');
      startSim(id, () => { const el = document.getElementById('sensors'); if (el) el.innerHTML = sensorBlock(id); else stopSim(); });
    }
  }

  function viewCard(id) {
    const r = rowOf(id); if (!r) return '<p>Row not found.</p>';
    const f = farmOf(r.farmId);
    const link = location.href.split('#')[0] + '#/row/' + r.id;
    return `
      <a href="#/row/${id}" class="muted no-print">← Row page</a>
      <h1 class="no-print">Menu card</h1>
      <p class="lead no-print">Print it, or use the words on your menu and social media.</p>
      <div class="menu-card" style="max-width:520px">
        <div class="ar" dir="rtl" lang="ar">زُرعت لنا في ليوا</div>
        <div class="en">Grown for us in Liwa</div>
        <p>${esc(r.crops.join(' · '))}</p>
        <p>Grown for <b>${esc(r.restaurant)}</b> on <b>${esc(f.name)}</b>, ${esc(f.area)}, Al Dhafra.</p>
        <p>Our diners can join us in Liwa on a row day to harvest it with the farm family. Ask your server.</p>
        <p class="muted">Follow this row live: ${esc(link)}</p>
      </div>
      <div class="btns section no-print"><button class="btn primary" onclick="window.print()">Print</button><button class="btn" id="copy">Copy the words</button></div>`;
  }
  function bindCard(id) {
    const b = document.getElementById('copy'); if (!b) return;
    const r = rowOf(id), f = farmOf(r.farmId);
    b.addEventListener('click', async () => {
      const text = `Grown for us in Liwa: ${r.crops.join(', ')}, grown for ${r.restaurant} on ${f.name}, ${f.area}, Al Dhafra.`;
      try { await navigator.clipboard.writeText(text); toast('Copied.'); } catch (e) { toast(text); }
    });
  }

  function langButton() { return `<button class="btn small lang-toggle" id="lang">${tr('lang')}</button>`; }

  // what the farm family receives each month: the reservation fee plus the per-kg price for what is delivered
  function payoutText() {
    const p = db.prices, kg = p.kgPerMonth, total = p.reservation + p.pricePerKg * kg, A = db.ui.lang === 'ar';
    return A
      ? `ستتقاضى نحو <b>${Math.round(total)} درهم</b> شهرياً: ${p.reservation} درهماً لحجز الصف، و${p.pricePerKg} دراهم عن كل كيلوغرام يُسلَّم (نحو ${kg} كغ).`
      : `You would be paid about <b>${aed(total)}</b> a month: ${aed(p.reservation)} to reserve the row, plus ${aed(p.pricePerKg)} for each kg delivered (about ${kg} kg).`;
  }
  function viewFarm() {
    db.ui.role = 'farm'; save(); setRoleNav('farm');
    const tr0 = db.ui.tour && db.ui.tour.rowId && rowOf(db.ui.tour.rowId);
    if (tr0) db.ui.farmId = tr0.farmId;
    const f = farmOf(db.ui.farmId) || db.farms[0];
    const rows = db.rows.filter(r => r.farmId === f.id);
    const req = rows.filter(r => statusOf(r.id) === 'requested');
    const days = rows.map(r => { const L = logOf(r.id); const q = L.filter(e => e.type === 'rowday').at(-1); return q && !L.find(e => e.type === 'rowday-confirmed' && e.i > q.i) ? { r, q } : null; }).filter(Boolean);
    const mine = rows.filter(r => !['requested', 'declined'].includes(statusOf(r.id)));
    return `<div dir="${db.ui.lang === 'ar' ? 'rtl' : 'ltr'}" lang="${db.ui.lang}">
      <div class="row-head"><div><div class="kicker">${tr('farmTitle')}</div><h1>${esc(L(f.name))}</h1><p class="lead">${tr('farmLead')}</p></div>${langButton()}</div>
      <label class="field" style="max-width:320px"><span>${tr('youAre')}</span><select id="farmpick">${db.farms.map(x => `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(L(x.name))} · ${esc(L(x.area))}</option>`).join('')}</select></label>
      <section class="section"><h2>${tr('requests')}</h2>
        ${req.length ? `<div class="grid grid-2">${req.map(r => `<div class="card"><h3><bdi>${esc(L(r.restaurant))}</bdi></h3><div class="muted"><bdi>${esc(crops(r))}</bdi> · ${L(r.plan === 'trial' ? '4 weeks' : 'season')} · ${esc(L(r.deliveryDay))}</div>
          <p class="payout">${payoutText()}</p><p class="muted small">${tr('termsFarm')}</p>
          <div class="btns" style="margin-top:12px"><button class="btn primary" data-accept="${r.id}">${tr('accept')}</button><button class="btn danger" data-decline="${r.id}">${tr('decline')}</button></div></div>`).join('')}</div>` : `<div class="empty">${tr('noRequests')}</div>`}
      </section>
      ${days.length ? `<section class="section"><h2>${tr('rowDays')}</h2><div class="grid grid-2">${days.map(({ r, q }) => `<div class="card"><h3><bdi>${esc(q.data.date)}</bdi> · ${Number(q.data.guests)} ${tr('rowDayFor')} <bdi>${esc(L(r.restaurant))}</bdi></h3><div class="muted"><bdi>${esc(L(r.label))}</bdi>${q.data.note ? ' · <bdi>' + esc(q.data.note) + '</bdi>' : ''}</div><div class="btns" style="margin-top:12px"><button class="btn primary" data-confirmday="${r.id}">${tr('confirmDay')}</button></div></div>`).join('')}</div></section>` : ''}
      <section class="section"><h2>${tr('yourRows')}</h2>
        ${mine.length ? `<div class="grid grid-2">${mine.map(r => `<div class="card"><h3><bdi>${esc(L(r.label))}</bdi> · ${tr('rowFor')} <bdi>${esc(L(r.restaurant))}</bdi></h3><div class="muted">${esc(crops(r))} · ${L(STATUS_LABEL[statusOf(r.id)])}</div>
          <div class="btns" style="margin-top:12px"><a class="btn" href="#/log/${r.id}/planted">${tr('logPlanting')}</a><a class="btn" href="#/log/${r.id}/input">${tr('logInput')}</a><a class="btn primary" href="#/log/${r.id}/harvest">${tr('logHarvest')}</a><a class="btn small" href="#/row/${r.id}">${tr('view')}</a></div></div>`).join('')}</div>` : `<div class="empty">${tr('noRows')}</div>`}
      </section></div>`;
  }
  function bindFarm() {
    const pick = document.getElementById('farmpick');
    if (pick) pick.addEventListener('change', () => { db.ui.farmId = pick.value; save(); render(); });
    document.querySelectorAll('[data-accept]').forEach(b => b.addEventListener('click', () => {
      acceptRow(b.dataset.accept);
      toast(tr('acceptedMsg')); render();
    }));
    document.querySelectorAll('[data-confirmday]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.confirmday; const q = logOf(id).filter(e => e.type === 'rowday').at(-1);
      addEntry(id, 'rowday-confirmed', 'farm', { date: q.data.date }); toast(tr('dayMsg')); render();
    }));
    document.querySelectorAll('[data-decline]').forEach(b => b.addEventListener('click', () => {
      if (!confirm(tr('confirmDecline'))) return;
      const r = rowOf(b.dataset.decline); const f = farmOf(r.farmId); f.rowsFree += 1;
      addEntry(r.id, 'declined', 'farm', { note: '' }); render();
    }));
    bindLang();
  }
  function bindLang() {
    const l = document.getElementById('lang');
    if (l) l.addEventListener('click', () => { db.ui.lang = db.ui.lang === 'ar' ? 'en' : 'ar'; save(); render(); });
  }

  function viewKeeper() {
    db.ui.role = 'keeper'; save(); setRoleNav('keeper');
    const rows = db.rows.filter(r => ['accepted', 'growing', 'harvesting'].includes(statusOf(r.id)));
    return `<div dir="${db.ui.lang === 'ar' ? 'rtl' : 'ltr'}" lang="${db.ui.lang}">
      <div class="row-head"><div><div class="kicker">${tr('keeperTitle')}</div><h1>${db.ui.lang === 'ar' ? 'زيارات اليوم' : 'Today\'s visits'}</h1><p class="lead">${tr('keeperLead')}</p></div>${langButton()}</div>
      ${rows.length ? `<div class="grid grid-2">${rows.map(r => { const f = farmOf(r.farmId); const lv = logOf(r.id).filter(e => e.type === 'visit').at(-1);
        return `<div class="card"><h3><bdi>${esc(L(f.name))} · ${esc(L(r.label))}</bdi></h3><div class="muted"><bdi>${esc(L(f.area))}</bdi> · ${tr('rowFor')} <bdi>${esc(L(r.restaurant))}</bdi> · <bdi>${esc(crops(r))}</bdi></div>
          <p class="muted">${tr('lastVisit')}: ${lv ? (db.ui.lang === 'ar' ? new Date(lv.t).toLocaleString('ar-AE-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : fmtTime(lv.t)) : tr('never')}</p>
          <div class="btns"><a class="btn primary" href="#/log/${r.id}/visit">${tr('startVisit')}</a><a class="btn small" href="#/row/${r.id}">${tr('view')}</a></div></div>`; }).join('')}</div>` : `<div class="empty">${tr('noRows')}</div>`}
    </div>`;
  }

  function viewLog(id, kind) {
    const r = rowOf(id); if (!r) return '<p>Row not found.</p>';
    const f = farmOf(r.farmId);
    const back = kind === 'visit' ? '#/keeper' : '#/farm';
    const dir = db.ui.lang === 'ar' ? 'rtl' : 'ltr';
    const cropSel = `<label class="field"><span>${tr('crop')}</span><select name="crop">${r.crops.map(c => `<option value="${esc(c)}">${esc(L(c))}</option>`).join('')}</select></label>`;
    let body = '', title = '';
    if (kind === 'planted') { title = tr('logPlanting'); body = cropSel + `<label class="field"><span>${tr('note')}</span><input type="text" name="note" placeholder="${L('Seedlings transplanted')}"></label>`; }
    if (kind === 'input') {
      title = tr('logInput');
      body = `<label class="field"><span>${tr('kind')}</span><select name="kind">${['Irrigation', 'Compost', 'Manure', 'Fertiliser', 'Neem oil spray', 'Other pest control', 'Other'].map(k => `<option value="${k}">${L(k)}</option>`).join('')}</select></label>
        <label class="field"><span>${tr('amount')}</span><input type="text" name="amount" placeholder="${L('40 kg, 2 L, 30 minutes')}"></label>
        <label class="chip-check" style="margin-bottom:14px"><input type="checkbox" name="organic"> ${tr('organic')}</label>
        <label class="field"><span>${tr('note')}</span><input type="text" name="note"></label>`;
    }
    if (kind === 'harvest') { title = tr('logHarvest'); body = cropSel + `<label class="field"><span>${tr('kg')}</span><input type="number" name="kg" min="0.1" max="200" step="0.1" required inputmode="decimal"></label>`; }
    if (kind === 'visit') {
      title = tr('startVisit');
      body = `<label class="field"><span>${tr('photo')}</span><input type="file" name="photo" accept="image/*" capture="environment"><small>${tr('photoHint')}</small></label>
        <div id="preview"></div>
        <fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">${tr('checks')}</legend>
          <div class="options">${['healthy', 'pests', 'irrigation', 'sensorOk'].map(k => `<label class="option"><input type="checkbox" name="${k}" checked><span>${tr(k)}</span></label>`).join('')}</div></fieldset>
        <label class="chip-check" style="margin-bottom:14px"><input type="checkbox" name="geo"> ${tr('location')}</label>
        <label class="field"><span>${tr('note')}</span><textarea name="note"></textarea></label>`;
    }
    return `<div dir="${dir}" lang="${db.ui.lang}">
      <a href="${back}" class="muted">${dir === 'rtl' ? '→' : '←'} ${tr('cancel')}</a>
      <h1>${title}</h1><p class="lead"><bdi>${esc(L(f.name))} · ${esc(L(r.label))}</bdi> · ${tr('rowFor')} <bdi>${esc(L(r.restaurant))}</bdi></p>
      <form class="card" id="logform" style="max-width:560px">${body}<div class="btns"><button class="btn primary" type="submit">${tr('save')}</button><a class="btn" href="${back}">${tr('cancel')}</a></div></form></div>`;
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read the photo')); };
      img.src = url;
    });
  }
  function getGeo() {
    return new Promise(resolve => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(p => resolve({ lat: p.coords.latitude, lon: p.coords.longitude, accuracyM: Math.round(p.coords.accuracy) }), () => resolve(null), { timeout: 6000, maximumAge: 60000 });
    });
  }

  function bindLog(id, kind) {
    const form = document.getElementById('logform'); if (!form) return;
    let photo = null;
    const file = form.querySelector('input[type=file]');
    if (file) file.addEventListener('change', async () => {
      if (!file.files[0]) return;
      try { photo = await compressImage(file.files[0]); document.getElementById('preview').innerHTML = `<img src="${photo}" alt="Photo preview" style="border-radius:12px;margin-bottom:14px;max-height:260px;object-fit:cover">`; }
      catch (e) { toast(e.message); }
    });
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      let data = {};
      if (kind === 'planted') data = { crop: form.crop.value, note: form.note.value.trim() };
      if (kind === 'input') data = { kind: form.kind.value, amount: form.amount.value.trim(), organic: form.organic.checked, note: form.note.value.trim() };
      if (kind === 'harvest') { const kg = parseFloat(form.kg.value); if (!(kg > 0)) { toast(tr('kgMsg')); btn.disabled = false; return; } if (kg > 200) { toast(tr('kgMax')); btn.disabled = false; return; } data = { crop: form.crop.value, kg }; }
      if (kind === 'visit') {
        data = { checks: { healthy: form.healthy.checked, pests: form.pests.checked, irrigation: form.irrigation.checked, sensorOk: form.sensorOk.checked }, note: form.note.value.trim() };
        if (photo) data.photo = photo;
        if (form.geo.checked) { const g = await getGeo(); if (g) data.geo = g; else toast(tr('noGeo')); }
      }
      addEntry(id, kind, kind === 'visit' ? 'keeper' : 'farm', data);
      toast(tr('saved'));
      const s2 = db.ui.tour && db.ui.tour.rowId === id && tourStep();
      location.hash = s2 && s2.go ? s2.go : '#/row/' + id;
    });
  }

  function viewAbout() {
    setRoleNav(null);
    const p = db.prices;
    const field = (k, label, hint) => `<label class="field"><span>${label}</span><input type="number" min="0" step="1" name="${k}" value="${p[k]}">${hint ? `<small>${hint}</small>` : ''}</label>`;
    return `
      <h1>How this prototype works</h1>
      <p class="lead">This is the working core of Liwa Rows for the Tatweer Hackathon. It is honest about what is real and what is still simulated.</p>
      <div class="grid grid-2">
        <div class="card"><h2>Real in this prototype</h2><ul>
          <li>Booking a row, the farm accepting it, and every log entry</li>
          <li>Photos taken from the phone camera, with time and optional location</li>
          <li>Row days: the restaurant requests a visit to its row and the farm confirms it</li>
          <li>The tamper-evident record: each entry carries a SHA-256 fingerprint of the one before</li>
          <li>Farm and row-keeper screens in English and Arabic</li>
          <li>The menu card and a downloadable record for each row</li></ul></div>
        <div class="card"><h2>Simulated or placeholder</h2><ul>
          <li>The soil sensor: readings are generated until an ESP32 sensor is connected (firmware is in the repository)</li>
          <li>Farms, restaurants and the first demo row</li>
          <li>Prices: illustrative until set from interviews</li>
          <li>Photos: openly licensed example photos, not photos of these farms</li>
          <li>Payments and delivery are not processed</li>
          <li>Data lives in this browser only; there is no shared server yet, so one person plays every role</li>
          <li>The record proves entries were not changed after saving, not that they were true; a shared server keeping a copy of each fingerprint is needed before a farm could not rewrite the whole chain</li></ul></div>
      </div>
      <section class="section card"><h2>Pricing assumptions (AED)</h2><p class="muted" style="margin-top:0">Change these to test a price. They update every fee shown in the app.</p>
        <form id="priceform" class="grid grid-3">
          ${field('reservation', 'Row reservation per month (to the farm)')}
          ${field('keeperPerVisit', 'Row keeper pay per visit')}
          ${field('visitsPerMonth', 'Row keeper visits per month')}
          ${field('pricePerKg', 'Produce price per kg')}
          ${field('kgPerMonth', 'Expected kg per month')}
          ${field('deliveryPerDrop', 'Delivery per weekly drop')}
          ${field('dropsPerMonth', 'Deliveries per month')}
          ${field('platformPct', 'Platform fee (%)')}
        </form>
        <div class="btns"><button class="btn primary" id="saveprices">Save prices</button><button class="btn" id="defprices">Restore defaults</button></div>
      </section>
      <section class="section card"><h2>Try to tamper with a record</h2>
        <p>This quietly changes the weight of a harvest in the demo row's saved data, the way someone might try to fake a record. Then open the row page: the check shows exactly which entry was changed.</p>
        <div class="btns"><button class="btn danger" id="tamper">Change a saved harvest weight</button><a class="btn" href="#/row/r1">Open the demo row</a></div>
      </section>
      <section class="section card"><h2>Photo credits</h2><p class="muted" style="margin-top:0">All photos are openly licensed and shown from Wikimedia Commons. They are examples: none of them shows a farm or row in this demo.</p><ul class="credits">${Object.values(PHOTOS).map(p => `<li><a href="${p.page}" target="_blank" rel="noopener">${esc(p.alt)}</a> (${esc(p.where)}): ${esc(p.credit)}</li>`).join('')}</ul></section>
      <section class="section card"><h2>Start over</h2><p>Clears everything on this device and restores the demo data.</p><button class="btn danger" id="reset">Reset the demo</button></section>`;
  }
  function bindAbout() {
    const pf = document.getElementById('priceform');
    document.getElementById('saveprices').addEventListener('click', () => {
      [...pf.elements].forEach(i => { const v = parseFloat(i.value); if (!isNaN(v) && v >= 0) db.prices[i.name] = v; });
      save(); toast('Prices saved.');
    });
    document.getElementById('defprices').addEventListener('click', () => { db.prices = { ...PRICE_DEFAULTS }; save(); render(); toast('Default prices restored.'); });
    document.getElementById('tamper').addEventListener('click', () => {
      const h = (db.logs.r1 || []).find(e => e.type === 'harvest');
      if (!h) { toast('The demo row has no harvest to change. Reset the demo first.'); return; }
      h.data.kg = Number(h.data.kg) + 5; save(); toast('Harvest weight changed by 5 kg. Open the demo row to see the check fail.');
    });
    document.getElementById('reset').addEventListener('click', () => {
      if (!confirm('Reset all data on this device?')) return;
      stopSim(); db = seed(); save(); toast('Demo reset.'); location.hash = '#/';
    });
  }

  /* ---------- guided tour: one step at a time, with "do it for me" ---------- */
  function acceptRow(id) {
    const r = rowOf(id), f = farmOf(r.farmId);
    const n = db.rows.filter(x => x.farmId === f.id && x.label).length + 1;
    r.label = 'Row ' + (n + 2);
    addEntry(r.id, 'accepted', 'farm', { farm: f.name, row: r.label });
  }
  function tourStep() {
    const t = db.ui.tour; if (!t) return null;
    const id = t.rowId, r = id && rowOf(id);
    if (!r) return { n: 1, who: 'You are the chef', text: 'Book a row on a Liwa farm: pick your crops and press "Book this row".', go: '#/restaurant/book/f1',
      doIt: () => { const f = farmOf('f1'); const crops = ['Cherry tomatoes', 'Rocket (jarjeer)']; const nr = { id: uid('r'), farmId: 'f1', label: '', restaurant: db.ui.restaurant, crops, plan: 'trial', deliveryDay: 'Thursday', created: new Date().toISOString() }; db.rows.push(nr); f.rowsFree = Math.max(0, f.rowsFree - 1); db.sensor[nr.id] = []; addEntry(nr.id, 'booked', 'restaurant', { restaurant: nr.restaurant, crops, plan: 'trial', deliveryDay: 'Thursday', monthlyFeeAED: Math.round(fee('trial').total) }); t.rowId = nr.id; save(); return '#/farm'; } };
    const L2 = logOf(id), st = statusOf(id), has = k => L2.some(e => e.type === k);
    if (st === 'requested') return { n: 2, who: 'Now you are the farm', text: 'A booking has arrived. Press "Accept".', go: '#/farm', doIt: () => { acceptRow(id); return '#/log/' + id + '/planted'; } };
    if (st === 'accepted') return { n: 3, who: 'You are still the farm', text: 'Plant the crop, then log it: press "Save to record".', go: '#/log/' + id + '/planted', doIt: () => { addEntry(id, 'planted', 'farm', { crop: r.crops[0], note: 'Seedlings transplanted' }); return '#/log/' + id + '/visit'; } };
    if (!has('visit')) return { n: 4, who: 'Now you are the row keeper', text: 'Visit the row, take a photo and tick the checklist. Then press "Save to record".', go: '#/log/' + id + '/visit', doIt: () => { addEntry(id, 'visit', 'keeper', { checks: { healthy: true, pests: true, irrigation: true, sensorOk: true }, note: 'Plants are up and even.', photoKey: 'rows' }); return '#/log/' + id + '/harvest'; } };
    if (!has('harvest')) return { n: 5, who: 'Back to the farm', text: 'Weeks later: log the first harvest in kg.', go: '#/log/' + id + '/harvest', doIt: () => { addEntry(id, 'harvest', 'farm', { crop: r.crops[0], kg: 4.5 }); return '#/row/' + id; } };
    return { n: 6, who: 'You are the chef again', text: 'This is your row\'s live page: photos, harvests and the record. Confirm the delivery, ask for a row day, or print the menu card.', go: '#/row/' + id, last: true };
  }
  function tourBar() {
    let bar = document.getElementById('tourbar');
    const s = tourStep();
    if (!s) { if (bar) bar.remove(); document.body.classList.remove('touring'); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'tourbar'; bar.className = 'tourbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Tour'); document.body.appendChild(bar); }
    document.body.classList.add('touring');
    const here = location.hash === s.go;
    bar.innerHTML = `<div class="tour-in"><div class="tour-dots" aria-label="Step ${s.n} of 6">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${i < s.n ? 'done' : i === s.n ? 'now' : ''}"></i>`).join('')}</div>
      <div class="tour-text"><b>Step ${s.n} of 6 · ${s.who}</b><span>${s.text}</span></div>
      <div class="tour-btns">${s.last ? `<button class="btn primary" id="tourend">Finish the tour</button>` : `${here ? '' : `<a class="btn" href="${s.go}">Show me</a>`}<button class="btn primary" id="tourdo">Do it for me</button>`}<button class="btn small ghost" id="tourclose" aria-label="Close the tour">✕</button></div></div>`;
    const d = document.getElementById('tourdo'); if (d) d.onclick = () => { const next = s.doIt(); toast('Done. Next step.'); if (location.hash === next) render(); else location.hash = next; };
    const e = document.getElementById('tourend'); if (e) e.onclick = () => { delete db.ui.tour; save(); tourBar(); toast('Tour finished. Explore freely.'); };
    document.getElementById('tourclose').onclick = () => { delete db.ui.tour; save(); tourBar(); };
  }
  function startTour() { db.ui.tour = {}; db.ui.restaurant = db.ui.restaurant || 'Demo restaurant, Dubai'; save(); location.hash = '#/restaurant/book/f1'; }

  /* ---------- router ---------- */
  function render() {
    stopSim();
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
    const [a, b, c] = parts;
    let html = '', bind = null;
    if (!a) { html = viewHome(); bind = () => { const t = document.getElementById('tourstart'); if (t) t.onclick = startTour; }; }
    else if (a === 'restaurant' && !b) html = viewRestaurant();
    else if (a === 'restaurant' && b === 'farms') html = viewFarms();
    else if (a === 'restaurant' && b === 'book') { html = viewBook(c); bind = () => bindBook(c); }
    else if (a === 'row') { html = viewRow(b); bind = () => bindRow(b); }
    else if (a === 'card') { html = viewCard(b); bind = () => bindCard(b); }
    else if (a === 'farm') { html = viewFarm(); bind = bindFarm; }
    else if (a === 'keeper') { html = viewKeeper(); bind = bindLang; }
    else if (a === 'log') { html = viewLog(b, c); bind = () => bindLog(b, c); }
    else if (a === 'about') { html = viewAbout(); bind = bindAbout; }
    else html = '<p>Page not found. <a href="#/">Home</a></p>';
    $app.innerHTML = html;
    chromeLang(a);
    if (bind) bind();
    tourBar();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => { render(); $app.focus({ preventScroll: true }); });
  document.getElementById('theme').addEventListener('click', () => {
    const el = document.documentElement, t = el.dataset.theme === 'light' ? 'dark' : 'light';
    el.dataset.theme = t; try { localStorage.setItem('liwa-rows-theme', t); } catch (e) { }
    document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0b0d0c' : '#f7f5f0';
  });
  window.addEventListener('resize', moveIndicator);
  render();
  document.querySelector('meta[name=theme-color]').content = document.documentElement.dataset.theme === 'light' ? '#f7f5f0' : '#0b0d0c';
})();
