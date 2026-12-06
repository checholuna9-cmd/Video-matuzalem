#!/usr/bin/env python3
"""Ensamblador vertical 9:16 para La Pitonisa de Endor.
Requiere ffmpeg instalado. Coloca escena_1.png ... escena_7.png y voz.mp3
junto a este script. Si existe subtitulos.srt, los quema en el MP4 por defecto.
"""
from pathlib import Path
import argparse
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
FPS = 30
WIDTH, HEIGHT = 1080, 1920
SCENES = [(1, 11), (2, 12), (3, 13), (4, 13), (5, 13), (6, 12), (7, 11)]
TOTAL = sum(duration for _, duration in SCENES)

def run(cmd):
    print("+", " ".join(str(x) for x in cmd), flush=True)
    subprocess.run(cmd, check=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-burn-subtitles", action="store_true",
                        help="Deja los subtítulos como SRT externo en lugar de incrustarlos.")
    parser.add_argument("--output", default="short_endor.mp4")
    args = parser.parse_args()

    for i, _ in SCENES:
        image = ROOT / f"escena_{i}.png"
        if not image.is_file():
            sys.exit(f"Falta la imagen requerida: {image.name}")
    voice = ROOT / "voz.mp3"
    if not voice.is_file():
        sys.exit("Falta voz.mp3")
    srt = ROOT / "subtitulos.srt"
    if not args.no_burn_subtitles and not srt.is_file():
        sys.exit("Falta subtitulos.srt. Usa --no-burn-subtitles para omitirlos.")

    with tempfile.TemporaryDirectory(prefix="endor_") as tmp:
        tmp = Path(tmp)
        segments = []
        for i, duration in SCENES:
            image = ROOT / f"escena_{i}.png"
            segment = tmp / f"segment_{i:02d}.mp4"
            frames = duration * FPS
            # Ken Burns sutil: zoom continuo 1.00 -> 1.08, centrado.
            vf = (f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                  f"crop={WIDTH}:{HEIGHT},"
                  f"zoompan=z='min(zoom+0.0005,1.08)':d={frames}:"
                  f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                  f"s={WIDTH}x{HEIGHT}:fps={FPS},setsar=1,format=yuv420p")
            run(["ffmpeg", "-y", "-loop", "1", "-i", str(image),
                 "-vf", vf, "-frames:v", str(frames), "-r", str(FPS),
                 "-an", "-c:v", "libx264", "-preset", "medium",
                 "-crf", "18", str(segment)])
            segments.append(segment)

        concat = tmp / "concat.txt"
        concat.write_text("".join(f"file '{p.as_posix()}'\n" for p in segments), encoding="utf-8")
        silent = tmp / "silent.mp4"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat),
             "-c", "copy", "-an", str(silent)])

        output = ROOT / args.output
        cmd = ["ffmpeg", "-y", "-i", str(silent), "-i", str(voice)]
        if not args.no_burn_subtitles:
            # Tipografía grande y legible en pantalla vertical; requiere libass en ffmpeg.
            escaped = str(srt).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")
            style = "FontName=Arial,FontSize=48,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=3,Shadow=1,Alignment=2,MarginV=170"
            cmd += ["-vf", f"subtitles='{escaped}':force_style='{style}'"]
        cmd += ["-map", "0:v:0", "-map", "1:a:0", "-af", "apad",
                "-t", str(TOTAL), "-c:v", "libx264", "-preset", "medium",
                "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac",
                "-b:a", "192k", "-movflags", "+faststart", str(output)]
        run(cmd)
    print(f"Listo: {output} ({TOTAL} segundos, {WIDTH}x{HEIGHT}, H.264/AAC)")

if __name__ == "__main__":
    main()
