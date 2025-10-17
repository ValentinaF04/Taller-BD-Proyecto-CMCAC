// --- Constantes y Estado Global ---
const BASE_URL = 'http://localhost:8080/api'; // URL de tu backend
const ROWS_PER_PAGE = 50;
let fullDetailData = [];
let currentPage = 1;

// --- Elementos del DOM ---
const btnConsultar = document.getElementById('generate-report-btn');
const statusContainer = document.getElementById('status-container');
const reportContainer = document.getElementById('report-container');
const detalleBody = document.getElementById('detalle-tbody');
const paginationControls = document.getElementById('pagination-controls');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');

// --- Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    btnConsultar.addEventListener('click', manejarConsulta);
    prevPageBtn.addEventListener('click', () => changePage(currentPage - 1));
    nextPageBtn.addEventListener('click', () => changePage(currentPage + 1));
});

async function manejarConsulta() {
    // 1. Mostrar la estructura del reporte y el mensaje de carga
    mostrarMensaje("Conectando con la base de datos...", "loading");
    limpiarContenedores();
    reportContainer.classList.remove('d-none'); // Muestra la sección de la tabla

    try {
        // 2. LLAMADA REAL A LA API (a futuro)
        // const response = await fetch(`${BASE_URL}/reporte-comisiones`);
        // const datos = await response.json();
        
        // --- SIMULACIÓN PARA LA DEMO ---
        // Simula una demora de la red y luego devuelve datos
        await new Promise(resolve => setTimeout(resolve, 1500)); 
        const datosSimulados = simularRespuestaAPI();
        // --- FIN SIMULACIÓN ---

        // 3. Procesar los datos recibidos
        if (datosSimulados && datosSimulados.detalle.length > 0) {
            statusContainer.innerHTML = ''; // Limpiar mensaje de "cargando"
            statusContainer.classList.remove('p-3');
            
            fullDetailData = datosSimulados.detalle;
            currentPage = 1;
            renderizarPaginaDetalle(); // Dibuja la primera página de datos
        } else {
            mostrarMensaje("No se encontraron datos de comisiones.", "info");
            paginationControls.classList.add('d-none');
        }

    } catch (error) {
        console.error("Error al obtener datos:", error);
        mostrarMensaje("Error al conectar con el servidor. Verifique la consola.", "error");
        reportContainer.classList.add('d-none');
    }
}

function renderizarPaginaDetalle() {
    detalleBody.innerHTML = ''; 
    
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    const datosPaginados = fullDetailData.slice(startIndex, endIndex);

    let htmlFilas = '';
    datosPaginados.forEach(fila => {
        htmlFilas += `
            <tr>
                <td>${fila.MES_PROCESO}</td>
                <td>${fila.ANNO_PROCESO}</td>
                <td>${fila.RUN_AUDITOR}</td>
                <td>${fila.NOMBRE_AUDITOR}</td>
                <td>${fila.NOMBRE_PROFESION}</td>
                <td class="text-end">${fila.COMISION_TOTAL_AUDIT.toLocaleString('es-CL')}</td>
                <td class="text-end">${fila.COMISION_MONTO_AUDIT.toLocaleString('es-CL')}</td>
                <td class="text-end">${fila.COMISION_PROP_CRITICA.toLocaleString('es-CL')}</td>
                <td class="text-end">${fila.COMISION_EXTRA.toLocaleString('es-CL')}</td>
                <td class="text-end fw-bold">${fila.TOTAL_COMISION_AUDIT.toLocaleString('es-CL')}</td>
                <td class="text-end">${fila.TOTAL_COMISION_EMPRESA.toLocaleString('es-CL')}</td>
            </tr>
        `;
    });
    detalleBody.innerHTML = htmlFilas;
    actualizarControlesPaginacion();
}

function actualizarControlesPaginacion() {
    const totalPages = Math.ceil(fullDetailData.length / ROWS_PER_PAGE);
    if (totalPages <= 1) {
        paginationControls.classList.add('d-none');
        return;
    }
    paginationControls.classList.remove('d-none');
    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
}

function changePage(nuevaPagina) {
    const totalPages = Math.ceil(fullDetailData.length / ROWS_PER_PAGE);
    if (nuevaPagina < 1 || nuevaPagina > totalPages) return;
    
    currentPage = nuevaPagina;
    renderizarPaginaDetalle();
}

function mostrarMensaje(texto, tipo) {
    statusContainer.innerHTML = texto;
    statusContainer.className = `alert status-${tipo} p-3 text-center`;
}

function limpiarContenedores() {
    detalleBody.innerHTML = '';
    fullDetailData = [];
    reportContainer.classList.add('d-none');
    paginationControls.classList.add('d-none');
}

// Simula una respuesta de la API con muchos datos para probar la paginación
function simularRespuestaAPI() {
    const detalleLargo = Array.from({ length: 120 }, (_, i) => ({
        MES_PROCESO: 6,
        ANNO_PROCESO: 2022,
        RUN_AUDITOR: `12.345.${100 + i}-k`,
        NOMBRE_AUDITOR: `Auditor de Prueba ${i + 1}`,
        NOMBRE_PROFESION: i % 2 === 0 ? 'Contador Auditor' : 'Ingeniero Informático',
        COMISION_TOTAL_AUDIT: 3,
        COMISION_MONTO_AUDIT: 200000,
        COMISION_PROP_CRITICA: 25000,
        COMISION_EXTRA: 15000,
        TOTAL_COMISION_AUDIT: 240000,
        TOTAL_COMISION_EMPRESA: 550000
    }));
    return { detalle: detalleLargo };
}