import { seleccionarAsiento } from "./seleccion-asientos.js";

const sala1 = [
    // A
    [null, null, "A3", "A4", "C", "R", null, "R", "C", "A10", "A11"],
    // B
    [null, null, "B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10", "B11"],
    // C
    [null, null, "X", "X", "C5", "C6", "C7", "C8", "X", "X", "C11"],
    // D
    [null, null, "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11"],
    // E
    [null, "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10", "E11"],
    // F
    ["F1", "F2", "F3", "F4", null, null, null, "X", "X", "F10", "F11"]
];

const sala2 = [
    // A
    [null, null, "A3", "A4", "C", "R", null, null, null, null, "R", "C", "A13", "A14", "A15", "A16", null],
    // B
    [null, null, "B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "B14", "B15", "B16", null],
    // C
    [null, null, "C3", "C4", "C5", "C6", "C7", "C8", "X", "X", "C11", "C12", "C13", "C14", "C15", "C16", null],
    // D
    [null, null, "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11", "D12", "D13", "D14", "D15", "D16", null],
    // E
    [null, null, "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10", "E11", "E12", "E13", "E14", "E15", "E16", null],
    // F
    [null, null, "F3", "F4", "F5", "F6", "F7", "X", "X", "F10", "F11", "F12", "F13", "F14", "F15", "F16", null],
    //G
    ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "X", "X", "G10", "G11", "G12", "G13", "G14", "G15", "G16", null],
    //H
    ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "X", "X", "H10", "H11", "H12", "H13", "H14", "H15", "H16", null],
    //I
    [null, "I2", "I3", "I4", "I5", "I6", null, null, null, null, null, null, null, "I14", "I15", "I16", "I17"],
];

