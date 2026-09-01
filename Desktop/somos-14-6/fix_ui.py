import os
import re

files_to_modify = [
    r'C:\Users\Mariana\Desktop\somos-14-6\app\productos\page.tsx',
    r'C:\Users\Mariana\Desktop\somos-14-6\components\ProductoModal.tsx',
    r'C:\Users\Mariana\Desktop\somos-14-6\components\InsumoModal.tsx'
]

for filepath in files_to_modify:
    if not os.path.exists(filepath):
        continue
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 1. Replace "receta" with "crafteo" in UI (case insensitive)
    # Be careful not to replace the variable name producto.receta! 
    # Only replace 'receta' when it is capitalized or in a sentence.
    content = content.replace('receta /', 'crafteo /')
    content = content.replace('Receta /', 'Crafteo /')
    content = content.replace('su receta', 'su crafteo')
    content = content.replace('la receta', 'el crafteo')
    content = content.replace('Ver receta', 'Ver crafteo')
    content = content.replace('Detalle de receta', 'Detalle de crafteo')
    
    # 2. Prevent negative inputs for numbers
    # Ensure min="0" is in input type="number"
    # Actually, they already have min="0" or min="1". I will add onKeyDown to prevent typing '-'
    content = content.replace('<input\n                  type="number"', '<input\n                  type="number"\n                  onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}')
    content = content.replace('<input\n            type="number"', '<input\n            type="number"\n            onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}')
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
