import subprocess,sys
from fontTools import subset
F='/tmp/vt/fonts/'
KA='U+0020-007E,U+00A0,U+00AB,U+00BB,U+00B7,U+2013,U+2014,U+2018-201E,U+2026,U+10A0-10FF'; LA='U+0020-007E,U+00A0-00FF,U+0152,U+0153,U+2013,U+2014,U+2018-201E,U+2026,U+2020,U+2192'
for src,dst,u in (('BPG_Algeti_GPL_GNU.ttf','algeti',KA),('BPG_Gorda_GNU-GPL.ttf','gorda',KA),('BPG_Serif_Modern_GPL_GNU.ttf','serifm',KA),('LibreCaslon.ttf','caslon',LA),('LibreCaslon-Italic.ttf','caslon-i',LA)):
    subset.main([F+src,f'--unicodes={u}','--flavor=woff2','--layout-features=*',f'--output-file=../site/fonts/{dst}.woff2'])