const sala = [

    // A
    [
        null, null, null, null, null,
        "A6", "A7", "A8", "A9", "A10", "A11", "C", "R",
        null, null, null, "A17", "A18", "A19", "A20",
        null, null, null, "R", "C", "A26", "A27", "A28", 
        "A29", "A30", "A31", null
    ],

    // B
    [
        null, null, null, null, null,
        "B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "B14", "B15",
        "B16", "B17", "B18", "B19", "B20", "B21", "B22", "B23", "B24", 
        "B25", "B26", "B27", "B28", "B29", "B30", "B31", null
    ],

    // C
    [
        null, null, null, null, null,
        "C6", "C7", "C8", "C9", "C10", "C11", "C12", "C13", "C14", "C15",
        "C16", "C17", "C18", "C19", "C20", "C21", "C22", "C23", "C24", 
        "C25", "C26", "C27", "C28", "C29", "C30", "C31", null
    ],

    // D
    [
        null, null, null, null, null,
        "D6", "D7", "D8", "D9", "D10", "D11", "D12", "D13", "D14", "D15",
        "D16", "D17", "D18", "D19", "D20", "D21", "D22", "D23", "D24", 
        "D25", "D26", "D27", "D28", "D29", "D30", "D31", null
    ],

    // E
    [
        null, null, null, null, null,
        "E6", "E7", "E8", "E9", "E10", "E11", "E12", "E13", "E14", "E15",
        "E16", "E17", "E18", "E19", "E20", "E21", "E22", "E23", "E24", 
        "E25", "E26", "E27", "E28", "E29", "E30", "E31", null
    ],

    // F
    [
        null, null, null, null, null,
        "F6", "F7", "F8", "F9", "F10", "F11", "F12", "F13", "F14", "F15",
        "F16", "F17", "F18", "F19", "F20", "F21", "F22", "F23", "F24", 
        "F25", "F26", "F27", "F28", "F29", "F30", "F31", null
    ],

    // PASILLO
    [
        null, null, null, null, null, null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, null, null, null, null, null,
        null, null, null, null
    ],

    // G
    [
        null, null, null, null, null,
        "G6", "G7", "G8", "G9", "G10", "G11", "G12", "G13", "G14", "G15",
        "G16", "G17", "G18", "G19", "G20", "G21", "G22", "G23", "G24", 
        "G25", "G26", "G27", "G28", "G29", "G30", "G31", null
    ],

    // H
    [
        null, null, null, null, null,
        "H6", "H7", "H8", "H9", "H10", "H11", "H12", "H13", "H14", "H15",
        "H16", "H17", "H18", "H19", "H20", "H21", "H22", "H23", "H24", 
        "H25", "H26", "H27", "H28", "H29", "H30", "H31", null
    ],

    // I
    [
        "I1", "I2", null, null, null, null, null, null, null,
        "I10", "I11", "I12", "I13", "X", "X", "X", "X", "X", "X", "X",
        "I21", "I22", "I23", "I24", "I25", "I26", null, null, null,
        null, null, null
    ],

    // J
    [
        "J1", "J2", null, null, null, null, null, null, null,
        "J10", "J11", "J12", "J13", "X", "X", "X", "X", "X", "X", "X",
        "J21", "J22", "J23", "J24", "J25", "J26", null, null, null,
        null, null, null
    ],

    // K
    [
        "K1", "K2", null, null, null, "K6", "K7", "K8", "K9", "K10", "K11",
        "K12", "K13", "K14", "K15", "X", "X", "X", "X", "X", "X", "X",
        "K23", "K24", "K25", "K26", "K27", "K28", "K29", "K30", "K31", null
    ],

    // L
    [
        "L1", "L2", null, null, null, "L6", "L7", "L8", "L9", "L10", "L11",
        "L12", "L13", "L14", "L15", "X", "X", "X", "X", "X", "X", "X",
        "L23", "L24", "L25", "L26", "L27", "L28", "L29", "L30", "L31", null
    ],

    // M
    [
        "M1", "M2", null, null, null, "M6", "M7", "M8", "M9", "M10", "M11",
        "M12", "M13", "M14", "M15", "X", "X", "X", "X", "X", "X", "X",
        "M23", "M24", "M25", "M26", "M27", "M28", "M29", "M30", "M31", null
    ],

    // N
    [
        "N1", "N2", null, null, null, "N6", "N7", "N8", "N9", "N10", "N11",
        "N12", "N13", "N14", "N15", "X", "X", "X", "X", "X", "X", "X",
        "N23", "N24", "N25", "N26", "N27", "N28", "N29", "N30", "N31", null
    ],

    // O
    [
        "O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8", "O9", "O10", "O11",
        "O12", "O13", "O14", "O15", "X", "X", "X", "X", "X", "X", "X",
        "O23", "O24", "O25", "O26", "O27", "O28", "O29", "O30", "O31", "O32"
    ]

];


const mapa = document.getElementById("mapa-asientos");
crearSala();

function crearSala() {
    sala.forEach((fila, indiceFila) => {
        const filaHTML = document.createElement("div");
        filaHTML.classList.add("fila");

        const letra = document.createElement("span");
        letra.classList.add("letra");
        letra.textContent = String.fromCharCode(65 + indiceFila);
        filaHTML.appendChild(letra);

        fila.forEach(valor => {
            if (valor === null) {
                const espacio = document.createElement("div");
                espacio.classList.add("espacio");
                filaHTML.appendChild(espacio);
                return;
            }

            const asiento = document.createElement("div");
            asiento.classList.add("asiento");

            if (valor === "X") {
                asiento.classList.add("ocupado");
            } else if (valor === "R") {
                asiento.classList.add("silla");
            } else if (valor === "C") {
                asiento.classList.add("acompanante");
            } else {
                asiento.classList.add("disponible");
                asiento.dataset.codigo = valor;
                asiento.addEventListener("click", seleccionarAsiento);
            }
            filaHTML.appendChild(asiento);
        });
        mapa.appendChild(filaHTML);
    });
}


