export default async (page, shot) => { const J = async (n, f, ...a) => { const t = Date.now(), v = await page.evaluate(f, a); console.log(n, v, Date.now() - t, 'ms'); };
  const near = "w.units.filter(u=>u.team===1&&!u.dead&&u.poi<0&&Math.hypot(u.x-w.me.x,u.y-w.me.y)<9).length>";
  await J('start', () => { start('sedlo', 'kovrad', 1, 1); cam.dist = 20.5; return 1; });
  await J('noc3', q => { const s = run("w.day>=3&&w.phase==='noc'&&" + q[0] + '7'); film(26); return s + ' ' + snap(); }, near); await shot('c_noc3');
  await J('noc3b', () => { film(34); return snap(); }); await shot('c_noc3b');
  await J('noc6', q => { const s = run("w.day>=6&&w.phase==='noc'&&" + q[0] + '9'); film(26); return s + ' ' + snap(); }, near); await shot('c_noc6'); };
