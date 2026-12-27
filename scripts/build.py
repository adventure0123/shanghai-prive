# Standard library only. Generate the public article index from Decap JSON files.
import hashlib, json, re, shutil, sys
from pathlib import Path
from urllib.parse import quote, unquote
ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = {'Healthcare','Food & Dining','Attractions','Hotels & Stays','Travel Essentials','Local Experiences'}
def image_path(value, missing=''):
    if not value: return ''
    value = unquote(str(value))
    if value.startswith('/shanghai-prive/'): value = value[len('/shanghai-prive/'):]
    elif value.startswith('/'): value = value[1:]
    p = Path(value)
    if not value.startswith('images/uploads/') or '..' in p.parts or p.suffix.lower() not in {'.jpg','.jpeg','.png','.webp','.gif','.avif'}:
        raise ValueError('Invalid or missing local image: '+value)
    if not (ROOT/p).is_file():
        print('::warning::Missing media file: '+value+'; using fallback for this build',file=sys.stderr)
        return missing
    return quote(value,safe='/')
# Build editable page sections. Keep private editorial notes out of the public output.
section_data={}
for file in sorted((ROOT/'site-content').glob('*.json')):
    d=json.loads(file.read_text(encoding='utf-8'))
    if not isinstance(d,dict): raise ValueError('Invalid section: '+file.name)
    if 'image' in d: d['image']=image_path(d['image'])
    if file.stem=='about' and 'vision_image' in d: d['vision_image']=image_path(d['vision_image'])
    if file.stem=='home_hero':
        slides=d.get('slides') or []
        if not isinstance(slides,list) or len(slides)>8 or any(not isinstance(x,dict) for x in slides): raise ValueError('Invalid hero carousel')
        d['slides']=[{'image':p} for x in slides if (p:=image_path(x.get('image')))]
    if file.stem=='service_health':
        d['concierge_image']=image_path(d.get('concierge_image'))
        for field in ('prices','hospitals','health_faq'):
            rows=d.get(field) or []
            if not isinstance(rows,list) or any(not isinstance(x,dict) for x in rows):
                raise ValueError('Invalid healthcare '+field)
            for item in rows:
                if field=='hospitals': item['image']=image_path(item.get('image'))
    if file.stem.startswith('service_'):
        for item in d.get('items', []):
            if not isinstance(item,dict): raise ValueError('Invalid service item: '+file.name)
            item['image']=image_path(item.get('image'))
            refs=item.get('related_articles') or []
            if not isinstance(refs,list) or any(not isinstance(x,str) for x in refs):
                raise ValueError('Invalid related article IDs: '+file.name)
            item['related_articles']=list(dict.fromkeys(refs))
    section_data[file.stem]=d
(ROOT/'assets/site-content.generated.js').write_text('window.SHANGHAI_CONTENT = '+json.dumps(section_data,ensure_ascii=True)+';\n',encoding='utf-8')
def article_blocks(d, filename):
    raw=d.get('content_blocks') or []
    if not isinstance(raw,list): raise ValueError('Invalid article blocks: '+filename)
    out=[]
    for item in raw:
        if not isinstance(item,dict): raise ValueError('Invalid article block: '+filename)
        block={}
        for k in ('heading','text','caption'):
            value=item.get(k) or ''
            if not isinstance(value,str): raise ValueError('Invalid '+k+' in '+filename)
            block[k]=value.strip()
        block['image']=image_path(item.get('image'),missing='images/media-unavailable.svg')
        if block['heading'] or block['text'] or block['image']:
            out.append(block)
    return out
