# Generates the /make/ (Prism Studio) Open Graph card HTML; render: node scripts/shot.mjs /tmp/og-make.html client/img/og-make.png 1200 630
cols=['','#ff3b47','#2f7bff','#ffd60a','#2ecc71','#fff1d0','#ff8c1a']
g='100030000600040010020000500000600002'; new={4,27}
s=''
for i,ch in enumerate(g):
  v=int(ch); r,c=divmod(i,6)
  mr='margin-right:8px;' if c==2 else ''; mb='margin-bottom:8px;' if r in (1,3) else ''
  if v:
    glow='0 0 0 4px #ffd60a,0 0 22px #ffd60a,' if i in new else ''
    s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:{cols[v]};box-shadow:{glow}inset 0 -5px 0 #0003,inset 0 4px 0 #fff5"></div>'
  elif i==14: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:#ffffff12;display:grid;place-items:center;font-size:40px">🖌️</div>'
  else: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:#ffffff12"></div>'
html=f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(circle at 20% 30%,#ff5cc855,transparent 35%),radial-gradient(circle at 85% 25%,#2ecc7155,transparent 35%),radial-gradient(circle at 70% 85%,#2f7bff55,transparent 35%),#120b2e;font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:60px;padding:0 70px;box-sizing:border-box;overflow:hidden">
<div style="padding:12px;border-radius:30px;background:conic-gradient(#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#19d3c5,#2f7bff,#9b5cff,#ff5cc8,#ff3b47);box-shadow:0 0 60px #ff5cc888">
<div style="display:grid;grid-template-columns:repeat(6,auto);gap:6px;background:#1d1247;padding:14px;border-radius:22px">{s}</div></div>
<div><div style="font-size:30px;color:#d8ccff;font-weight:700">🧩 Prismku</div>
<div style="font-size:84px;font-weight:900;background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent;line-height:1.05">Prism Studio</div>
<div style="font-size:36px;font-weight:700;margin-top:12px">Make your own<br>Rainbow Sudoku</div>
<div style="font-size:26px;color:#d8ccff;margin-top:16px;max-width:520px">Paint the colors. We check it has exactly one answer.<br>Then dare your friends with a link.</div>
<div style="font-size:28px;color:#ffd60a;margin-top:20px;font-weight:700">prismku.com/make · free</div></div></body></html>'''
open('/tmp/og-make.html','w').write(html)
