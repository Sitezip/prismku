# Generates the /jigsaw/ (Prism Jigsaw) Open Graph card HTML; render: node scripts/shot.mjs /tmp/og-jigsaw.html client/img/og-jigsaw.png 1200 630
import subprocess, json
cols=['','#ff3b47','#2f7bff','#ffd60a','#2ecc71','#fff1d0','#ff8c1a','#9b5cff']
tint=['#ffffff18','#78aaff40','#ff96c840','#8cffbe38','#ffd60a33','#c88cff40']
# A practice 7×7 layout (not a daily, so the card spoils nothing) with its starting colors.
b=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {jBoard,tints} from './client/jigsaw.js'; const b=jBoard('j-7',20261214); console.log(JSON.stringify({r:b.regions,p:b.puzzle,s:b.solution,t:tints(b.regions,7)}))"]))
R,P,S,T=b['r'],b['p'],b['s'],b['t']
show=set(i for i,v in enumerate(P) if v)|{i for i in range(49) if R[i] in (R[24],)}  # one finished piece glows
s=''
for i in range(49):
  r,c=divmod(i,7); v=S[i] if i in show else 0
  w=[('right',c<6 and R[i]!=R[i+1]),('bottom',r<6 and R[i]!=R[i+7]),('left',c>0 and R[i]!=R[i-1]),('top',r>0 and R[i]!=R[i-7])]
  border=''.join(f'border-{k}:4px solid #fff;' for k,on in w if on)
  ring='box-shadow:0 0 18px #ffd60a,inset 0 -5px 0 #0003,inset 0 4px 0 #fff5;' if R[i]==R[24] else 'box-shadow:inset 0 -5px 0 #0003,inset 0 4px 0 #fff5;'
  bg=cols[v] if v else tint[min(5,T[R[i]])]
  s+=f'<div style="box-sizing:border-box;width:58px;height:58px;border-radius:6px;background:{bg};{border}{ring if v else ""}"></div>'
html=f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(circle at 20% 30%,#2ecc7144,transparent 35%),radial-gradient(circle at 85% 25%,#ff5cc855,transparent 35%),radial-gradient(circle at 70% 85%,#2f7bff55,transparent 35%),#120b2e;font-family:system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:56px;padding:0 64px;box-sizing:border-box;overflow:hidden">
<div style="padding:12px;border-radius:30px;background:conic-gradient(#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#19d3c5,#2f7bff,#9b5cff,#ff5cc8,#ff3b47);box-shadow:0 0 60px #2ecc7188">
<div style="display:grid;grid-template-columns:repeat(7,auto);gap:3px;background:#1d1247;padding:14px;border-radius:22px">{s}</div></div>
<div><div style="font-size:30px;color:#d8ccff;font-weight:700">🧩 Prismku</div>
<div style="font-size:88px;font-weight:900;background:linear-gradient(90deg,#ff3b47,#ff8c1a,#ffd60a,#2ecc71,#2f7bff,#9b5cff);-webkit-background-clip:text;color:transparent;line-height:1.05">Prism Jigsaw</div>
<div style="font-size:38px;font-weight:700;margin-top:12px">Rainbow Sudoku with<br>puzzle-piece regions</div>
<div style="font-size:26px;color:#d8ccff;margin-top:16px;max-width:600px">Four daily boards, 5×5 to 9×9.<br>New piece shapes every day.</div>
<div style="font-size:28px;color:#ffd60a;margin-top:20px;font-weight:700">prismku.com/jigsaw · free daily</div></div></body></html>'''
open('/tmp/og-jigsaw.html','w').write(html)