entries=[]
for file in sorted((ROOT/'articles').glob('*.json')):
    d=json.loads(file.read_text(encoding='utf-8'))
    if d['category'] not in CATEGORIES: raise ValueError('Invalid category: '+file.name)
    for k in ('title','intro','date'):
        if not isinstance(d[k],str) or not d[k].strip(): raise ValueError(f'{file.name}: missing {k}')
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', d['date']): raise ValueError('Invalid date: '+file.name)
    body=d.get('body') or ''
    if not isinstance(body,str): raise ValueError('Invalid article body: '+file.name)
    blocks=article_blocks(d,file.name)
    if not body.strip() and not blocks: raise ValueError('Article needs body text or at least one content block: '+file.name)
    entries.append(dict(id=file.stem,title=d['title'],category=d['category'],intro=d['intro'],body=body,content_blocks=blocks,date=d['date'],featured=bool(d.get('featured')),sample=bool(d.get('sample')),image=image_path(d.get('image')),gallery=[dict(image=image_path(x['image'],missing='images/media-unavailable.svg'),caption=str(x.get('caption',''))) for x in (d.get('gallery') or [])]))
entries.sort(key=lambda e:(e['date'],e['id']), reverse=True)
(ROOT/'assets/articles.generated.js').write_text('window.SHANGHAI_ARTICLES = '+json.dumps(entries,ensure_ascii=True)+';\n',encoding='utf-8')
# Published snapshot contains the same public-only data as the generated JS files.
snapshot={'sections':section_data,'articles':entries}
(ROOT/'assets/published-content.json').write_text(json.dumps(snapshot,ensure_ascii=True,separators=(',',':')),encoding='utf-8')
if '--dist' in sys.argv:
    dist=ROOT/'dist'
    if dist.exists(): shutil.rmtree(dist)
    dist.mkdir()
    for f in ('index.html','robots.txt','content-studio.html'): shutil.copy2(ROOT/f,dist/f)
    for d in ('admin','assets','images'): shutil.copytree(ROOT/d,dist/d)
    # Bake the watermark into every uploaded raster image delivered by Pages.
    # The source Git tree stays unchanged for version recovery.
    from watermark_media import watermark_directory
    print('Watermarked uploaded photos:',watermark_directory(dist/'images/uploads'))
    # Preview page is derived from the exact deployed site HTML, never a second design.
    def version_content(html):
        for asset in ('site-content.generated.js','articles.generated.js'):
            content_version=hashlib.sha256((dist/'assets'/asset).read_bytes()).hexdigest()[:16]
            html=re.sub(re.escape(asset)+r'\?v=[^"]+',lambda m:f'{asset}?v={content_version}',html)
        return html
    public_html=version_content((dist/'index.html').read_text(encoding='utf-8'))
    (dist/'index.html').write_text(public_html,encoding='utf-8')
    if '</body>' not in public_html: raise ValueError('Missing public page body')
    (dist/'preview-site.html').write_text(public_html.replace('</body>','<script src="assets/preview-site.js?v=326"></script></body>'),encoding='utf-8')
    # Version the config and admin entry together so cached CMS assets cannot load an old schema.
    admin=dist/'admin'
    config=(admin/'config.yml').read_bytes()
    version=hashlib.sha256(config).hexdigest()[:16]
    config_name=f'config-{version}.yml'
    (admin/config_name).write_bytes(config)
    cms=(admin/'cms.html').read_text(encoding='utf-8')
    if 'href="config.yml"' not in cms: raise ValueError('Missing CMS config link')
    cms=cms.replace('href="config.yml"',f'href="{config_name}"')
    for asset in ('sections.js','previews.js'):
        cms=cms.replace(f'src="{asset}"',f'src="{asset}?v=354"')
    (admin/'cms.html').write_text(version_content(cms),encoding='utf-8')
    # All public admin URLs use one persistent workspace. The CMS is embedded separately.
    html=(admin/'index.html').read_text(encoding='utf-8')
    html=version_content(html)
    (admin/'index.html').write_text(html,encoding='utf-8')
    for alias in ('editor.html','map.html'):
        (admin/alias).write_text(html,encoding='utf-8')
    for name in ('homepage','services','categories','articles','pages','shared'):
        if not re.search(r'^  - name: '+name+r'\s*$', config.decode('utf-8'),re.M):
            raise ValueError('Missing CMS collection: '+name)
    print('CMS config version:',version,'(six collections verified)')
    (dist/'.nojekyll').touch()
print(f'Built {len(entries)} articles')
