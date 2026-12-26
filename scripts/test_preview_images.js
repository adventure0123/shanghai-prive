const assert=require('node:assert/strict');
const fs=require('node:fs');
const I=require('../assets/image-defaults.js');
assert.equal(I.section('service_health','').src,I.original(0).src);
assert.equal(I.section('service_travel','').src,I.original(2).src);
assert.equal(I.section('service_concierge','').src,I.original(3).src);
assert.equal(I.section('home_hero','').src,I.original(2).src);
for(let i=0;i<6;i++){const section='category_'+i;assert.equal(I.section(section,'').src,I.original(i).src);assert.equal(I.article('',I.originals[i][0],{}).src,I.original(i).src);assert.ok(fs.existsSync(I.original(i).fallback));}
const custom='images/uploads/custom.webp';
assert.equal(I.section('service_health',custom).src,custom);
assert.equal(I.article('','Healthcare',{category_0:{image:custom}}).src,custom);
assert.equal(I.article(custom,'Healthcare',{}).src,custom);
const preview=fs.readFileSync('admin/previews.js','utf8');
assert.ok(!preview.includes('未更换图片 · 官网保留参考图'));
assert.ok(preview.includes('SHANGHAI_PREVIEW')&&preview.includes('preview-site.html'));
for(const f of ['dist/index.html','dist/admin/cms.html'])assert.ok(fs.readFileSync(f,'utf8').includes('image-defaults.js'));
console.log('Shared default photos, custom overrides, article covers, local fallbacks and preview wiring passed');