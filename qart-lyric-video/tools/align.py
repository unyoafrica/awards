import json, re, difflib, sys
S='/tmp/claude-0/s/228614998048/scratchpad/'
cards=json.load(open(S+'cards.json')); rec=json.load(open(S+'words.json'))
norm=lambda w: re.sub(r'[^a-z0-9]','',w.lower())
ALIAS={'qart':['cart','car','quart','part','kart','got','back','at'],'oya':['oh','yeah','oy'],'omo':['oh','more','um','i'],
 'dey':['they','the','day','did','de','take'],'na':['now','no','nay'],'ooo':['oh','ooh','o'],'wey':['way','where','what','with'],
 'sales':['cells'],'wins':['wings','winds','wind'],'hustle':['husband'],'oooh':['oh']}
def sim(a,b):
    if not a or not b: return 0
    if a==b: return 1
    if b in ALIAS.get(a,[]): return 0.75
    r=difflib.SequenceMatcher(None,a,b).ratio()
    return r if r>=0.6 else 0
L=[]  # lyric words
use=[c for c in cards if c['t']<158]
for ci,c in enumerate(use):
    txt=c.get('sing') or ' '.join(r['tx'] for r in c['rows'])
    ws=[w for w in txt.replace('*','').split() if norm(w)]
    nxt=use[ci+1]['t'] if ci+1<len(use) else 158
    c['_n']=len(ws)
    for k,w in enumerate(ws): L.append(dict(ci=ci,k=k,w=norm(w),lo=c['t']-2.0,hi=nxt+1.2))
R=[dict(w=norm(x['w']),t=x['t']) for x in rec if norm(x['w'])]
n,m=len(L),len(R)
f=[[0.0]*(m+1) for _ in range(n+1)]; bk=[[0]*(m+1) for _ in range(n+1)]
for i in range(1,n+1):
    li=L[i-1]
    for j in range(1,m+1):
        rj=R[j-1]; best=f[i-1][j]; b=1
        if f[i][j-1]>best: best=f[i][j-1]; b=2
        if li['lo']<=rj['t']<=li['hi']:
            s=sim(li['w'],rj['w'])
            if s and f[i-1][j-1]+s>best: best=f[i-1][j-1]+s; b=3
        f[i][j]=best; bk[i][j]=b
i,j=n,m; T=[None]*n
while i>0 and j>0:
    b=bk[i][j]
    if b==3: T[i-1]=R[j-1]['t']; i-=1; j-=1
    elif b==1: i-=1
    else: j-=1
matched=sum(t is not None for t in T); print('matched',matched,'of',n, file=sys.stderr)
# fill unmatched runs: words in the previous anchor's card trail it,
# words in later cards lead into the next anchor (the singer starts a line on time)
i=0
while i<n:
    if T[i] is not None: i+=1; continue
    j=i
    while j<n and T[j] is None: j+=1
    prev=T[i-1] if i>0 else 0.3
    nxt=T[j] if j<n else prev+0.35*(j-i+1)
    pci=L[i-1]['ci'] if i>0 else -1
    nci=L[j]['ci'] if j<n else 10**9
    trail=[k for k in range(i,j) if L[k]['ci']==pci]
    lead=[k for k in range(i,j) if L[k]['ci']!=pci]
    if pci==nci:  # all inside one card: spread evenly
        step=(nxt-prev)/(j-i+1)
        for q,k in enumerate(range(i,j)): T[k]=prev+step*(q+1)
    else:
        gap=nxt-prev
        st=min(0.32, gap/(len(trail)+len(lead)+1))
        for q,k in enumerate(trail): T[k]=prev+st*(q+1)
        for q,k in enumerate(lead): T[k]=nxt-st*(len(lead)-q)
    i=j
MAN={34.0:[35.92,36.36,36.64,37.0,37.16,37.44],35.9:[38.16,38.32,38.56],37.0:[39.32,39.44,39.6,40.08,40.36,40.68,40.88],
69.3:[71.16,71.5,71.72,71.92,72.32,72.72,73.04],78.5:[80.3,80.52,80.84,81.04,81.48,81.92,82.08],
133.1:[135.28,135.56,135.8,136.0,136.48,136.88,137.2],142.7:[144.48,144.8,145.0,145.2,145.68,146.08,146.4],145.6:[148.72,149.1],148.0:[150.24,150.72,150.88,151.2],152.0:[152.8,153.04,153.52,153.68,154.08,154.24],153.9:[154.72,154.88,155.04,155.28,155.52],155.7:[156.1,156.5]}
for ci,c in enumerate(use):
    if c['t'] in MAN:
        ks=[k for k,l in enumerate(L) if l['ci']==ci]
        for k,v in zip(ks,MAN[c['t']]): T[k]=v
for k in range(1,n):
    if T[k]<T[k-1]+0.06: T[k]=T[k-1]+0.06
out={}
prevT=-1; prevLast=-1
for ci,c in enumerate(use):
    ws=[T[k] for k,l in enumerate(L) if l['ci']==ci]
    lead=0.3 if c.get('tr') in ('basket','basketL','blob','wave','circle','slide') else 0.12
    nt=max(ws[0]-lead, prevLast+0.12, prevT+0.4) if ci else 0.0
    nt=min(nt, ws[0]) if ci else 0.0
    out[str(c['t']) if c['t']!=int(c['t']) else str(int(c['t']))]=dict(t=round(nt,3),w=[round(x,3) for x in ws])
    prevT=nt; prevLast=ws[-1]
    flag=' '.join(f"{l['w']}{'' if any(abs(T[k]-r['t'])<1e-6 for r in R) else '?'}@{T[k]:.2f}" for k,l in enumerate(L) if l['ci']==ci)
    print(f"{c['t']:7.2f}->{nt:7.2f} {flag}", file=sys.stderr)
open('/home/user/awards/qart-lyric-video/timings.js','w').write('// Per-word sung times (seconds), from vocal separation + ASR, aligned to the lyrics.\n// Generated; keys are each card\'s rough t in lyrics.js.\nwindow.QART_TIMING = '+json.dumps(out)+';\n')
