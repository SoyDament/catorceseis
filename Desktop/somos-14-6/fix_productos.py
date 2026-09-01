import os

filepath = r'C:\Users\Mariana\Desktop\somos-14-6\app\productos\page.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the form feed issue:
# In the original python script the classname was:
# <div className={`flex items-center gap-1.5 text-xs font-medium ${producto.stockActual > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
# But the backtick `f got converted to form feed \x0c
# We'll just replace the line with the correct code.
import re
content = re.sub(r'<div className=\{.lex items-center gap-1.5 text-xs font-medium \}>', r'<div className={`flex items-center gap-1.5 text-xs font-medium ${producto.stockActual > 0 ? \'text-amber-400\' : \'text-slate-500\'}`}>', content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

