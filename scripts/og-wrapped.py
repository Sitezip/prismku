# Generates the /wrapped/ (Prism Wrapped) Open Graph card HTML; render: node scripts/shot.mjs /tmp/og-wrapped.html client/img/og-wrapped.png 1200 630
cols={'e':'#ff3b47','m':'#ff8c1a','h':'#2ecc71','x':'#2f7bff','-':'#ffffff1c'}
strip='emm-hhxe-mmhxx-emhhm-xxh-mmeh-hxxmhe-mm-hxxx'
cells=''.join(f'<div style="width:30px;height:30px;border-radius:8px;background:{cols[c]}"></div>' for c in strip[:42])
html=f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(circle at 15% 25%,#ff5cc855,transparent 35%),radial-gradient(circle at 85% 20%,#2ecc7155,transparent 35%),radial-gradient(circle at 70% 90%,#2f7bff55,transparent 35%),#120b2e;font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:56px;padding:0 70px;box-sizing:border-box;overflow:hidden">
<div style="padding:10px;border-radius:30px;background:conic-gradient(#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#19d3c5,#2f7bff,#9b5cff,#ff5cc8,#ff3b47);box-shadow:0 0 60px #ff5cc888">
<div style="background:#1d1247;border-radius:22px;padding:24px 26px;width:330px;text-align:center">
<div style="font-size:16px;letter-spacing:.2em;color:#d8ccff">YOUR 2026 PERSONA</div>
<div style="font-size:84px;line-height:1.15">🔥</div><div style="font-size:34px;font-weight:900">Daily Devotee</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0">
<div style="background:#ffffff14;border-radius:12px;padding:8px"><div style="font-size:34px;font-weight:900">38</div><div style="font-size:14px;color:#d8ccff">dailies</div></div>
<div style="background:#ffffff14;border-radius:12px;padding:8px"><div style="font-size:34px;font-weight:900">12</div><div style="font-size:14px;color:#d8ccff">best streak</div></div></div>
<div style="display:grid;grid-template-columns:repeat(7,30px);gap:6px;justify-content:center">{cells}</div></div></div>
<div><div style="font-size:30px;color:#d8ccff;font-weight:700">🎁 Prismku</div>
<div style="font-size:88px;font-weight:900;background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent;line-height:1.05">Prism<br>Wrapped 2026</div>
<div style="font-size:34px;font-weight:700;margin-top:14px">Your year of Rainbow Sudoku</div>
<div style="font-size:25px;color:#d8ccff;margin-top:12px;max-width:560px">Streaks, Full Rainbows, your color of the year and your puzzle persona.</div>
<div style="font-size:28px;color:#ffd60a;margin-top:18px;font-weight:700">prismku.com/wrapped · free</div></div></body></html>'''
open('/tmp/og-wrapped.html','w').write(html)
