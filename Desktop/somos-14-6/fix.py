import re
with open(r'C:\Users\Mariana\Desktop\Fiverr\somos-14-6\prepare-deploy.ps1', 'r', encoding='utf-8') as f:
    content = f.read()

new_html = '''<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Somos 14|6 - Gestión de Costos</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(function(registrations) {
        for(let registration of registrations) {
          registration.unregister();
        }
      });
    }
  </script>
</head>
<body class="bg-slate-950 min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-slate-900 border border-slate-700/50 rounded-2xl p-8 shadow-2xl shadow-black/50 text-center">
    <div class="w-16 h-16 mx-auto rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30 mb-6">
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4M6 5l14 14M12 5v4M12 5 8 9"/></svg>
    </div>
    <h1 class="text-2xl font-bold text-white mb-2">14|6 Panel Interno</h1>
    <p class="text-slate-400 text-sm mb-8">Gestión de Costos e Inventario</p>
    <a href="/admin" class="inline-flex w-full items-center justify-center px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all shadow-lg shadow-violet-500/20">
      Acceder al Sistema
    </a>
  </div>
</body>
</html>'''

content = re.sub(r'(?s)\ = @"\n<!DOCTYPE html>.*?"@', f'\ = @"\n{new_html}\n"@', content)

with open(r'C:\Users\Mariana\Desktop\Fiverr\somos-14-6\prepare-deploy.ps1', 'w', encoding='utf-8') as f:
    f.write(content)
