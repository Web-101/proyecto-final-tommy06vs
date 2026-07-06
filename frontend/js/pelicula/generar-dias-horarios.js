function generarFunciones(dias = 7) {
  const funciones = [];
  const hoy = new Date();
  for (let i = 0; i < dias; i++) {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + i);
    const diaStr = fecha.toISOString().split('T')[0]; // "2026-06-25"

    // Horarios fijos para cada día (puedes variarlos según el día)
    const horarios = [
      { hora: "14:30", formatos: [{ tipo: "2D", precio: 50, idioma: "Español" }, { tipo: "3D", precio: 70, idioma: "Español" }] },
      { hora: "17:00", formatos: [{ tipo: "2D", precio: 50, idioma: "Subtitulada" }] },
      { hora: "19:30", formatos: [{ tipo: "2D", precio: 55, idioma: "Español" }, { tipo: "3D", precio: 75, idioma: "Español" }] },
      { hora: "21:45", formatos: [{ tipo: "2D", precio: 55, idioma: "Subtitulada" }] }
    ];

    funciones.push({ dia: diaStr, horarios });
  }
  return funciones;
}

// Luego, al definir una película, usas:
const pelicula = {
  id: 1,
  titulo: "Toy Story 5",
  // ... otros datos
  funciones: generarFunciones(7) // 7 días de funciones
};