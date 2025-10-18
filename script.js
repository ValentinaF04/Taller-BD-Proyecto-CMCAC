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
    if (btnConsultar) {
        btnConsultar.addEventListener('click', manejarConsulta);
    }
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => changePage(currentPage - 1));
    }
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => changePage(currentPage + 1));
    }
    
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            detalleBody.innerHTML = ''; // Limpia la tabla
            statusContainer.innerHTML = ''; // Limpia mensajes
            statusContainer.className = '';
            paginationControls.classList.add('d-none'); // Oculta paginación
            // *** AJUSTE: Limpia los campos de filtro correctos ***
            document.querySelector('input[placeholder="Nombre o RUN..."]').value = '';
            document.querySelectorAll('input[type="date"]').forEach(input => input.value = '');
        });
    }
});

async function manejarConsulta() {
    mostrarMensaje("Conectando con la base de datos...", "loading");
    detalleBody.innerHTML = ''; // Limpiamos la tabla anterior

    try {
        await new Promise(resolve => setTimeout(resolve, 1500)); 
        // *** AJUSTE: Llama a la simulación con nuevos datos ***
        const datosSimulados = simularRespuestaAPI();

        if (datosSimulados && datosSimulados.detalle.length > 0) {
            statusContainer.innerHTML = ''; 
            statusContainer.className = ''; 
            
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
        paginationControls.classList.add('d-none');
    }
}

// *** FUNCIÓN ACTUALIZADA ***
function renderizarPaginaDetalle() {
    detalleBody.innerHTML = ''; 
    
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    const datosPaginados = fullDetailData.slice(startIndex, endIndex);

    let htmlFilas = '';
    datosPaginados.forEach(fila => {
        // Formato para moneda chilena (sin decimales)
        const formatCLP = (value) => value.toLocaleString('es-CL');

        htmlFilas += `
            <tr>
                <td>${fila.RUN_AUDITOR}</td>
                <td>${fila.NOMBRE_AUDITOR}</td>
                <td>${fila.NOMBRE_PROFESION}</td>
                <td class="text-end">$${formatCLP(fila.SUELDO)}</td>
                <td class="text-end">$${formatCLP(fila.DESCUENTOS)}</td>
                <td class="text-end">$${formatCLP(fila.COM_BASE)}</td>
                <td class="text-end">$${formatCLP(fila.COM_EXTRA)}</td>
                <td class="text-end fw-bold">$${formatCLP(fila.TOTAL_IMPONIBLE)}</td>
                <td class="text-end fw-bold">$${formatCLP(fila.TOTAL_LIQUIDO)}</td>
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
    
    prevPageBtn.classList.toggle('disabled', currentPage === 1);
    nextPageBtn.classList.toggle('disabled', currentPage === totalPages);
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
    paginationControls.classList.add('d-none');
}

// *** FUNCIÓN DE SIMULACIÓN ACTUALIZADA ***
function simularRespuestaAPI() {
    const detalleLargo = Array.from({ length: 120 }, (_, i) => {
        const sueldo = 850000;
        const descuentos = Math.round(sueldo * 0.2); // 170000
        const comBase = 150000;
        const comExtra = Math.floor(Math.random() * 6 + 1) * 10000; // 10k to 60k
        const totalImponible = sueldo + comBase + comExtra;
        const totalLiquido = totalImponible - descuentos;

        return {
            RUN_AUDITOR: `12.345.${100 + i}-k`,
            NOMBRE_AUDITOR: `Auditor de Prueba ${i + 1}`,
            NOMBRE_PROFESION: i % 2 === 0 ? 'Contador Auditor' : 'Ingeniero Informático',
            SUELDO: sueldo,
            DESCUENTOS: descuentos,
            COM_BASE: comBase,
            COM_EXTRA: comExtra,
            TOTAL_IMPONIBLE: totalImponible,
            TOTAL_LIQUIDO: totalLiquido
        };
    });
    return { detalle: detalleLargo };
}