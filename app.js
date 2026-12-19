// Shikha Path BD - simple planner logic, no tracking, works offline.
// Pure functions first (they are tested in tests/test.js), browser code at the end.

const SUBJECTS = {
  ssc: {
    science: ['Bangla', 'English', 'Mathematics', 'Bangladesh and Global Studies', 'Physics', 'Chemistry', 'Biology', 'Higher Mathematics', 'ICT'],
    commerce: ['Bangla', 'English', 'Mathematics', 'Bangladesh and Global Studies', 'Accounting', 'Finance and Banking', 'Business Entrepreneurship', 'ICT'],
    arts: ['Bangla', 'English', 'Mathematics', 'Bangladesh and Global Studies', 'History', 'Geography', 'Civics', 'ICT']
  },
  hsc: {
    science: ['Bangla', 'English', 'ICT', 'Physics', 'Chemistry', 'Higher Mathematics', 'Biology'],
    commerce: ['Bangla', 'English', 'ICT', 'Accounting', 'Finance, Banking and Insurance', 'Business Organization and Management', 'Production Management and Marketing'],
    arts: ['Bangla', 'English', 'ICT', 'History', 'Geography', 'Civics and Good Governance', 'Logic', 'Social Work', 'Economics']
  }
};

const SUBJECT_BN = {
  'Bangla': 'বাংলা', 'English': 'ইংরেজি', 'Mathematics': 'গণিত',
  'Higher Mathematics': 'উচ্চতর গণিত', 'Physics': 'পদার্থবিজ্ঞান',
  'Chemistry': 'রসায়ন', 'Biology': 'জীববিজ্ঞান', 'ICT': 'তথ্য ও যোগাযোগ প্রযুক্তি',
  'Bangladesh and Global Studies': 'বাংলাদেশ ও বিশ্বপরিচয়',
  'Accounting': 'হিসাববিজ্ঞান', 'Finance and Banking': 'ফিন্যান্স ও ব্যাংকিং',
  'Finance, Banking and Insurance': 'ফিন্যান্স, ব্যাংকিং ও বীমা',
  'Business Entrepreneurship': 'ব্যবসায় উদ্যোগ',
  'Business Organization and Management': 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা',
  'Production Management and Marketing': 'উৎপাদন ব্যবস্থাপনা ও বিপণন',
  'History': 'ইতিহাস', 'Geography': 'ভূগোল', 'Civics': 'পৌরনীতি',
  'Civics and Good Governance': 'পৌরনীতি ও সুশাসন', 'Logic': 'যুক্তিবিদ্যা',
  'Social Work': 'সমাজকর্ম', 'Economics': 'অর্থনীতি'
};

const ROADMAP = {
  en: {
    ssc: ['Choose your group carefully in Class 9', 'Finish the board books before guide books', 'Sit model tests before the SSC', 'After SSC, choose your college and HSC group'],
    hsc: ['Keep your HSC board result strong', 'Prepare admission subjects beside HSC', 'Collect university circulars early', 'Apply carefully and track every deadline']
  },
  bn: {
    ssc: ['নবম শ্রেণিতে ভেবে বিভাগ বেছে নাও', 'গাইড বইয়ের আগে বোর্ড বই শেষ করো', 'SSC-এর আগে মডেল টেস্ট দাও', 'SSC-এর পর কলেজ ও HSC বিভাগ ঠিক করো'],
    hsc: ['HSC বোর্ডের ফল ভালো রাখো', 'HSC-এর পাশাপাশি ভর্তি পরীক্ষার প্রস্তুতি নাও', 'বিশ্ববিদ্যালয়ের বিজ্ঞপ্তি আগেই সংগ্রহ করো', 'সাবধানে আবেদন করো, প্রতিটি ডেডলাইন খেয়াল রাখো']
  }
};

