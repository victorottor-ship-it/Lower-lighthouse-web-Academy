"""Embeds style.css (+ css/student.css or css/admin.css) into each page's <style id="inline-fallback"> so pages look right
even when opened without their CSS files. Run `python3 sync-styles.py` after editing any CSS file."""
import re,glob
base=open('style.css').read()
for f in glob.glob('*.html')+glob.glob('student/*.html')+glob.glob('admin/*.html'):
    extra=open('css/student.css').read() if f.startswith('student/') else open('css/admin.css').read() if f.startswith('admin/') else ''
    h=open(f).read()
    h=re.sub(r'<style id="inline-fallback">.*?</style>','',h,flags=re.S)
    h=h.replace('</head>','<style id="inline-fallback">'+base+extra+'</style></head>',1)
    open(f,'w').write(h)
    print('synced',f)
