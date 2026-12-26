"""Exercise the production build in an isolated fixture, without modifying published articles."""
import base64, json, shutil, subprocess, sys, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as td:
    root=Path(td)
    for d in ('scripts','articles','assets','images/uploads','site-content'):
        (root/d).mkdir(parents=True,exist_ok=True)
    shutil.copy2(ROOT/'scripts/build.py',root/'scripts/build.py')
    png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jT1sAAAAASUVORK5CYII=')
    (root/'images/uploads/test.png').write_bytes(png)
    common={'title':'Fixture','intro':'Preview only','category':'Attractions','date':'2026-12-25'}
    article={**common,'content_blocks':[{'text':'Paragraph one'}, {'image':'/shanghai-prive/images/uploads/test.png','caption':'Image caption'}, {'heading':'Next section','text':'Paragraph two'}]}
    (root/'articles/inline.json').write_text(json.dumps(article),encoding='utf-8')
    (root/'articles/legacy.json').write_text(json.dumps({**common,'body':'Existing text'}),encoding='utf-8')
    subprocess.run([sys.executable,str(root/'scripts/build.py')],check=True)
    result=(root/'assets/articles.generated.js').read_text(encoding='utf-8')
    entries={a['id']:a for a in json.loads(result.split('=',1)[1].strip().removesuffix(';'))}
    blocks=entries['inline']['content_blocks']
    assert [b['text'] for b in blocks]==['Paragraph one','','Paragraph two']
    assert blocks[1]['image']=='images/uploads/test.png' and blocks[1]['caption']=='Image caption'
    assert entries['legacy']['body']=='Existing text' and entries['legacy']['content_blocks']==[]
    (root/'articles/2026-12-25-测试.json').write_text(json.dumps({**common,'category':'Food & Dining','title':'测试','body':'Example'}),encoding='utf-8')
    subprocess.run([sys.executable,str(root/'scripts/build.py')],check=True)
    snapshot=json.loads((root/'assets/published-content.json').read_text(encoding='utf-8'))
    assert any(a['id']=='2026-12-25-测试' and a['category']=='Food & Dining' for a in snapshot['articles'])
    # Deleting a referenced image must not stop the entire deployment.
    (root/'images/uploads/test.png').unlink()
    (root/'articles/photo-only.json').write_text(json.dumps({**common,'image':'images/uploads/test.png','content_blocks':[{'image':'images/uploads/test.png'}],'gallery':[{'image':'images/uploads/test.png'}]}),encoding='utf-8')
    (root/'site-content/service_travel.json').write_text(json.dumps({'image':'images/uploads/test.png','items':[{'title':'Hotel','image':'images/uploads/test.png'}]}),encoding='utf-8')
    missing=subprocess.run([sys.executable,str(root/'scripts/build.py')],capture_output=True,text=True)
    assert missing.returncode==0 and 'Missing media file' in missing.stderr
    snapshot=json.loads((root/'assets/published-content.json').read_text(encoding='utf-8'))
    photo=next(a for a in snapshot['articles'] if a['id']=='photo-only')
    assert photo['image']=='' and photo['content_blocks'][0]['image']=='images/media-unavailable.svg'
    assert photo['gallery'][0]['image']=='images/media-unavailable.svg'
    assert snapshot['sections']['service_travel']['image']=='' and snapshot['sections']['service_travel']['items'][0]['image']==''
    article['content_blocks'][1]['image']='https://example.com/untrusted.png'
    (root/'articles/inline.json').write_text(json.dumps(article),encoding='utf-8')
    bad=subprocess.run([sys.executable,str(root/'scripts/build.py')],capture_output=True,text=True)
    assert bad.returncode!=0 and 'Invalid or missing local image' in bad.stderr
print('Article inline image ordering, legacy compatibility and local image validation passed')
