#!/usr/bin/env python3
"""Gera os arquivos de amostra usados pela auditoria em navegador (imagens, PDF, texto, áudio e vídeo).

Uso: python3 test/navegador/amostras.py [pasta de saída]    (precisa de Pillow e ffmpeg)
"""
import pathlib, subprocess, sys
from PIL import Image, ImageDraw

out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parents[1] / 'out' / 'amostras')
out.mkdir(parents=True, exist_ok=True)
page = Image.new('RGB', (900, 620), (236, 226, 200)); draw = ImageDraw.Draw(page)
for i in range(12): draw.line((80, 120 + i * 36, 820 - (i % 3) * 90, 120 + i * 36), fill=(70, 55, 40), width=4)
draw.text((80, 60), 'Oficio n. 12 - arquivo de teste', fill=(40, 30, 20))
page.save(out / 'foto #1.jpg'); page.save(out / 'verso 100%.png')
page.save(out / 'oficio.pdf', save_all=True, append_images=[Image.new('RGB', (900, 620), (210, 220, 236)), page])
(out / 'antigo.txt').write_bytes('Transcrição do ofício: "Solicita verba".'.encode('cp1252'))
ff = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i']
subprocess.run([*ff, 'testsrc=d=1:s=320x240', '-f', 'lavfi', '-i', 'sine=d=1', '-c:v', 'libvpx', '-c:a', 'libvorbis', str(out / 'video.webm')], check=True)
subprocess.run([*ff, 'sine=d=1', str(out / 'audio.wav')], check=True)
print(out)
