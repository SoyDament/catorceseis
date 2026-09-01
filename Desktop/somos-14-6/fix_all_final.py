import os
import re

# 1. Fix app/insumos/page.tsx
filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\insumos\page.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix \f (form feed) in className={`flex...`}
content = re.sub(r'className=\{\x0clex', r'className={`flex', content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

# 2. Fix app/ventas/page.tsx
filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\ventas\page.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix \t (tab) in className={`text-xs...`}
content = re.sub(r'className=\{\ttext-xs', r'className={`text-xs', content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

# 3. Fix app/productos/page.tsx
filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\productos\page.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the incorrect string escaping
content = re.sub(r"className=\{\`flex items-center gap-1.5 text-xs font-medium \$\{producto.stockActual > 0 \? \\'text-amber-400\\' : \\'text-slate-500\\'\}\`\}",
                 r"className={`flex items-center gap-1.5 text-xs font-medium ${producto.stockActual > 0 ? 'text-amber-400' : 'text-slate-500'}`}", content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

