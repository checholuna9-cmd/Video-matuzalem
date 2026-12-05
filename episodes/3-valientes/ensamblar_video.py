#!/usr/bin/env python3
"""Fallback simple de ensamblaje. La producción principal usa Remotion (21 planos animados).
Requiere ffmpeg, escena_01.png ... escena_21.png y voz.mp3.
"""
from pathlib import Path
import subprocess
BASE=Path(__file__).resolve().parent
OUT=BASE/'short_3_valientes.mp4'
DURATIONS=[10/3]*3+[12/3]*3+[14/3]*3+[13/3]*3+[12/3]*3+[11/3]*3+[13/3]*3
def run(args):
    subprocess.run([str(x) for x in args],check=True)
def main():
    voice=BASE/'voz.mp3'
    if not voice.is_file():
        raise FileNotFoundError('Falta voz.mp3')
    for i in range(1,22):
        if not (BASE/f'escena_{i:02d}.png').is_file():
            raise FileNotFoundError(f'Falta escena_{i:02d}.png')
    # Alterna zoom-in y zoom-out; el corte se mantiene suave y cada plano es independiente.
    inputs=['ffmpeg','-y']
    for i in range(1,22):
        inputs += ['-loop','1','-framerate','30','-i',BASE/f'escena_{i:02d}.png']
    inputs += ['-i',voice]
    filters=[]
    labels=[]
    for i,dur in enumerate(DURATIONS):
        label=f'v{i}'
        zoom="min(1+0.0005*on,1.05)" if i%2==0 else "max(1.05-0.0005*on,1.0)"
        filters.append(f'[{i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={round(dur*30)}:s=1080x1920:fps=30,trim=duration={dur},setpts=PTS-STARTPTS,format=yuv420p[{label}]')
        labels.append(f'[{label}]')
    filters.append(''.join(labels)+'concat=n=21:v=1:a=0[v]')
    cmd=inputs+['-filter_complex',';'.join(filters),'-map','[v]','-map','21:a:0','-t','85','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',OUT]
    run(cmd)
    print('Creado:',OUT)
if __name__=='__main__':
    main()