const GOAL_TIPS = {
  en: {
    engineering: 'Keep Higher Mathematics and Physics strong. Practise problem solving every week and learn basic programming early.',
    medical: 'Biology and Chemistry need daily revision. Draw diagrams from memory and solve previous admission questions.',
    business: 'Accounting and English communication matter most. Practise maths for admission tests too.',
    public: 'Build strong Bangla, English and general knowledge. Read a newspaper and revise board books well.'
  },
  bn: {
    engineering: 'উচ্চতর গণিত ও পদার্থবিজ্ঞান শক্ত রাখো। প্রতি সপ্তাহে অঙ্ক অনুশীলন করো, আর আগেভাগে প্রোগ্রামিংয়ের basics শিখে নাও।',
    medical: 'জীববিজ্ঞান ও রসায়ন প্রতিদিন revision দরকার। মুখস্থ না করে ছবি এঁকে মনে রাখো, আগের ভর্তি প্রশ্ন সমাধান করো।',
    business: 'হিসাববিজ্ঞান আর ইংরেজিতে কথা বলা সবচেয়ে কাজে লাগবে। ভর্তি পরীক্ষার জন্য গণিতও অনুশীলন করো।',
    public: 'বাংলা, ইংরেজি আর সাধারণ জ্ঞান শক্ত করো। পত্রিকা পড়ো আর বোর্ড বই ভালো করে revision দাও।'
  }
};

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function subjectsFor(level, group) {
  const list = SUBJECTS[level] && SUBJECTS[level][group];
  return list ? list.slice() : []; // copy, so callers cannot change our data
}
function subjectLabel(name, lang) { return lang === 'bn' ? (SUBJECT_BN[name] || name) : name; }
// A name typed/loaded in one language should follow the toggle; unknown names stay as typed.
function translateSubjectName(name, lang) {
  if (SUBJECT_BN[name]) return subjectLabel(name, lang);
  const english = Object.keys(SUBJECT_BN).find(k => SUBJECT_BN[k] === name);
  return english ? subjectLabel(english, lang) : name;
}
function roadmapFor(level, goal, lang) {
  const l = lang === 'bn' ? 'bn' : 'en';
  const base = ROADMAP[l][level] || ROADMAP[l].hsc;
  return base.concat([GOAL_TIPS[l][goal] || GOAL_TIPS[l].public]);
}

// --- dates / deadlines ---
function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) return false;
  const [y, m, d] = text.split('-').map(Number);
  const dt = new Date(Date.UTC(2000, m - 1, d));
  dt.setUTCFullYear(y);
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
function daysLeft(dateText, today) {
  if (!isRealDate(dateText)) return null;
  const a = new Date(dateText + 'T00:00:00');
  const b = new Date(today || new Date());
  if (Number.isNaN(b.getTime())) return null;
  b.setHours(0, 0, 0, 0);
  return Math.round((a - b) / 86400000);
}
function validDeadline(title, date) {
  const year = Number(String(date || '').slice(0, 4));
  return Boolean(typeof title === 'string' && title.trim() && title.trim().length <= 120 &&
    isRealDate(date) && year >= 2000 && year <= 2100);
}
function cleanDeadlines(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(x => x && validDeadline(x.title, x.date))
    .map(x => ({ title: x.title.trim(), date: x.date }));
}
function sortDeadlines(list) {
  return cleanDeadlines(list).sort((x, y) => x.date.localeCompare(y.date)).slice(0, 100);
}

