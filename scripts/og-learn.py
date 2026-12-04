# Generates the /learn/ (Prism Academy) Open Graph card HTML; render: node scripts/shot.mjs /tmp/og-learn.html client/img/og-learn.png 1200 630
cols=['','#ff3b47','#2f7bff','#ffd60a','#2ecc71','#fff1d0','#ff8c1a']
g='000000000000004010020000500000600000'; target=12; wit={14,16,19,24,30}
s=''
for i,ch in enumerate(g):
  v=int(ch); r,c=divmod(i,6)
  mr='margin-right:8px;' if c==2 else ''; mb='margin-bottom:8px;' if r in (1,3) else ''
  if i==target: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:#1d1247;box-shadow:0 0 0 4px #fff,0 0 26px #fff;display:grid;place-items:center;font:900 40px system-ui;color:#ffd60a">?</div>'
  elif v:
    col=cols[v]; glow=f'0 0 0 4px #ffd60a,0 0 22px #ffd60a,' if i in wit else ''
    s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:{col};box-shadow:{glow}inset 0 -5px 0 #0003,inset 0 4px 0 #fff5"></div>'
  else: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:#ffffff12"></div>'
html=f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(circle at 20% 30%,#9b5cff55,transparent 35%),radial-gradient(circle at 85% 25%,#2f7bff66,transparent 35%),radial-gradient(circle at 70% 85%,#ffd60a44,transparent 35%),#120b2e;font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:60px;padding:0 70px;box-sizing:border-box;overflow:hidden">
<div style="padding:12px;border-radius:30px;background:conic-gradient(#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#19d3c5,#2f7bff,#9b5cff,#ff5cc8,#ff3b47);box-shadow:0 0 60px #9b5cff88">
<div style="display:grid;grid-template-columns:repeat(6,auto);gap:6px;background:#1d1247;padding:14px;border-radius:22px">{s}</div></div>
<div><div style="font-size:30px;color:#d8ccff;font-weight:700">🎓 Prismku</div>
<div style="font-size:84px;font-weight:900;background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent;line-height:1.05">Prism Academy</div>
<div style="font-size:36px;font-weight:700;margin-top:12px">Learn Rainbow Sudoku<br>in four tiny lessons</div>
<div style="font-size:26px;color:#d8ccff;margin-top:16px;max-width:520px">This tile sees five colors. Which one is missing?<br>Then prove tiles in endless drills.</div>
<div style="font-size:28px;color:#ffd60a;margin-top:20px;font-weight:700">prismku.com/learn · free</div></div></body></html>'''
open('/tmp/og-learn.html','w').write(html)
