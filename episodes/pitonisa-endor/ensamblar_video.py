#!/usr/bin/env python3
"""Ensamblador FINAL de clips image-to-video para La Pitonisa de Endor.

IMPORTANTE: este script NO anima PNG con zoom. Requiere clips reales generados
desde cada imagen de referencia: clip_1.mp4 ... clip_7.mp4.
Genera clips con una herramienta image-to-video usando prompt_video de
prompts_imagenes.json. Luego coloca los clips, voz.mp3 y subtitulos.srt aquí.

Opcional: coloca sfx_1.mp3 ... sfx_7.mp3 para efectos por escena.
Requiere ffmpeg/ffprobe con soporte libass para subtítulos incrustados.
"""
from pathlib import Path
import argparse
import json
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
FPS = 30
WIDTH, HEIGHT = 1080, 1920
MANIFEST = ROOT / "prompts_imagenes.json"

def run(cmd):
    print("+", " ".join(str(x) for x in cmd), flush=True)
    subprocess.run(cmd, check=True)

def probe_duration(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True
    )
    return float(result.stdout.strip())

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-burn-subtitles", action="store_true",
                        help="Conserva el SRT externo sin incrustarlo.")
    parser.add_argument("--output", default="short_endor.mp4")
    parser.add_argument("--sfx-volume", type=float, default=0.55)
    args = parser.parse_args()

    if not MANIFEST.is_file():
        sys.exit("Falta prompts_imagenes.json")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    scenes = manifest["escenas"]
    if len(scenes) != 7 or sum(int(s["duracion"]) for s in scenes) != 85:
        sys.exit("El manifiesto debe contener 7 escenas que sumen exactamente 85 s.")

    voice = ROOT / "voz.mp3"
    srt = ROOT / "subtitulos.srt"
    if not voice.is_file():
        sys.exit("Falta voz.mp3")
    if not args.no_burn_subtitles and not srt.is_file():
        sys.exit("Falta subtitulos.srt; usa --no-burn-subtitles para omitirlo.")

    clips = []
    for scene in scenes:
        i = int(scene["id"])
        clip = ROOT / f"clip_{i}.mp4"
        if not clip.is_file():
            sys.exit(
                f"Falta {clip.name}. Primero genera un VIDEO real desde "
                f"escena_{i}.png usando prompt_video del manifiesto. "
                "No se permite reemplazarlo por una imagen estática."
            )
        expected = int(scene["duracion"])
        actual = probe_duration(clip)
        if actual < expected - 0.6:
            sys.exit(
                f"{clip.name} dura {actual:.2f}s y se necesitan {expected}s. "
                "Regenera el clip con la duración correcta; no se congelará "
                "una imagen para simular movimiento."
            )
        clips.append((scene, clip))

    with tempfile.TemporaryDirectory(prefix="endor_i2v_") as tmpdir:
        tmp = Path(tmpdir)
        normalized = []
        for scene, clip in clips:
            i = int(scene["id"])
            duration = int(scene["duracion"])
            out = tmp / f"normalized_{i:02d}.mp4"
            # Recorte/normalización técnica solamente: conserva el movimiento generado.
            vf = (
                f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
                f"crop={WIDTH}:{HEIGHT},fps={FPS},setsar=1,format=yuv420p"
            )
            run([
                "ffmpeg", "-y", "-i", str(clip), "-vf", vf, "-t", str(duration),
                "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                "-r", str(FPS), str(out)
            ])
            normalized.append(out)

        concat = tmp / "concat.txt"
        concat.write_text(
            "".join(f"file '{p.as_posix()}'\n" for p in normalized),
            encoding="utf-8"
        )
        silent = tmp / "video_sin_audio.mp4"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat),
             "-c", "copy", "-an", str(silent)])

        cmd = ["ffmpeg", "-y", "-i", str(silent), "-i", str(voice)]
        filters = ["[1:a]apad,atrim=0:85,volume=1.0[voice]"]
        mix_inputs = ["[voice]"]
        input_index = 2
        offset = 0
        for scene in scenes:
            i = int(scene["id"])
            duration = int(scene["duracion"])
            sfx = ROOT / f"sfx_{i}.mp3"
            if sfx.is_file():
                cmd += ["-i", str(sfx)]
                filters.append(
                    f"[{input_index}:a]atrim=0:{duration},"
                    f"volume={args.sfx_volume},adelay={offset*1000}|{offset*1000}[sfx{i}]"
                )
                mix_inputs.append(f"[sfx{i}]")
                input_index += 1
            offset += duration
        filters.append(
            "".join(mix_inputs) +
            f"amix=inputs={len(mix_inputs)}:duration=first:dropout_transition=0[aout]"
        )
        cmd += ["-filter_complex", ";".join(filters)]

        if not args.no_burn_subtitles:
            escaped = str(srt).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")
            style = (
                "FontName=Arial,FontSize=48,Bold=1,"
                "PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,"
                "BorderStyle=1,Outline=3,Shadow=1,Alignment=2,MarginV=170"
            )
            cmd += ["-vf", f"subtitles='{escaped}':force_style='{style}'"]

        output = ROOT / args.output
        cmd += [
            "-map", "0:v:0", "-map", "[aout]", "-t", "85",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", str(output)
        ]
        run(cmd)

    print(f"OK: {output} | 85 s | 1080x1920 | clips image-to-video reales | H.264/AAC")

if __name__ == "__main__":
    main()
