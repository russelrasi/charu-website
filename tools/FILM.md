# Remaking the hero film

Each wide scene is three portraits side by side (each scaled to 720x1080), panned slowly across a 1920x1080 frame; scenes cross-fade over 1.2 s. The phone film is single portraits with a slow zoom at 720x1080.

```bash
# one wide scene, 5 s, panning right (use 240-240*t/5 to pan left)
ffmpeg -loop 1 -t 5 -i a.jpg -loop 1 -t 5 -i b.jpg -loop 1 -t 5 -i c.jpg -filter_complex \
"[0:v]scale=720:1080:force_original_aspect_ratio=increase,crop=720:1080[a];[1:v]scale=720:1080:force_original_aspect_ratio=increase,crop=720:1080[b];[2:v]scale=720:1080:force_original_aspect_ratio=increase,crop=720:1080[c];[a][b][c]hstack=3,crop=1920:1080:x='240*t/5':y=0,fps=30,format=yuv420p" -t 5 s1.mp4

# join three scenes with cross-fades, then compress for the web
ffmpeg -i s1.mp4 -i s2.mp4 -i s3.mp4 -filter_complex "[0][1]xfade=transition=fade:duration=1.2:offset=3.8[x];[x][2]xfade=transition=fade:duration=1.2:offset=7.6,format=yuv420p" -an -c:v libx264 -crf 27 film.mp4
ffmpeg -i film.mp4 -vf scale=1600:900 -c:v libx264 -crf 30 -preset slow -an -movflags +faststart media/hero-1600.mp4
```