// --- GPA helper ---
// Bangladesh board scale (simplified): 80+ A+ = 5, 70+ A = 4, 60+ A- = 3.5,
// 50+ B = 3, 40+ C = 2, 33+ D = 1, below 33 F = 0.
// 4th (optional) subject: only the part above 2.00 is added as bonus.
// Example: optional GP 5.00 -> bonus 3.00. Total is divided by the number of
// main subjects only, and GPA never goes above 5.00. Failing a main subject
// means overall fail; failing the optional subject only loses the bonus.
function gradePoint(marks) {
  const m = Number(marks);
  if (marks === '' || marks == null || !Number.isFinite(m) || m < 0 || m > 100) return null;
  if (m >= 80) return 5;
  if (m >= 70) return 4;
  if (m >= 60) return 3.5;
  if (m >= 50) return 3;
  if (m >= 40) return 2;
  if (m >= 33) return 1;
  return 0;
}
function letterGrade(marks) {
  const gp = gradePoint(marks);
  if (gp === null) return null;
  return { 5: 'A+', 4: 'A', 3.5: 'A-', 3: 'B', 2: 'C', 1: 'D', 0: 'F' }[gp];
}
function calculateGpa(entries) {
  if (!Array.isArray(entries) || !entries.length) return { ok: false, error: 'empty' };
  const rows = entries.map((e, i) => ({
    name: (e && typeof e.name === 'string' && e.name.trim()) ? e.name.trim() : 'Subject ' + (i + 1),
    marks: e ? e.marks : '',
    optional: Boolean(e && e.optional),
    gp: gradePoint(e ? e.marks : ''),
    letter: letterGrade(e ? e.marks : '')
  }));
  if (rows.some(r => r.gp === null)) return { ok: false, error: 'marks', rows };
  const main = rows.filter(r => !r.optional);
  const optional = rows.filter(r => r.optional);
  if (!main.length) return { ok: false, error: 'main', rows };
  if (optional.length > 1) return { ok: false, error: 'optional', rows };
  const passed = main.every(r => r.gp > 0);
  const bonus = optional.length ? Math.max(0, optional[0].gp - 2) : 0;
  const totalPoints = main.reduce((sum, r) => sum + r.gp, 0) + bonus;
  const gpa = passed ? Math.min(5, Math.round((totalPoints / main.length) * 100) / 100) : 0;
  return { ok: true, gpa, passed, bonus, totalPoints, mainCount: main.length, rows };
}

// --- study routine generator ---
// Harder / admission-important subjects get more days in the week.
const WEIGHTS = {
  'Higher Mathematics': 3, 'Mathematics': 3, 'Physics': 3, 'Chemistry': 3,
  'Biology': 3, 'Accounting': 3, 'English': 3,
  'Bangla': 2, 'ICT': 2, 'Finance and Banking': 2, 'Finance, Banking and Insurance': 2
};
const DAYS = [
  ['Saturday', 'শনিবার'], ['Sunday', 'রবিবার'], ['Monday', 'সোমবার'],
  ['Tuesday', 'মঙ্গলবার'], ['Wednesday', 'বুধবার'], ['Thursday', 'বৃহস্পতিবার'],
  ['Friday', 'শুক্রবার']
];
function generateRoutine(level, group, hoursPerDay) {
  const subjects = subjectsFor(level, group);
  if (!subjects.length) return [];
  let hours = Math.round(Number(hoursPerDay));
  if (!Number.isFinite(hours)) hours = 2;
  hours = Math.min(6, Math.max(1, hours));
  // 1 hour is split into two 25-minute sessions, otherwise some subjects
  // would never come up in the week. Other days: 50 min study + 10 min break.
  const perDay = hours === 1 ? 2 : hours;
  const minutes = hours === 1 ? 25 : 50;
  const weight = s => WEIGHTS[s] || 1;
  const byWeight = subjects.slice().sort((x, y) => weight(y) - weight(x));

  // How many times each subject should appear Sat-Thu: every subject at
  // least once first, then extra slots go to the harder subjects.
  const need = {};
  subjects.forEach(s => { need[s] = 1; });
  let extra = perDay * 6 - subjects.length;
  while (extra > 0) {
    // Pick the subject furthest below its fair share; cap at once a day.
    const next = byWeight.filter(s2 => need[s2] < 6).sort((x, y) =>
      (weight(y) / need[y]) - (weight(x) / need[x]) || need[x] - need[y])[0];
    if (!next) break;
    need[next]++; extra--;
  }

  return DAYS.map(([day, dayBn], dayIndex) => {
    const isFriday = dayIndex === 6; // Friday stays light: revision + rest
    const count = isFriday ? Math.max(1, Math.ceil(perDay / 2)) : perDay;
    const picked = [];
    if (isFriday) {
      picked.push(...byWeight.slice(0, count)); // revise the hardest subjects
    } else {
      const daysLeft = 6 - dayIndex;
      while (picked.length < count) {
        const candidates = byWeight.filter(s2 => need[s2] > 0 && !picked.includes(s2));
        if (!candidates.length) break;
        // Subjects that must appear every remaining day go first. After that,
        // mix one harder subject with one lighter subject in the same day.
        const urgent = candidates.filter(s2 => need[s2] >= daysLeft);
        let next;
        if (urgent.length) next = urgent[0];
        else if (picked.length % 2 === 0) next = candidates.slice().sort((x, y) => need[y] - need[x] || weight(y) - weight(x))[0];
        else next = candidates.slice().sort((x, y) => weight(x) - weight(y) || need[y] - need[x])[0];
        picked.push(next); need[next]--;
      }
    }
    return { day, dayBn, light: isFriday, sessions: picked.map(subject => ({ subject, minutes })) };
  });
}

