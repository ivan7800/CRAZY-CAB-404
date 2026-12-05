from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
code='\n'.join((root/'src'/f).read_text() for f in ['performance.js','legends.js','music.js','audio.js','stunts.js','customers.js','traffic.js','model.js','gl.js','world.js','fallback.js','main.js'])
code=re.sub(r"import\s*\{[^}]+\}\s*from\s*'[^']+';",'',code)
code=re.sub(r'\bexport\s+(?=(?:const|function|class)\b)','',code)
html=(root/'index.html').read_text().replace('<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg" type="image/svg+xml">','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (root/'style.css').read_text()+'</style>').replace('<script type="module" src="src/main.js"></script>','<script>'+code+'</script>')
(root/'CRAZY-CAB-404.html').write_text(html,encoding='utf-8')
