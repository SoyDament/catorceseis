import os

for filepath in [r'C:\Users\Mariana\Desktop\somos-14-6\app\insumos\page.tsx', r'C:\Users\Mariana\Desktop\somos-14-6\app\ventas\page.tsx']:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # The string has a literal newline inside join(' ... ')
    # Let's replace the block containing the literal newline with join('\\n')
    import re
    content = re.sub(r"\.join\('\n'\);", r".join('\\n');", content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

