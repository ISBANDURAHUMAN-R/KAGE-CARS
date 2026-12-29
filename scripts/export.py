from pathlib import Path
import base64, re, zipfile, hashlib
work = Path(__file__).resolve().parent
dist = work / "coast-rush" / "dist"
out = work.parent / "outputs"
def embed(filename, mime):
    return "data:" + mime + ";base64," + base64.b64encode((dist/filename).read_bytes()).decode()
html = (dist/"index.html").read_text(encoding="utf-8")
css = (dist/"styles.css").read_text(encoding="utf-8")
css = re.sub(r"url\(([\w-]+\.woff2)\)",lambda m:"url("+embed(m[1],"font/woff2")+")",css)
html = html.replace('<link rel="preload" href="coast.png" as="image" fetchpriority="high">','')
html = html.replace('<link rel="stylesheet" href="styles.css">',"<style>"+css+"</style>")
html = re.sub(r'<script src="(\w+\.js)"></script>',lambda m:"<script>\n"+(dist/m[1]).read_text(encoding="utf-8")+"\n</script>",html)
html = re.sub(r'src="(\w+\.png)"',lambda m:'src="'+embed(m[1],"image/png")+'"',html)
license = (dist/"LICENSE").read_text(encoding="utf-8")
html = html.replace('</body>', '<!--\n'+license.replace('--','- -')+'\n-->\n</body>')
target=out/"KAGE CARS.html"
target.write_text(html, encoding="utf-8")
assert not re.findall(r'src="(?!data:)|url\((?!data:|#)|stylesheet|<script src=',html)
assert html.count('data:image/png;base64')==2 and html.count('data:font/woff2;base64')==4
assert html.count('</script>')==5
with zipfile.ZipFile(out/"KAGE CARS source.zip","w",compression=zipfile.ZIP_DEFLATED) as z:
    for f in dist.iterdir():
        if f.is_file(): z.write(f, f.name)
    z.write(work/"README.md","README.md")
with zipfile.ZipFile(out/"KAGE CARS source.zip") as z:
    assert not z.testzip()
    for f in dist.iterdir():
        if f.is_file(): assert z.read(f.name)==f.read_bytes()
print([(f.name,f.stat().st_size) for f in out.iterdir()])
