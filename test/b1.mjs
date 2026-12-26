export default async (page, shot) => { const J = async (n, f, ...a) => { const t = Date.now(), v = await page.evaluate(f, a); console.log(n, v, Date.now() - t, 'ms'); };
  await J('start', () => { start('brod', 'kovrad', 0, 1); return sc.w.M.props.length; }); await J('den', () => { run('w.tick>=70'); film(24); cam.dist = 18; cam.update(r.time); film(2); return snap(); }); await shot('b_den');
  await J('noc', () => { const s = run("w.phase==='noc' && w.units.filter(u=>u.team===1&&!u.dead&&u.poi<0&&Math.hypot(u.x-w.M.kx,u.y-w.M.ky)<11).length>5"); film(30); return s + ' ' + snap(); }); await shot('b_noc');
  await J('noc2', () => { film(40); return snap(); }); await shot('b_noc2'); };
