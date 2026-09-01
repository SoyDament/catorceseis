import os

filepath_modal = r'C:\Users\Mariana\Desktop\somos-14-6\components\ProductoModal.tsx'
with open(filepath_modal, 'r', encoding='utf-8') as f:
    content_modal = f.read()

# We need to add stockActual to the Producto form in ProductoModal.tsx
# In defaultForm:
content_modal = content_modal.replace(
    "tiempoElaboracionMinutos: '',\n};",
    "tiempoElaboracionMinutos: '',\n  stockActual: '',\n};"
)
# In useEffect:
content_modal = content_modal.replace(
    "tiempoElaboracionMinutos: String(productoToEdit.tiempoElaboracionMinutos),",
    "tiempoElaboracionMinutos: String(productoToEdit.tiempoElaboracionMinutos),\n        stockActual: productoToEdit.stockActual !== undefined ? String(productoToEdit.stockActual) : '',"
)
# In handleSubmit:
content_modal = content_modal.replace(
    "tiempoElaboracionMinutos: parseFloat(form.tiempoElaboracionMinutos),\n        receta,",
    "tiempoElaboracionMinutos: parseFloat(form.tiempoElaboracionMinutos),\n        receta,\n        stockActual: form.stockActual ? parseFloat(form.stockActual) : 0,"
)
# In the UI (Nombre y Tiempo):
ui_addition = '''
            <div>
              <label className="text-slate-300 text-sm font-medium mb-1.5 block text-amber-200">Stock Actual (Armados)</label>
              <input
                type="number"
                placeholder="0"
                min="0"
                step="any"
                onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                value={form.stockActual}
                onChange={(e) => setForm({ ...form, stockActual: e.target.value })}
                className="w-full bg-slate-800 border border-amber-700/50 rounded-xl px-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all"
              />
            </div>
          </div>
'''
content_modal = content_modal.replace("</div>\n\n          {/* Sección Receta */}", ui_addition + "\n          {/* Sección Receta */}")
# Note: we need to change <div className="grid grid-cols-2 gap-4"> to grid-cols-1 md:grid-cols-3
content_modal = content_modal.replace('<div className="grid grid-cols-2 gap-4">', '<div className="grid grid-cols-1 md:grid-cols-3 gap-4">')

with open(filepath_modal, 'w', encoding='utf-8') as f:
    f.write(content_modal)

