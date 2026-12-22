"""Gera agenda/<time>.ics a partir do dados.json. Rodar sempre que a escala mudar."""
import json,os
from datetime import datetime,timedelta
d=json.load(open('dados.json'));os.makedirs('agenda',exist_ok=True)
def h(s): a,_,b=s.partition('h');return timedelta(hours=int(a),minutes=int(b or 0))
z=lambda t:(t+timedelta(hours=3)).strftime('%Y%m%dT%H%M%SZ')  # Brasília = UTC-3
esc=lambda s:s.replace('\\','\\\\').replace(',','\\,').replace(';','\\;')
def dobra(l):
    b=l.encode();o=[]
    while len(b)>73:
        n=73
        while b[n]&0xC0==0x80:n-=1
        o.append(b[:n].decode());b=b[n:]
    return '\r\n '.join(o+[b.decode()])
for k,t in d['times'].items():
    L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Midia Atitude SG//PT-BR','METHOD:PUBLISH','X-WR-CALNAME:Mídia SG: '+t['nome'],'X-WR-TIMEZONE:America/Sao_Paulo','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H']
    for x in d['dias']:
        dia=datetime.fromisoformat(x['data'])
        for c in x['cultos']:
            if c['time']!=k: continue
            L+=['BEGIN:VEVENT',f"UID:{x['data']}-{k}@midia-atitudesg",'DTSTAMP:'+dia.strftime('%Y%m%dT000000Z'),'DTSTART:'+z(dia+h(c['chegada'])),'DTEND:'+z(dia+h(c['culto'])+timedelta(hours=2)),
              'SUMMARY:'+esc('Mídia: '+t['nome']),'DESCRIPTION:'+esc(f"Chegada {c['chegada']}, culto {c['culto']}. Brief e checklist no app: https://atitudesaogoncalo.github.io/midia/"),'LOCATION:'+esc('Igreja Batista Atitude São Gonçalo')]
            for g in('-P1D','-PT2H'): L+=['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc('Mídia: '+t['nome']),'TRIGGER:'+g,'END:VALARM']
            L+=['END:VEVENT']
    open(f'agenda/{k}.ics','w',newline='').write('\r\n'.join(map(dobra,L+['END:VCALENDAR','']))) 