// --- plain text versions, for copy / share / print ---
function planText(level, group, goal, lang) {
  const bn = lang === 'bn';
  const subs = subjectsFor(level, group).map(s => subjectLabel(s, lang));
  const steps = roadmapFor(level, goal, lang);
  return [
    'Shikha Path BD',
    (bn ? 'শ্রেণি: ' : 'Level: ') + level.toUpperCase() + ' · ' + group,
    '',
    bn ? 'মূল বিষয়:' : 'Core subjects:',
    subs.join(', '),
    '',
    bn ? 'রোডম্যাপ:' : 'Roadmap:',
    ...steps.map((s, i) => (i + 1) + '. ' + s)
  ].join('\n');
}
function gpaText(result, lang) {
  if (!result || !result.ok) return '';
  const bn = lang === 'bn';
  const lines = result.rows.map(r =>
    r.name + ': ' + r.marks + ' (' + r.letter + ', GP ' + r.gp.toFixed(2) + ')' +
    (r.optional ? (bn ? ' [৪র্থ বিষয়]' : ' [4th subject]') : ''));
  lines.push((bn ? '৪র্থ বিষয়ের বোনাস: ' : '4th-subject bonus: ') + result.bonus.toFixed(2));
  lines.push('GPA: ' + result.gpa.toFixed(2) + (result.passed ? '' : (bn ? ' (একটি মূল বিষয়ে ফেল)' : ' (failed a main subject)')));
  return lines.join('\n');
}
function routineText(routine, lang) {
  const bn = lang === 'bn';
  return routine.map(d =>
    (bn ? d.dayBn : d.day) + ': ' +
    d.sessions.map(s => subjectLabel(s.subject, lang) + ' ' + s.minutes + (bn ? ' মি.' : ' min')).join(', ')
  ).join('\n');
}

if (typeof module !== 'undefined') {
  module.exports = {
    escapeHtml, subjectsFor, subjectLabel, translateSubjectName, roadmapFor, isRealDate, daysLeft,
    validDeadline, cleanDeadlines, sortDeadlines, gradePoint, letterGrade,
    calculateGpa, generateRoutine, planText, gpaText, routineText
  };
}

