import wave, math, cmath, json
from pathlib import Path
root=Path(r'C:\Users\marcc\Downloads\Leolani Ukulele\Leolani Ukulele\Samples')
def fft(a):
 n=len(a); j=0
 for i in range(1,n):
  bit=n>>1
  while j&bit: j^=bit; bit>>=1
  j^=bit
  if i<j:a[i],a[j]=a[j],a[i]
 size=2
 while size<=n:
  w=cmath.exp(-2j*math.pi/size)
  for start in range(0,n,size):
   z=1
   for k in range(size//2):
    u=a[start+k];v=a[start+k+size//2]*z;a[start+k]=u+v;a[start+k+size//2]=u-v;z*=w
  size*=2
 return a
results=[]
for name in ['C6','E6','G6','A7','C7','G7']:
 w=wave.open(str(root/f'ukulele {name} RR1.wav')); rate=w.getframerate(); channels=w.getnchannels(); width=w.getsampwidth();raw=w.readframes(w.getnframes())
 data=[sum(int.from_bytes(raw[i+c*width:i+(c+1)*width],'little',signed=True)/2**(8*width-1) for c in range(channels))/channels for i in range(0,len(raw),width*channels)]
 peak=max(abs(v) for v in data); onset=next(i for i,v in enumerate(data) if abs(v)>peak*.04)
 # Downsample to 12kHz for spectral measurement.
 x=data[onset::4];sr=rate/4;n=8192
 spec=fft([complex((x[i] if i<len(x) else 0)*(.5-.5*math.cos(2*math.pi*i/(n-1)))) for i in range(n)])
 peaks=sorted(range(int(180*n/sr),int(1200*n/sr)),key=lambda k:abs(spec[k]),reverse=True)
 expected={'C6':261.6256,'E6':329.6276,'G6':391.9954,'A7':440,'C7':523.2511,'G7':783.9909}[name]
 k=max(range(round(expected*.98*n/sr),round(expected*1.02*n/sr)+1),key=lambda j:abs(spec[j]))
 logs=[math.log(max(abs(spec[j]),1e-12)) for j in [k-1,k,k+1]]
 shift=.5*(logs[0]-logs[2])/(logs[0]-2*logs[1]+logs[2])
 f=(k+shift)*sr/n
 windows=[]
 for t in [.015,.08,.25,.6,1.2,2.0]:
  a=x[int(t*sr):int((t+.06)*sr)];r=math.sqrt(sum(v*v for v in a)/len(a)) if a else 0
  harmonics=[]
  for h in range(1,13):
   freq=f*h
   if freq>sr/2: harmonics.append(0);continue
   z=sum(v*cmath.exp(-2j*math.pi*freq*i/sr) for i,v in enumerate(a));harmonics.append(round(abs(z)/max(1,len(a)),6))
  windows.append({'time':t,'rms':round(r,6),'harmonics':harmonics})
 results.append({'name':name,'frequency':round(f,2),'onset_ms':round(onset/rate*1000,1),'peak':round(peak,3),'windows':windows})
Path('work/sample-analysis.json').write_text(json.dumps(results,indent=2))
for r in results:
 print(r['name'],r['frequency'],'Hz onset',r['onset_ms'],'ms RMS',[(w['time'],w['rms']) for w in r['windows']]); h=r['windows'][1]['harmonics'];print('harmonic ratios',[round(v/max(h[0],.000001),2) for v in h[:10]])
