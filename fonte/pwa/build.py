#!/usr/bin/env python3
"""Gera o app baixável (pasta dist/) a partir do mesmo frota.html do Claude.
Assim, toda mudança feita no app do Claude passa para o app baixável com um novo build."""
import json, os, re, shutil, hashlib, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(ROOT), 'frota.html')
DIST = os.path.join(ROOT, 'dist')
SB_JS = 'lib/supabase-2.45.4.min.js'  # item 87: guardada no proprio app (antes: CDN jsdelivr)

# item 87: abertura silenciosa. Se a biblioteca do banco, config.js ou shim.js nao carregar, o app tenta de novo sozinho
# (ate 2 recargas, intervalo curto), so com a logo; depois, um unico botao "Tentar de novo". Diagnostico guardado no aparelho
# (frota.diag) e enviado pelo shim.js a tabela diag quando a conexao voltar; nada aparece em tela.
BOOT_JS = r"""(function(){var K='frota.boot',D='frota.diag',F=[],R=null;
function rd(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
window.__bootErr=function(a){F.push(a)};
addEventListener('error',function(e){if(!window.claude&&e&&e.message&&F.length<6)F.push('erro: '+String(e.message).slice(0,140))});
window.__bootOk=function(){try{localStorage.removeItem(K)}catch(e){}};addEventListener('DOMContentLoaded',function(){if(window.claude)window.__bootOk()});
window.__bootFalha=function(){if(R)return R;var b=rd(K)||{n:0,t:0};if(Date.now()-(b.t||0)>180000)b={n:0,t:0};
var cn=navigator.connection||{},q=F.slice();if(!q.length)q.push(!window.supabase?'supabase':!window.FROTA_CFG?'config':'shim');
var d=rd(D)||[];d.push({arq:q.join(' | '),v:window.__APPV||'',rede:cn.type||'',ef:cn.effectiveType||'',rtt:cn.rtt==null?null:cn.rtt,online:navigator.onLine,tent:b.n+1,em:new Date().toISOString()});wr(D,d.slice(-30));
if(b.n<2){wr(K,{n:b.n+1,t:Date.now()});try{navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(function(r){r&&r.update()}).catch(function(){})}catch(e){}
setTimeout(function(){location.reload()},b.n?2500:1200);return R='tenta'}return R='botao'};})();"""

def versao_app():
    """Numero da versao mostrado no rodape do menu (item 30): o mesmo vNNN do ramo versao-vNNN.
    Vem de FROTA_V (ex.: v424) ou, sem ele, do repositorio: maior ramo versao-vNNN + 1."""
    v = os.environ.get('FROTA_V', '').strip()
    if v:
        assert re.fullmatch(r'v\d+', v), 'FROTA_V deve ser como v424'
        return v
    import subprocess
    for d in (os.environ.get('FROTA_REPO', ''), ROOT, os.getcwd()):
        if not d:
            continue
        try:
            out = subprocess.run(['git', '-C', d, 'branch', '-r', '--list', 'origin/versao-v*'], capture_output=True, text=True, timeout=20).stdout
        except Exception:
            continue
        ns = [int(m) for m in re.findall(r'origin/versao-v(\d+)\b', out)]
        if ns:
            return 'v%d' % (max(ns) + 1)
    sys.exit('Sem numero de versao: rode com FROTA_V=vNNN ou FROTA_REPO=<pasta do repositorio>')

