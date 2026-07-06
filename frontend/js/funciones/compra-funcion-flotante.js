const horarios = document.querySelectorAll(".asiento-hora");

const panel = document.querySelector(".contenedor-flotante");

const textoHora = document.getElementById("horaSeleccionada");

const botonComprar = document.querySelector(".boton-flotante");

let horarioSeleccionado = null;

const botonContinuar = document.querySelector(".btnContinuar");

horarios.forEach(horario => {

    horario.addEventListener("click", () => {

        // Si vuelve a presionar el mismo horario

        if(horarioSeleccionado === horario){

            horario.classList.remove("activo");

            horarioSeleccionado = null;

            panel.classList.remove("visible");

            return;

        }

        // Quitar selección anterior

        horarios.forEach(h =>{

            h.classList.remove("activo");

        });

        // Seleccionar el nuevo

        horario.classList.add("activo");

        horarioSeleccionado = horario;

        // Mostrar panel

        panel.classList.add("visible");

        // Actualizar texto

        textoHora.textContent = horario.dataset.hora + " hs";

    });

});



botonComprar.addEventListener("click",()=>{

    if(!horarioSeleccionado) return;

    const hora = horarioSeleccionado.dataset.hora;

    window.location.href = `asientos.html?hora=${hora}`;

});

