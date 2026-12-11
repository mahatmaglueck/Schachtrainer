import csv,glob,re,sys,json
L=sys.argv[1]; P='/home/claude/pub/schachtrainer/l10n/ui.csv'
r=list(csv.reader(open(P,encoding='utf-8')))
hdr=r[0]; rows=r[1:]
if L not in hdr:
  hdr.append(L); [x.append('') for x in rows]
ci=hdr.index(L)
tr={}
for f in sorted(glob.glob(f'/tmp/i18n/{L}/*.tsv')):
  for line in open(f,encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip(): continue
    i,v=line.split('\t',1); tr[int(i)]=v
de2i={x[0]:i for i,x in enumerate(rows)}
colon=' :' if L=='fr' else ('：' if L in('zh','ja') else ':')
# derive colon variants and arrow rows
O=json.load(open('/home/claude/pub/schachtrainer/src/openings.json',encoding='utf-8'))
for i,x in enumerate(rows):
  if i in tr: continue
  k=x[0]
  if k.endswith(':') and k[:-1] in de2i and de2i[k[:-1]] in tr: tr[i]=tr[de2i[k[:-1]]].rstrip()+colon
for g in O:
  k=g['label']+' '+g['name']+' → {m}'
  if k in de2i:
    lb=tr.get(de2i.get(g['label'],-1),g['label']); nm=tr.get(de2i.get(g['name'],-1))
    if nm: tr[de2i[k]]=lb+' '+nm+' → {m}'
bad=0
for i,v in tr.items():
  k=rows[i][0]
  if sorted(re.findall(r'\{(\w+)\}',k))!=sorted(re.findall(r'\{(\w+)\}',v)): print('PH',i,k[:50],'|',v[:50]); bad+=1; continue
  rows[i][ci]=v
miss=[i for i,x in enumerate(rows) if not x[ci]]
print(L,'translated',len(rows)-len(miss),'missing',len(miss),'bad',bad)
print('missing ids:',miss[:60])
w=csv.writer(open(P,'w',encoding='utf-8',newline=''),lineterminator='\n'); w.writerow(hdr); w.writerows(rows)
