// Run with: node tests/test.js
const assert = require('assert');
const a = require('../app.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

// original planner behaviour
t('ssc science subjects', () => assert.ok(a.subjectsFor('ssc', 'science').includes('Physics')));
t('hsc commerce subjects', () => assert.ok(a.subjectsFor('hsc', 'commerce').includes('Accounting')));
t('unknown group empty', () => assert.deepStrictEqual(a.subjectsFor('ssc', 'x'), []));
t('subjects list is a copy', () => { a.subjectsFor('ssc', 'science').push('Hacked'); assert.ok(!a.subjectsFor('ssc', 'science').includes('Hacked')); });
t('roadmap has goal tip', () => assert.ok(a.roadmapFor('hsc', 'engineering').join(' ').includes('Mathematics')));
t('roadmap in Bangla', () => assert.ok(a.roadmapFor('ssc', 'medical', 'bn').join(' ').includes('জীববিজ্ঞান')));
t('subject label in Bangla', () => assert.strictEqual(a.subjectLabel('Physics', 'bn'), 'পদার্থবিজ্ঞান'));
t('days left', () => assert.strictEqual(a.daysLeft('2026-12-25', new Date('2026-12-19T12:00:00')), 6));
t('days left invalid date is null', () => assert.strictEqual(a.daysLeft('2026-02-31'), null));
t('sort deadlines', () => assert.strictEqual(a.sortDeadlines([{ title: 'b', date: '2027-01-02' }, { title: 'a', date: '2026-12-20' }])[0].date, '2026-12-20'));
t('valid deadline', () => {
  assert.ok(a.validDeadline('SSC', '2026-12-20'));
  assert.ok(!a.validDeadline('', '2026-12-20'));
  assert.ok(!a.validDeadline('SSC', '20-12-2026'));
  assert.ok(!a.validDeadline('SSC', '2026-02-31')); // not a real date
});
t('corrupt saved deadlines are dropped, not crashed on', () => {
  assert.deepStrictEqual(a.cleanDeadlines('junk'), []);
  assert.deepStrictEqual(a.cleanDeadlines([null, { title: 5, date: 'x' }, { title: ' ok ', date: '2027-01-01' }]),
    [{ title: 'ok', date: '2027-01-01' }]);
});
t('escapeHtml escapes tags and quotes', () =>
  assert.strictEqual(a.escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;'));

// GPA helper
t('grade points at boundaries', () => {
  assert.strictEqual(a.gradePoint(80), 5);
  assert.strictEqual(a.gradePoint(79), 4);
  assert.strictEqual(a.gradePoint(33), 1);
  assert.strictEqual(a.gradePoint(32), 0);
  assert.strictEqual(a.gradePoint(101), null);
  assert.strictEqual(a.gradePoint(''), null);
});
t('letter grades', () => {
  assert.strictEqual(a.letterGrade(85), 'A+');
  assert.strictEqual(a.letterGrade(62), 'A-');
  assert.strictEqual(a.letterGrade(10), 'F');
});
t('gpa without 4th subject', () => {
  const r = a.calculateGpa([{ name: 'Bangla', marks: 80 }, { name: 'English', marks: 70 }]);
  assert.strictEqual(r.gpa, 4.5);
  assert.strictEqual(r.bonus, 0);
});
t('gpa 4th subject bonus only above 2.00', () => {
  // main: 4 + 4 = 8, optional A+ bonus 3, total 11 / 2 main = 5.5 -> capped 5.00
  const r = a.calculateGpa([
    { name: 'Bangla', marks: 75 }, { name: 'English', marks: 72 },
    { name: 'Higher Mathematics', marks: 90, optional: true }
  ]);
  assert.strictEqual(r.bonus, 3);
  assert.strictEqual(r.gpa, 5);
  // optional GP 3.00 gives only +1.00 bonus
  const r2 = a.calculateGpa([
    { name: 'Bangla', marks: 70 }, { name: 'English', marks: 70 },
    { name: 'ICT', marks: 55, optional: true }
  ]);
  assert.strictEqual(r2.bonus, 1);
  assert.strictEqual(r2.gpa, 4.5);
});
t('gpa failing main subject is overall fail, failing 4th is not', () => {
  const fail = a.calculateGpa([{ name: 'Bangla', marks: 90 }, { name: 'English', marks: 20 }]);
  assert.strictEqual(fail.passed, false);
  assert.strictEqual(fail.gpa, 0);
  const ok = a.calculateGpa([
    { name: 'Bangla', marks: 80 }, { name: 'English', marks: 80 },
    { name: 'ICT', marks: 10, optional: true }
  ]);
  assert.strictEqual(ok.passed, true);
  assert.strictEqual(ok.gpa, 5);
});
t('gpa rejects bad input', () => {
  assert.strictEqual(a.calculateGpa([]).error, 'empty');
  assert.strictEqual(a.calculateGpa([{ name: 'Bangla', marks: '' }]).error, 'marks');
  assert.strictEqual(a.calculateGpa([{ name: 'Bangla', marks: 80, optional: true }]).error, 'main');
  assert.strictEqual(a.calculateGpa([
    { name: 'A', marks: 80 }, { name: 'B', marks: 80, optional: true },
    { name: 'C', marks: 80, optional: true }
  ]).error, 'optional');
});

// study routine
t('routine has 7 days, Friday light', () => {
  const r = a.generateRoutine('hsc', 'science', 4);
  assert.strictEqual(r.length, 7);
  assert.strictEqual(r[0].sessions.length, 4);
  assert.strictEqual(r[6].day, 'Friday');
  assert.strictEqual(r[6].sessions.length, 2);
  assert.ok(r.every(d => d.sessions.every(s => s.minutes === 50)));
});
t('routine covers every subject during the week', () => {
  const r = a.generateRoutine('ssc', 'commerce', 3);
  const seen = new Set(r.flatMap(d => d.sessions.map(s => s.subject)));
  a.subjectsFor('ssc', 'commerce').forEach(s => assert.ok(seen.has(s), 'missing ' + s));
});
t('routine no repeat subject in one day', () => {
  a.generateRoutine('hsc', 'arts', 6).forEach(d => {
    const names = d.sessions.map(s => s.subject);
    assert.strictEqual(new Set(names).size, names.length);
  });
});
t('routine clamps hours and handles unknown group', () => {
  assert.strictEqual(a.generateRoutine('hsc', 'science', 99)[0].sessions.length, 6);
  assert.strictEqual(a.generateRoutine('hsc', 'science', 0)[0].sessions.length, 2); // 1h = 2 x 25 min
  assert.deepStrictEqual(a.generateRoutine('hsc', 'x', 3), []);
});

// copy / share text
t('plan text in both languages', () => {
  assert.ok(a.planText('ssc', 'science', 'engineering', 'en').includes('Physics'));
  assert.ok(a.planText('ssc', 'science', 'engineering', 'bn').includes('পদার্থবিজ্ঞান'));
});
t('gpa and routine text', () => {
  const g = a.calculateGpa([{ name: 'Bangla', marks: 80 }]);
  assert.ok(a.gpaText(g, 'en').includes('GPA: 5.00'));
  assert.ok(a.routineText(a.generateRoutine('ssc', 'science', 2), 'bn').includes('শনিবার'));
});

t('subject name follows language toggle, custom name kept', () => {
  assert.strictEqual(a.translateSubjectName('Physics', 'bn'), 'পদার্থবিজ্ঞান');
  assert.strictEqual(a.translateSubjectName('পদার্থবিজ্ঞান', 'en'), 'Physics');
  assert.strictEqual(a.translateSubjectName('My Subject', 'bn'), 'My Subject');
});

t('routine covers every subject even at 1-2 hours a day, all groups', () => {
  for (const level of ['ssc', 'hsc']) for (const group of ['science', 'commerce', 'arts']) {
    for (const hours of [1, 2]) {
      const seen = new Set(a.generateRoutine(level, group, hours).flatMap(d => d.sessions.map(x => x.subject)));
      a.subjectsFor(level, group).forEach(sub =>
        assert.ok(seen.has(sub), level + ' ' + group + ' ' + hours + 'h missing ' + sub));
    }
  }
});
t('deadline year must be realistic', () => {
  assert.ok(!a.validDeadline('SSC', '1999-12-20'));
  assert.ok(a.isRealDate('2024-02-29'));
  assert.ok(!a.isRealDate('2026-02-29'));
});

t('routine is balanced, exact sessions, no same-day repeat at any hours', () => {
  for (const level of ['ssc', 'hsc']) for (const group of ['science', 'commerce', 'arts']) {
    for (let hours = 1; hours <= 6; hours++) {
      const r = a.generateRoutine(level, group, hours);
      const perDay = hours === 1 ? 2 : hours;
      r.slice(0, 6).forEach(d => {
        assert.strictEqual(d.sessions.length, perDay, level + group + hours + d.day);
        assert.strictEqual(new Set(d.sessions.map(x => x.subject)).size, perDay);
      });
    }
  }
  const counts = {};
  a.generateRoutine('hsc', 'arts', 3).slice(0, 6)
    .forEach(d => d.sessions.forEach(x => { counts[x.subject] = (counts[x.subject] || 0) + 1; }));
  assert.ok(counts.English <= 4, 'English should not take every day: ' + JSON.stringify(counts));
});

console.log(n + ' tests passed');
