// --- Constantes y Estado Global ---
const BASE_URL = 'http://localhost:8080/api';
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

// Formateador CLP
const fmtCLP = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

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
        clearFiltersBtn.addEventListener('click', limpiarContenedores);
    }
});

async function manejarConsulta() {
  mostrarMensaje("Conectando con el backend...", "loading");
  detalleBody.innerHTML = '';

  try {
    const resp = await fetch(`${BASE_URL}/sueldos`);
    if (resp.status === 204) {
      mostrarMensaje("No hay datos para el período configurado.", "info");
      paginationControls.classList.add('d-none');
      return;
    }
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    const data = await resp.json();  // ← lista de SueldoDTO
    fullDetailData = Array.isArray(data) ? data : [];
    if (fullDetailData.length === 0) {
      mostrarMensaje("No se recibieron registros.", "info");
      paginationControls.classList.add('d-none');
      return;
    }

    statusContainer.innerHTML = '';
    statusContainer.className = '';
    currentPage = 1;
    renderizarPaginaDetalle();

  } catch (err) {
    console.error(err);
    mostrarMensaje("Error al conectar con el backend. Revisa la consola.", "error");
    paginationControls.classList.add('d-none');
  }
}


// *** FUNCIÓN ACTUALIZADA ***
function renderizarPaginaDetalle() {
    detalleBody.innerHTML = ''; 
    
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    const slice = fullDetailData.slice(startIndex, endIndex);

    const rows = slice.map(item => {
    const periodo = `${item.annoProceso ?? ''}-${String(item.mesProceso ?? '').padStart(2,'0')}`;
    return `
    <tr>
      <td>${item.runAuditor ?? ''}</td>
      <td>${item.nombreCompleto ?? ''}</td>
      <td>${periodo}</td>
      <td class="text-end">${fmtCLP.format(item.sueldoBase ?? 0)}</td>
      <td class="text-end">${fmtCLP.format(item.totalComisionAuditor ?? 0)}</td>
      <td class="text-end">${fmtCLP.format(item.totalImponible ?? 0)}</td>
      <td class="text-end">${fmtCLP.format(item.descLegales ?? 0)}</td>
      <td class="text-end">${fmtCLP.format(item.sueldoLiquido ?? 0)}</td>
    </tr>
  `}).join('');

  detalleBody.innerHTML = rows;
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
    statusContainer.innerHTML = '';
    statusContainer.className = '';
    // Limpia filtros si los conservas:
    const q = document.querySelector('input[placeholder="ID AUDITOR"]');
    if (q) q.value = '';
    document.querySelectorAll('input[type="date"]').forEach(i => i.value = '');
}

