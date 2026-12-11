# Generates the /x/ (Prism X) Open Graph card HTML; render: node scripts/shot.mjs /tmp/og-x.html client/img/og-x.png 1200 630
cols=['','#ff3b47','#2f7bff','#ffd60a','#2ecc71','#fff1d0','#ff8c1a']
g='500160106450201300300621400236600500'
s=''
for i,ch in enumerate(g):
  v=int(ch); r,c=divmod(i,6); d=(r==c) or (r+c==5)
  mr='margin-right:8px;' if c==2 else ''; mb='margin-bottom:8px;' if r in (1,3) else ''
  ring='0 0 0 4px #fff,0 0 22px #ffd60a,' if d else ''
  if v: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:{cols[v]};box-shadow:{ring}inset 0 -5px 0 #0003,inset 0 4px 0 #fff5"></div>'
  else: s+=f'<div style="{mr}{mb}width:62px;height:62px;border-radius:12px;background:{"#ffd60a2a" if d else "#ffffff12"};{"outline:2px dashed #ffd60a99;outline-offset:-5px" if d else ""}"></div>'
html=f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(circle at 20% 30%,#ffd60a44,transparent 35%),radial-gradient(circle at 85% 25%,#ff3b4755,transparent 35%),radial-gradient(circle at 70% 85%,#2f7bff55,transparent 35%),#120b2e;font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:60px;padding:0 70px;box-sizing:border-box;overflow:hidden">
<div style="padding:12px;border-radius:30px;background:conic-gradient(#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#19d3c5,#2f7bff,#9b5cff,#ff5cc8,#ff3b47);box-shadow:0 0 60px #ffd60a88">
<div style="display:grid;grid-template-columns:repeat(6,auto);gap:6px;background:#1d1247;padding:14px;border-radius:22px">{s}</div></div>
<div><div style="font-size:30px;color:#d8ccff;font-weight:700">✖️ Prismku</div>
<div style="font-size:96px;font-weight:900;background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent;line-height:1.05">Prism X</div>
<div style="font-size:38px;font-weight:700;margin-top:12px">Rainbow Sudoku where<br>the diagonals count too</div>
<div style="font-size:26px;color:#d8ccff;margin-top:16px;max-width:600px">Four daily boards, 4×4 to 9×9.<br>No color repeats in a row, column, box or X.</div>
<div style="font-size:28px;color:#ffd60a;margin-top:20px;font-weight:700">prismku.com/x · free daily</div></div></body></html>'''
open('/tmp/og-x.html','w').write(html)
