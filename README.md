# ULTRA GAUCHE

Landing page du single « Ultra Gauche » d’\Iris2000. Next.js, police Anton, radio en bas de page.

```bash
pnpm install
pnpm dev
```

L’audio (`public/ultra-gauche.m4a`, AAC 256 kb/s) est encodé depuis le master WAV, non versionné :

```bash
ffmpeg -i IRIS_ULTRA_GAUCHE_MIX02.wav -vn -ar 44100 -c:a aac_at -b:a 256k -movflags +faststart \
  -metadata title="ULTRA GAUCHE" -metadata artist="Iris2000" public/ultra-gauche.m4a
```