// --- browser code ---
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: just skip saving */ } }
  };
  let lang = store.get('shikha-lang') === 'bn' ? 'bn' : 'en';
  let planShown = false, lastGpa = null, lastRoutine = null, lastRoutineMeta = '';
  const t = (en, bn) => (lang === 'bn' ? bn : en);

  function copyText(text, statusEl) {
    const done = () => { statusEl.textContent = t('Copied. Paste it anywhere to share.', 'কপি হয়েছে। যেকোনো জায়গায় পেস্ট করে শেয়ার করো।'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* user can still print */ }
    ta.remove();
  }

  function renderPlan() {
    if (!planShown) return;
    const subs = subjectsFor($('level').value, $('group').value);
    const steps = roadmapFor($('level').value, $('goal').value, lang);
    const ctx = [$('level'), $('group'), $('goal')]
      .map(sel => sel.options[sel.selectedIndex].textContent).join(' · ');
    $('plan').innerHTML =
      '<p><strong>' + escapeHtml(ctx) + '</strong></p>' +
      '<h3>' + t('Core subjects', 'মূল বিষয়') + '</h3>' +
      subs.map(s => '<span class="pill">' + escapeHtml(subjectLabel(s, lang)) + '</span>').join('') +
      '<p class="muted">' + t('Main subjects only — your school/college list may differ a little.', 'শুধু মূল বিষয়গুলো — তোমার স্কুল/কলেজের তালিকা একটু আলাদা হতে পারে।') + '</p>' +
      '<h3>' + t('Roadmap', 'রোডম্যাপ') + '</h3><ol>' +
      steps.map(s => '<li>' + escapeHtml(s) + '</li>').join('') + '</ol>';
  }

  function loadDeadlines() {
    try { return cleanDeadlines(JSON.parse(store.get('shikha-deadlines') || '[]')); }
    catch (e) { return []; }
  }
  function renderDeadlines() {
    const list = sortDeadlines(loadDeadlines());
    $('deadlines').innerHTML = list.length ? list.map((x, i) => {
      const n = daysLeft(x.date);
      const when = n === null ? '' : n < 0 ? t('passed', 'সময় শেষ')
        : n === 0 ? t('today', 'আজই') : n + t(' days left', ' দিন বাকি');
      return '<div class="item"><strong>' + escapeHtml(x.title) + '</strong>' +
        (n !== null && n <= 0 ? ' <span class="pill">' + when + '</span>' : '') + '<br>' +
        '<span class="muted">' + escapeHtml(x.date) + ' · ' + when + '</span> ' +
        '<button type="button" class="del" data-del="' + i + '" aria-label="' +
        escapeHtml(t('Delete ', 'মুছো ') + x.title) + '">✕</button></div>';
    }).join('') : '<p class="muted">' + t('No deadlines yet.', 'এখনো কোনো ডেডলাইন নেই।') + '</p>';
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      const l = sortDeadlines(loadDeadlines());
      l.splice(Number(b.dataset.del), 1);
      store.set('shikha-deadlines', JSON.stringify(l));
      renderDeadlines();
    });
  }

  // GPA rows
  function gpaRow(name, marks, optional) {
    const row = document.createElement('div');
    row.className = 'gpa-row';
    row.innerHTML =
      '<input class="g-name" maxlength="60" value="' + escapeHtml(name || '') + '">' +
      '<input class="g-marks" type="number" min="0" max="100" step="1" inputmode="numeric" value="' + escapeHtml(marks == null ? '' : marks) + '">' +
      '<label class="g-opt"><input type="checkbox" class="g-optional"' + (optional ? ' checked' : '') + '> <span>' + t('4th', '৪র্থ') + '</span></label>' +
      '<button type="button" class="del g-remove" aria-label="' + t('Remove subject', 'বিষয় বাদ দাও') + '">✕</button>';
    row.querySelector('.g-remove').onclick = () => row.remove();
    labelGpaRow(row);
    return row;
  }
  function labelGpaRow(row) {
    row.querySelector('.g-name').setAttribute('aria-label', t('Subject name', 'বিষয়ের নাম'));
    row.querySelector('.g-name').placeholder = t('Subject', 'বিষয়');
    row.querySelector('.g-marks').setAttribute('aria-label', t('Marks out of 100', '১০০-এর মধ্যে নম্বর'));
    row.querySelector('.g-marks').placeholder = t('Marks', 'নম্বর');
    row.querySelector('.g-opt span').textContent = t('4th', '৪র্থ');
    row.querySelector('.g-remove').setAttribute('aria-label', t('Remove subject', 'বিষয় বাদ দাও'));
  }
  function loadGpaSubjects() {
    const box = $('gpaRows'); box.innerHTML = '';
    subjectsFor($('level').value, $('group').value)
      .forEach(s => box.appendChild(gpaRow(subjectLabel(s, lang), '', false)));
    $('gpaResult').innerHTML = ''; lastGpa = null;
  }
  function readGpaEntries() {
    return Array.from(document.querySelectorAll('.gpa-row')).map(row => ({
      name: row.querySelector('.g-name').value,
      marks: row.querySelector('.g-marks').value,
      optional: row.querySelector('.g-optional').checked
    }));
  }
  function renderGpa() {
    if (!lastGpa) return;
    const r = lastGpa;
    if (!r.ok) {
      const msg = {
        empty: t('Add at least one subject first.', 'আগে অন্তত একটি বিষয় যোগ করো।'),
        marks: t('Every subject needs marks between 0 and 100.', 'প্রতিটি বিষয়ে ০ থেকে ১০০-এর মধ্যে নম্বর দাও।'),
        main: t('Keep at least one main subject (not 4th).', 'অন্তত একটি মূল বিষয় রাখো (৪র্থ নয়)।'),
        optional: t('Only one subject can be the 4th subject.', 'শুধু একটি বিষয়ই ৪র্থ বিষয় হতে পারে।')
      }[r.error];
      $('gpaResult').innerHTML = '<p class="error" role="alert">' + escapeHtml(msg) + '</p>';
      return;
    }
    $('gpaResult').innerHTML =
      '<div class="gpa-big">GPA ' + r.gpa.toFixed(2) + '</div>' +
      (r.passed ? '' : '<p class="error">' + t('A main subject is below 33, so overall it counts as fail.', 'একটি মূল বিষয়ে ৩৩-এর কম, তাই সার্বিকভাবে ফেল ধরা হয়।') + '</p>') +
      '<ul class="plain">' + r.rows.map(x =>
        '<li>' + escapeHtml(x.name) + ': ' + escapeHtml(x.marks) + ' — ' + x.letter +
        ' (GP ' + x.gp.toFixed(2) + ')' + (x.optional ? ' · ' + t('4th subject', '৪র্থ বিষয়') : '') + '</li>').join('') + '</ul>' +
      '<p class="muted">' + t('4th-subject bonus added: ', '৪র্থ বিষয়ের বোনাস যোগ হয়েছে: ') + r.bonus.toFixed(2) +
      t(' · divided by ', ' · ভাগ হয়েছে ') + r.mainCount + t(' main subjects.', 'টি মূল বিষয় দিয়ে।') + '</p>';
  }

  function renderRoutine() {
    if (!lastRoutine) return;
    $('routine').innerHTML = (lastRoutineMeta ? '<p><strong>' + escapeHtml(lastRoutineMeta) + '</strong></p>' : '') + lastRoutine.map(d =>
      '<div class="item"><strong>' + escapeHtml(lang === 'bn' ? d.dayBn : d.day) + '</strong>' +
      (d.light ? ' <span class="pill">' + t('light / revision', 'হালকা / revision') + '</span>' : '') +
      '<br><span class="muted">' + d.sessions.map(s =>
        escapeHtml(subjectLabel(s.subject, lang)) + ' ' + s.minutes + t(' min', ' মি.')).join(' · ') +
      '</span></div>').join('') +
      '<p class="muted">' + t('Sessions are 50 minutes study + 10 minutes break (25 minutes each at 1 hour/day, so no subject is missed). Swap subjects if your coaching time is different.', 'প্রতিটি session ৫০ মিনিট পড়া + ১০ মিনিট বিরতি (দিনে ১ ঘণ্টা হলে ২৫ মিনিট করে, যাতে কোনো বিষয় বাদ না যায়)। কোচিংয়ের সময় আলাদা হলে বিষয় অদলবদল করে নাও।') + '</p>';
  }

  function applyLang() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('[data-en-ph]').forEach(el => { el.placeholder = el.dataset[lang + 'Ph']; });
    $('langBtn').setAttribute('aria-label', t('Switch to Bangla', 'Switch to English'));
    document.querySelectorAll('.gpa-row').forEach(row => {
      labelGpaRow(row);
      const name = row.querySelector('.g-name');
      name.value = translateSubjectName(name.value, lang);
    });
    store.set('shikha-lang', lang);
    renderPlan(); renderDeadlines(); renderGpa(); renderRoutine();
  }

  $('langBtn').onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; applyLang(); };
  $('planBtn').onclick = () => { planShown = true; renderPlan(); };
  $('copyPlan').onclick = () => copyText(planText($('level').value, $('group').value, $('goal').value, lang), $('planStatus'));
  function ensurePrintable() {
    if (!planShown) $('planBtn').click();
    if (!lastRoutine) $('routineBtn').click();
  }
  $('printBtn').onclick = () => { ensurePrintable(); window.print(); };
  window.addEventListener('beforeprint', ensurePrintable);
  $('addDeadline').onclick = () => {
    const err = $('dError');
    if (!validDeadline($('dTitle').value, $('dDate').value)) {
      err.textContent = t('Please add a title and a real date.', 'শিরোনাম আর সঠিক তারিখ দাও।');
      err.hidden = false; return;
    }
    err.hidden = true;
    const l = loadDeadlines();
    l.push({ title: $('dTitle').value.trim(), date: $('dDate').value });
    store.set('shikha-deadlines', JSON.stringify(l));
    $('dTitle').value = ''; $('dDate').value = '';
    renderDeadlines();
  };
  $('loadSubjects').onclick = loadGpaSubjects;
  $('addSubject').onclick = () => {
    if (document.querySelectorAll('.gpa-row').length < 20) $('gpaRows').appendChild(gpaRow('', '', false));
  };
  $('calcGpa').onclick = () => { lastGpa = calculateGpa(readGpaEntries()); renderGpa(); };
  $('copyGpa').onclick = () => {
    if (!lastGpa || !lastGpa.ok) { lastGpa = calculateGpa(readGpaEntries()); renderGpa(); }
    if (lastGpa.ok) copyText(gpaText(lastGpa, lang), $('gpaStatus'));
  };
  $('routineBtn').onclick = () => {
    lastRoutine = generateRoutine($('level').value, $('group').value, $('hours').value);
    lastRoutineMeta = [$('level'), $('group')].map(sel => sel.options[sel.selectedIndex].textContent).join(' · ') +
      ' · ' + $('hours').value + t(' hours/day', ' ঘণ্টা/দিন');
    renderRoutine();
  };
  $('copyRoutine').onclick = () => {
    if (!lastRoutine) $('routineBtn').click();
    copyText(routineText(lastRoutine, lang), $('routineStatus'));
  };

  ['level', 'group', 'goal'].forEach(id => $(id).addEventListener('change', () => {
    if (planShown) renderPlan();
    if (lastRoutine) $('routineBtn').click(); // routine follows level/group
  }));
  $('hours').addEventListener('change', () => { if (lastRoutine) $('routineBtn').click(); });

  // Enter key works like the button, for keyboard users.
  [$('dTitle'), $('dDate')].forEach(el => el.addEventListener('keydown', e => {
    if (e.key === 'Enter') $('addDeadline').click();
  }));
  $('gpaRows').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('g-marks')) $('calcGpa').click();
  });

  loadGpaSubjects();
  applyLang();
}