TESTE_FIM_HTML = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><title>Frota TESTE descontinuado</title>
<style>body{margin:0;font:16px/1.45 system-ui,sans-serif;background:#f4f6fb;color:#0f1b33;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center}a{display:inline-block;margin-top:16px;background:#0033a0;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:14px}</style></head>
<body><div><h2>App de teste descontinuado</h2><p>Use o app oficial.</p><a href="../">Abrir o app oficial</a></div>
<script>if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>{if(r.scope.endsWith('/teste/'))r.unregister()}));if(window.caches)caches.keys().then(ks=>ks.forEach(k=>{if(k.startsWith('frota-teste-'))caches.delete(k)}));</script></body></html>
"""
TESTE_FIM_SW = """// /teste descontinuado: limpa o cache do app de teste, se desliga e leva ao aviso
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('frota-teste-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(cs=>cs.forEach(c=>c.navigate(c.url))))});
"""

def main():
    app = open(SRC, encoding='utf-8').read()
    cut = app.index('</style>') + len('</style>')
    head, body = app[:cut], app[cut:]
    head = head.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
    n = body.count("const blobUrl=id=>'/_blob/'+id;")
    assert n == 1, 'blobUrl não encontrado'
    body = body.replace("const blobUrl=id=>'/_blob/'+id;", "const blobUrl=id=>window.__blobUrl(id);")
    h = hashlib.sha1((app + open(os.path.join(ROOT, 'src', 'shim.js'), encoding='utf-8').read()).encode())
    for f in ('sw.js', 'leitor.html', 'manifest.webmanifest'):
        fp = os.path.join(ROOT, 'src', f)
        if os.path.exists(fp):
            h.update(open(fp, 'rb').read())
    for f in sorted(os.listdir(os.path.join(ROOT, 'src', 'icons'))):
        h.update(open(os.path.join(ROOT, 'src', 'icons', f), 'rb').read())
    appv = versao_app()
    h.update(appv.encode())  # versao nova = service worker novo (item 30)
    ver = h.hexdigest()[:10]
    page = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="color-scheme" content="only light">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Frota">
<style>:root{{color-scheme:only light}}body{{margin:0}}[hidden]{{display:none!important}}img{{max-width:100%}}</style>
{head}
<script>window.__APPV='{appv}';{BOOT_JS}</script>
<script src="{SB_JS}" onerror="__bootErr('supabase')"></script>
<script src="config.js?v={ver}" onerror="__bootErr('config')"></script>
<script src="shim.js?v={ver}" onerror="__bootErr('shim')"></script>
</head>
<body>{body}
</body>
</html>
'''
    if os.path.isdir(DIST):
        for f in os.listdir(DIST):
            p = os.path.join(DIST, f)
            if f in ('config.js', '.git', 'CNAME'):
                continue
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    os.makedirs(DIST, exist_ok=True)
    open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8').write(page)
    shutil.copy(os.path.join(ROOT, 'src', 'shim.js'), DIST)
    shutil.copytree(os.path.join(ROOT, 'src', 'icons'), os.path.join(DIST, 'icons'))
    if not os.path.exists(os.path.join(DIST, 'config.js')):
        shutil.copy(os.path.join(ROOT, 'src', 'config.js'), DIST)
    man = json.load(open(os.path.join(ROOT, 'src', 'manifest.webmanifest'), encoding='utf-8'))
    json.dump(man, open(os.path.join(DIST, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sw = open(os.path.join(ROOT, 'src', 'sw.js'), encoding='utf-8').read().replace('__VER__', ver).replace('__PFX__', '')
    open(os.path.join(DIST, 'sw.js'), 'w', encoding='utf-8').write(sw)
    open(os.path.join(DIST, '.nojekyll'), 'w').close()
    if os.path.exists(os.path.join(ROOT, 'src', 'leitor.html')):
        shutil.copy(os.path.join(ROOT, 'src', 'leitor.html'), DIST)
    if os.path.isdir(os.path.join(ROOT, 'src', 'lib')):
        shutil.copytree(os.path.join(ROOT, 'src', 'lib'), os.path.join(DIST, 'lib'))
    # /teste descontinuado em 03/12/2026 (v450): so fica um aviso que limpa o app de teste do aparelho e leva ao oficial.
    # Copia do teste: ramo teste-arquivado. Dados teste/ continuam no Supabase.
    T = os.path.join(DIST, 'teste'); os.makedirs(T, exist_ok=True)
    open(os.path.join(T, 'index.html'), 'w', encoding='utf-8').write(TESTE_FIM_HTML)
    open(os.path.join(T, 'sw.js'), 'w', encoding='utf-8').write(TESTE_FIM_SW)
    print('ok', ver, len(page))

if __name__ == '__main__':
    main()
