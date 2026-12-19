
const assert=require('assert');const a=require('../app.js');let n=0;const t=(name,fn)=>{fn();n++;console.log('ok -',name);};
t('ssc science subjects',()=>assert.ok(a.subjectsFor('ssc','science').includes('Physics')));
t('hsc commerce subjects',()=>assert.ok(a.subjectsFor('hsc','commerce').includes('Accounting')));
t('unknown group empty',()=>assert.deepStrictEqual(a.subjectsFor('ssc','x'),[]));
t('roadmap has goal tip',()=>assert.ok(a.roadmapFor('hsc','engineering').join(' ').includes('Mathematics')));
t('days left',()=>assert.strictEqual(a.daysLeft('2026-12-25',new Date('2026-12-19T12:00:00')),6));
t('sort deadlines',()=>assert.strictEqual(a.sortDeadlines([{date:'2027-01-02'},{date:'2026-12-20'}])[0].date,'2026-12-20'));
t('valid deadline',()=>{assert.ok(a.validDeadline('SSC','2026-12-20'));assert.ok(!a.validDeadline('','2026-12-20'));assert.ok(!a.validDeadline('SSC','20-12-2026'));});
console.log(n+' tests passed');
