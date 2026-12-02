import re,sys,os
A=sys.argv[1]
def paths(f):
    s=open(os.path.join(A,f)).read()
    vb=re.search(r'viewBox="([^"]+)"',s).group(1)
    ds=re.findall(r'<path[^>]* d="([^"]+)"',s)
    return vb,ds
RING=paths('ring.svg')[1]
ring_set=set(RING)
out=[]
def sym(name,vb,ds,extra=''):
    p=''.join(f'<path d="{d}"/>' for d in ds)
    out.append(f'<symbol id="ex-{name}" viewBox="{vb}">{p}{extra}</symbol>')
# full faces: drop ring paths, keep faces, add ring via use
for n in ['peaceful','joyful','happy','excited','guilty','curious']:
    vb,ds=paths(n+'.svg'); face=[d for d in ds if d not in ring_set]
    # also drop near-identical ring variants (long paths starting with ring prefixes)
    face=[d for d in face if not (d.startswith('M106.829 23.73') or d.startswith('M27.6991 104.3'))]
    sym(n,vb,RING+face)
vb,ds=paths('blink_b.svg'); sym('blink',vb,RING+[d for d in ds if not (d.startswith('M106.829') or d.startswith('M27.6991'))])
def comp(name,f,dy):
    vb,ds=paths(f)
    g=''.join(f'<path d="{d}"/>' for d in ds)
    out.append(f'<symbol id="ex-{name}" viewBox="0 0 121.159 120.53">'+''.join(f'<path d="{d}"/>' for d in RING)+f'<g transform="translate(38.68 {dy})">{g}</g></symbol>')
comp('normal','normal_a.svg',51)
comp('tired','tired_eyes.svg',52.7)
comp('sad','sad_eyes.svg',52.7)
# 两款完整表情保留 Figma 导出的原始取景框和路径。
for n in ('surprised', 'sleepy'):
    vb, ds = paths(n + '.svg')
    sym(n, vb, ds)
# ring + eyes separated for animation
out.append('<symbol id="ring" viewBox="0 0 121.159 120.53">'+''.join(f'<path d="{d}"/>' for d in RING)+'</symbol>')
vb,ds=paths('normal_a.svg')
out.append(f'<symbol id="eyes" viewBox="{vb}">'+''.join(f'<path d="{d}"/>' for d in ds)+'</symbol>')
vb,ds=paths('33963.svg')
out.append(f'<symbol id="wordmark" viewBox="{vb}">'+''.join(f'<path d="{d}"/>' for d in ds)+'</symbol>')
print('\n'.join(out))
