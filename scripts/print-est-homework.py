from pathlib import Path
import html,re,json,subprocess,sys,os

def esc(s): return html.escape(s,quote=False)
def passage(p):
    def inline(text):
        return ''.join(x if x in ('<u>','</u>') else esc(re.sub(r'<[^>]+>','',x)) for x in re.split(r'(</?u>)',text))
    return ''.join('<p>'+inline(b)+'</p>' for b in re.split(r'\n\s*\n',p))
CSS='''@page{size:A4;margin:16mm}body{font-family:"Times New Roman",Times,serif;font-size:11.5pt;color:#111;line-height:1.35}
h1{font-size:19pt;margin:0 0 2mm}.sub{font-size:10pt;color:#444;margin:0 0 5mm}.nm{display:flex;gap:8mm;margin-bottom:5mm;font-size:10.5pt}.nm span{flex:1;border-bottom:1px solid #111;padding-bottom:1mm}.nm span.s{flex:.6}
.dir{border:1.5px solid #111;padding:3mm 4mm;font-size:10.5pt;margin-bottom:6mm}.q{break-inside:avoid;margin-bottom:6mm}.p{border:1px solid #888;background:#fafafa;padding:3mm 4mm;font-size:10.5pt;margin-bottom:2.5mm;box-decoration-break:clone;-webkit-box-decoration-break:clone}.p p{margin:0;orphans:2;widows:2}.p p+p{margin-top:0.8em}
.answers{break-inside:avoid}.qt{font-weight:bold;margin:0 0 1.5mm;break-after:avoid}.c{margin:0 0 .8mm;padding-left:6mm;text-indent:-6mm;break-inside:avoid}u{text-decoration:underline}
.sheet{break-before:page}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:4mm 12mm;margin-top:8mm}.row{display:flex;align-items:center;gap:3mm;font-size:11pt}.row b{width:8mm;text-align:right}
.bub{display:inline-flex;width:6.2mm;height:6.2mm;border:1.2px solid #111;border-radius:50%;align-items:center;justify-content:center;font-size:8pt;margin-right:1.5mm}'''
D=json.loads(Path(sys.argv[1]).read_text()); work=Path(sys.argv[2]);work.mkdir(exist_ok=True,parents=True)
for lid in sys.argv[3:]:
    l=D['lessons'][lid];ids=l['bank'];n=len(ids);area=l['skill']
    st='<h1>EST Homework: %s</h1><p class="sub">%s | %d questions from the EST I HS Literacy 2026 tests</p><div class="nm"><span>Name:</span><span>Date:</span><span class="s">Score: &nbsp; / %d</span></div>'%(esc(l['title']),esc(area),n,n)
    st+='<div class="dir"><b>Directions.</b> Read each passage or sentence. Choose the best answer. &ldquo;NO CHANGE&rdquo; means the underlined part is already correct. Mark one answer per question on the answer sheet on the last page. Work alone and read the whole sentence before you choose.</div>'
    for k,qid in enumerate(ids,1):
        q=D['questions'][qid]
        st+='<div class="q"><div class="p">%s</div><div class="answers"><p class="qt">%d. %s</p>'%(passage(q['passage']),k,esc(q['q']))
        for x,c in zip('ABCD',q['c']): st+='<p class="c">%s. %s</p>'%(x,esc(c))
        st+='</div></div>'
    st+='<div class="sheet"><h1>Answer Sheet</h1><div class="nm"><span>Name:</span><span>Date:</span></div><p>Fill in one circle for each question.</p><div class="grid">'
    for k in range(1,n+1):
        st+='<div class="row"><b>%d.</b><span>'%k+''.join('<span class="bub">%s</span>'%x for x in 'ABCD')+'</span></div>'
    st+='</div></div>'
    out=work/f'est-{lid}-student.pdf'; f=work/f'est-{lid}-student.html'
    f.write_text('<!doctype html><meta charset="utf-8"><title>%s-student</title><style>%s</style>%s'%(esc(lid),CSS,st))
    ch=subprocess.run([os.environ.get('CHROME_BIN','google-chrome'),'--headless','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--print-to-pdf='+str(out),f.resolve().as_uri()],capture_output=True,text=True,check=True)
    assert out.stat().st_size>1000,ch.stderr
    f.unlink()
    print(out.name,out.stat().st_size)
