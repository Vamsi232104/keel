"""Makes test.html: the same app with a pretend date. test.html is never published (.gitignore).

    python dev/test_page.py
    python -m http.server 8765 --bind 127.0.0.1
    open http://127.0.0.1:8765/test.html?today=2027-02-10

In the browser console: setDay('2027-02-11') changes the day, ACT.sample() fills 10 weeks.
Open only test.html on this port: index.html installs the offline copy, which then answers for test.html too.
"""
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
page = open('index.html', encoding='utf-8').read()
shim = """<script>navigator.serviceWorker.register = async () => {};
(() => { const Real = Date; let off = 0;
  window.setDay = d => { sessionStorage.d = d; off = new Real(d + 'T18:30:00') - Real.now(); };
  setDay(new URLSearchParams(location.search).get('today') || sessionStorage.d || '2027-01-04');
  window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + off); } static now() { return Real.now() + off; } };
})();</script>
"""
first, last = '<script src="data.js"></script>', '<script>boot();</script>'
assert page.count(first) == 1 and page.count(last) == 1
page = page.replace(first, shim + first).replace(last, '<script src="dev/sample.js"></script>\n' + last)
open('test.html', 'w', encoding='utf-8', newline='\n').write(page)
print('test.html is ready')
