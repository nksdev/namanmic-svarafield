from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+(root/m[1].split('?')[0]).read_text()+'\n</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(root/m[1].split('?')[0]).read_text().replace('</script','<\\/script')+'\n</script>',html)
html=re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]+>','',html)
Path(sys.argv[1] if len(sys.argv)>1 else root/'standalone.html').write_text(html)
