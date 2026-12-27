"""Checks that Keel installs and opens without internet, in a hidden, empty Chrome (Windows). Takes about 20 seconds.

    python dev/offline_test.py
"""
import subprocess,time,json,socket,os,base64,urllib.request,struct,functools,threading,http.server,tempfile,shutil,re
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SP=tempfile.mkdtemp(prefix='keeltest'); PORT=8767; DBG=9377
VER=re.search(r"VERSION = '([^']+)'",open(ROOT+'/sw.js',encoding='utf-8').read()).group(1)
shutil.copytree(ROOT,SP+'/pub/keel',ignore=shutil.ignore_patterns('.git','test.html','dev'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(H,directory=SP+'/pub')); threading.Thread(target=srv.serve_forever,daemon=True).start()
ch=subprocess.Popen(['C:/Program Files/Google/Chrome/Application/chrome.exe','--headless=new','--disable-gpu','--no-first-run',f'--user-data-dir={SP}/chromeprofile2',f'--remote-debugging-port={DBG}','--window-size=412,870','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(40):
        try: tabs=json.load(urllib.request.urlopen(f'http://127.0.0.1:{DBG}/json',timeout=2)); break
        except Exception: time.sleep(.25)
    path=[t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'].split(str(DBG),1)[1]
    s=socket.create_connection(('127.0.0.1',DBG)); s.settimeout(20)
    s.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{DBG}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
    f=s.makefile('rb')
    while f.readline().strip(): pass
    n=0
    def recv():
        d=b''
        while True:
            a,b=f.read(2); l=b&127
            if l==126: l=struct.unpack('>H',f.read(2))[0]
            elif l==127: l=struct.unpack('>Q',f.read(8))[0]
            d+=f.read(l)
            if a&128: return json.loads(d) if a&15 in (0,1) else {}
    def cmd(m,**p):
        global n; n+=1; d=json.dumps({'id':n,'method':m,'params':p}).encode(); k=os.urandom(4)
        h=bytes([129])+(bytes([128|len(d)]) if len(d)<126 else bytes([254])+struct.pack('>H',len(d)))
        s.sendall(h+k+bytes(c^k[i%4] for i,c in enumerate(d)))
        while True:
            r=recv()
            if r.get('id')==n: return r.get('result',r)
    def js(e): r=cmd('Runtime.evaluate',expression=e,awaitPromise=True,returnByValue=True); return r.get('result',{}).get('value',r)
    url=f'http://127.0.0.1:{PORT}/keel/'
    cmd('Page.enable'); cmd('Emulation.setDeviceMetricsOverride',width=412,height=870,deviceScaleFactor=1,mobile=True)
    cmd('Page.navigate',url=url); time.sleep(3)
    print(js("Promise.race([navigator.serviceWorker.ready.then(async r=>'offline copy ready, files '+(await (await caches.open('"+VER+"')).keys()).length+', scope '+r.scope),new Promise(r=>setTimeout(()=>r('NOT READY'),8000))])"))
    print('install problems:',cmd('Page.getInstallabilityErrors').get('installabilityErrors'),'manifest errors:',cmd('Page.getAppManifest').get('errors'))
    js("MORE.notes['2026-12-27']='kept';saveMore();1")
    srv.shutdown(); srv.server_close(); time.sleep(.5)
    try: urllib.request.urlopen(url,timeout=2); print('server still on!')
    except Exception: print('server is off')
    cmd('Page.navigate',url=url); time.sleep(3)
    print(js("document.title+' | '+[...document.querySelectorAll('.dock button')].map(b=>b.innerText).join()+' | font '+document.fonts.check('16px Outfit')+' | note '+MORE.notes['2026-12-27']"))
    print(js("['Workout','Food','Shop','Progress','Today'].map(n=>{ACT.tab({n});return n+' '+$app.innerText.length}).join(', ')"))
    print('old app wipes the copy, then online again:',js("caches.delete('"+VER+"').then(()=>'deleted')"))
    srv2=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(H,directory=SP+'/pub')); threading.Thread(target=srv2.serve_forever,daemon=True).start()
    cmd('Page.navigate',url=url); time.sleep(3); print('repaired files:',js("caches.open('"+VER+"').then(c=>c.keys()).then(k=>k.length)"))
    srv2.shutdown(); srv2.server_close()
    cmd('Page.navigate',url=url); time.sleep(3); print('opens offline after repair:',js("document.title+' '+$app.innerText.length"))
finally:
    subprocess.run(['taskkill','/PID',str(ch.pid),'/T','/F'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(1); shutil.rmtree(SP,ignore_errors=True)
