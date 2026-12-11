"""Serve the project with the same security headers as the deployment."""
import http.server,json,os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
HEADERS=json.loads((ROOT/'vercel.json').read_text())['headers'][0]['headers']
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        for h in HEADERS: self.send_header(h['key'],h['value'])
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
    def log_message(self,*args): pass
os.chdir(ROOT)
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8765),Handler).serve_forever()
