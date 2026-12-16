"""Convert the 48 kHz stereo output of DecodeTrack into a PCM game loop."""
import numpy as np
import wave
from pathlib import Path
x = np.fromfile('Saved/night.pcm',dtype='<i2').reshape(-1,2).mean(axis=1)/32768
# Low-pass before downsampling. Preserve the original fade at both ends.
t = np.arange(-70,71)
kernel = np.sinc(t*0.4125)*np.kaiser(len(t),8)
y = np.convolve(x,kernel/kernel.sum(),'same')
y = np.interp(np.arange(0,len(y),48000/22050),np.arange(len(y)),y)
y[:512] *= np.linspace(0,1,512)
y[-512:] *= np.linspace(1,0,512)
with wave.open('Content/Raw/nightshift.wav','wb') as out:
    out.setparams((1,2,22050,0,'NONE','NONE'))
    out.writeframes((np.clip(y,-1,.99996)*32768).round().astype('<i2').tobytes())
for name,gain in [('nightshift',.038),('wind',.22),('gps',1),('music',.25),('cat',1)]:
    a=np.fromfile('Content/Raw/'+name+'.wav',dtype='<i2',offset=44)*gain/32768
    print(name, round(len(a)/22050,2), 's', 'RMS, peak dBFS', 20*np.log10([np.sqrt(np.mean(a*a)),abs(a).max()]))
