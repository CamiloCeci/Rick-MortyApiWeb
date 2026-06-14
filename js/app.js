/**
 * VARIABLES DE ESTADO GLOBAL DEL DASHBOARD
 */
let nextCharactersUrl = 'https://rickandmortyapi.com/api/character';
let nextEpisodesUrl = 'https://rickandmortyapi.com/api/episode'; // Paginación de episodios
let charactersList = []; // Acumulador de todos los personajes cargados en memoria
let episodesList = [];   // Acumulador de todos los episodios cargados en memoria
let currentTab = 'characters'; // Control de filtro activo para el buscador global

document.addEventListener('DOMContentLoaded', () => {
    // 1. RENDERIZAR PERFIL DE USUARIO Y CONFIGURAR CERRAR SESIÓN
    renderUserProfile();

    // 2. CARGA INICIAL DE DATOS
    fetchCharacters(nextCharactersUrl);

    // 3. LISTENER: VER OTROS (PERSONAJES)
    const btnLoadMore = document.getElementById('btn-load-more');
    if (btnLoadMore) {
        btnLoadMore.addEventListener('click', () => {
            if (nextCharactersUrl) {
                fetchCharacters(nextCharactersUrl);
            } else {
                alert('🎉 ¡Ya se han cargado todos los personajes disponibles en la API!');
            }
        });
    }

    // 4. LISTENER: VER OTROS (EPISODIOS)
    const btnLoadMoreEpisodes = document.getElementById('btn-load-more-episodes');
    if (btnLoadMoreEpisodes) {
        btnLoadMoreEpisodes.addEventListener('click', () => {
            if (nextEpisodesUrl) {
                fetchEpisodes(nextEpisodesUrl);
            } else {
                alert('🎉 ¡Ya se han cargado todos los episodios disponibles en la API!');
            }
        });
    }

    // 5. LÓGICA DE FILTRADO GLOBAL EN TIEMPO REAL (BARRA DE BÚSQUEDA CON LUPA)
    const globalSearchInput = document.getElementById('global-search');
    if (globalSearchInput) {
        globalSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            if (currentTab === 'characters') {
                const filtered = charactersList.filter(char => 
                    char.name.toLowerCase().includes(query) || 
                    char.species.toLowerCase().includes(query)
                );
                renderCharactersTable(filtered);
            } else {
                const filtered = episodesList.filter(ep => 
                    ep.name.toLowerCase().includes(query) || 
                    ep.episode.toLowerCase().includes(query)
                );
                renderEpisodesTable(filtered);
            }
        });
    }

    // 6. INICIALIZACIÓN DE COMPORTAMIENTO DE CIERRE DEL MODAL (Hacer clic fuera)
    const modalOverlay = document.getElementById('detail-modal');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target.id === 'detail-modal') {
                closeModal();
            }
        });
    }
});

/**
 * CONTROL DE VISTAS (PESTAÑAS)
 */
function switchTab(tabName) {
    currentTab = tabName;
    const searchInput = document.getElementById('global-search');
    
    if (searchInput) {
        searchInput.value = '';
        searchInput.placeholder = tabName === 'characters' 
            ? "Buscar personaje por nombre..." 
            : "Buscar episodio por nombre...";
    }

    const viewCharacters = document.getElementById('view-characters');
    const viewEpisodes = document.getElementById('view-episodes');
    const btnCharacters = document.getElementById('btn-characters');
    const btnEpisodes = document.getElementById('btn-episodes');

    if (tabName === 'characters') {
        viewCharacters.style.display = 'block';
        viewEpisodes.style.display = 'none';
        btnCharacters.classList.add('active');
        btnEpisodes.classList.remove('active');
        renderCharactersTable(charactersList);
    } else if (tabName === 'episodes') {
        viewCharacters.style.display = 'none';
        viewEpisodes.style.display = 'block';
        btnCharacters.classList.remove('active');
        btnEpisodes.classList.add('active');
        
        // Carga inicial de episodios si la memoria está vacía
        if (episodesList.length === 0) {
            fetchEpisodes(nextEpisodesUrl);
        } else {
            renderEpisodesTable(episodesList);
        }
    }
}

/**
 * CONSUMO DE API - PERSONAJES
 */
function fetchCharacters(url) {
    return fetch(url)
        .then(response => response.json())
        .then(data => {
            charactersList = charactersList.concat(data.results);
            nextCharactersUrl = data.info.next;
            renderCharactersTable(charactersList);
            
            const btnLoadMore = document.getElementById('btn-load-more');
            if (!nextCharactersUrl && btnLoadMore) {
                btnLoadMore.style.display = 'none';
            }
        })
        .catch(err => console.error('Error al cargar personajes:', err));
}

/**
 * RENDERIZAR TABLA DE PERSONAJES
 */
function renderCharactersTable(characters) {
    const tbody = document.getElementById('tbody-characters');
    if (!tbody) return;
    tbody.innerHTML = '';

    characters.forEach(char => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="ID"><strong>${char.id}</strong></td>
            <td data-label="Foto">
                <img src="${char.image || char.avatar}" alt="${char.name}" class="profile-avatar-img" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
            </td>
            <td data-label="Nombre">${char.name}</td>
            <td data-label="Especie">${char.species}</td>
            <td data-label="Género">${char.gender}</td>
            <td data-label="Tipo">${char.type || 'N/A'}</td>
            <td data-label="Acciones">
                <button class="btn-logout" style="background-color: var(--primary-color);" onclick="openCharacterDetail(${char.id})">Ver</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * CONSUMO DE API - EPISODIOS (CON PAGINACIÓN INCREMENTAL)
 */
function fetchEpisodes(url) {
    return fetch(url)
        .then(response => response.json())
        .then(data => {
            episodesList = episodesList.concat(data.results);
            nextEpisodesUrl = data.info.next;
            renderEpisodesTable(episodesList);
            
            const btnLoadMoreEpisodes = document.getElementById('btn-load-more-episodes');
            if (!nextEpisodesUrl && btnLoadMoreEpisodes) {
                btnLoadMoreEpisodes.style.display = 'none';
            }
        })
        .catch(err => console.error('Error al cargar episodios:', err));
}

/**
 * RENDERIZAR TABLA DE EPISODIOS
 */
function renderEpisodesTable(episodes) {
    const tbody = document.getElementById('tbody-episodes');
    if (!tbody) return;
    tbody.innerHTML = '';

    episodes.forEach(ep => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${ep.id}</strong></td>
            <td>${ep.name}</td>
            <td>${ep.air_date}</td>
            <td><span class="txt-muted">${ep.episode}</span></td>
            <td>
                <button class="btn-logout" style="background-color: var(--primary-color);" onclick="openEpisodeDetail(${ep.id})">Ver</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * CONTROL DE APERTURA Y CIERRE DEL MODAL GLOBAL
 */
function closeModal() {
    const modalOverlay = document.getElementById('detail-modal');
    if (modalOverlay) modalOverlay.style.display = 'none';
}

/**
 * 1. PANTALLA DETALLE / EDICIÓN DE PERSONAJE
 */
function openCharacterDetail(id) {
    const char = charactersList.find(c => c.id === parseInt(id));
    if (!char) return;

    const modalOverlay = document.getElementById('detail-modal');
    const modalContent = document.getElementById('modal-content-body');
    if (!modalOverlay || !modalContent) return;

    modalOverlay.style.display = 'flex';
    modalContent.innerHTML = `
        <h3 style="margin-top: 0; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">Detalle del Personaje #${char.id}</h3>
        <form id="modal-char-form" onsubmit="saveCharacterChanges(event, ${char.id})">
            <div class="detail-layout-table">
                <div class="detail-avatar-column">
                    <img id="detail-img-preview" src="${char.image || char.avatar}" alt="${char.name}" class="detail-preview-img">
                    
                    <div id="avatar-inputs-zone" style="display: none;" class="avatar-edit-options">
                        <label style="font-size:0.75rem; font-weight:bold; display:block; text-align:left; margin: 0.5rem 0 0.2rem 0;">Cargar desde URL:</label>
                        <input type="text" id="edit-char-url" class="form-control-detail" placeholder="https://ejemplo.com/foto.png" style="font-size:0.8rem; margin-bottom:0.4rem;">
                        <label style="font-size:0.75rem; font-weight:bold; display:block; text-align:left; margin: 0.2rem 0 0.2rem 0;">O desde archivo:</label>
                        <input type="file" id="edit-char-file" accept="image/*" class="form-control-detail" style="font-size:0.8rem;">
                    </div>
                </div>
                
                <div class="detail-info-column">
                    <div class="form-group" style="margin-bottom: 0.8rem;">
                        <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Nombre</label>
                        <input type="text" id="edit-char-name" class="form-control-detail" value="${char.name}" disabled required>
                    </div>
                    <div class="form-group" style="margin-bottom: 0.8rem;">
                        <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Especie</label>
                        <input type="text" id="edit-char-species" class="form-control-detail" value="${char.species}" disabled required>
                    </div>
                    <div class="form-group" style="margin-bottom: 0.8rem;">
                        <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Género</label>
                        <select id="edit-char-gender" class="form-control-detail" disabled required style="width:100%;">
                            <option value="Male" ${char.gender === 'Male' ? 'selected' : ''}>Male</option>
                            <option value="Female" ${char.gender === 'Female' ? 'selected' : ''}>Female</option>
                            <option value="unknown" ${char.gender === 'unknown' ? 'selected' : ''}>unknown</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0.8rem;">
                        <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Tipo</label>
                        <input type="text" id="edit-char-type" class="form-control-detail" value="${char.type || ''}" placeholder="N/A" disabled>
                    </div>
                </div>
            </div>
            
            <div class="modal-footer-actions" style="margin-top: 1.5rem; text-align: right;">
                <button type="button" id="btn-modal-edit" class="btn-edit-trigger" onclick="enableCharacterEditing()">
                    <img src="../assets/icon-edit.svg" class="icon-edit-svg" alt="Editar"> Editar
                </button>
                <button type="submit" id="btn-modal-save" class="btn-primary" style="display: none; width: auto; padding: 0.55rem 1.5rem; font-size:0.9rem;">Guardar Cambios</button>
            </div>
        </form>
    `;

    // Adjuntar los manejadores para cambiar la foto instantáneamente en el modal
    const fileInput = document.getElementById('edit-char-file');
    const urlInput = document.getElementById('edit-char-url');
    const imgPreview = document.getElementById('detail-img-preview');

    if (fileInput && urlInput && imgPreview) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    imgPreview.src = event.target.result;
                    urlInput.value = ''; // Limpia la URL si usó archivo local
                };
                reader.readAsDataURL(file);
            }
        });

        urlInput.addEventListener('input', () => {
            if (urlInput.value.trim() !== '') {
                imgPreview.src = urlInput.value.trim();
                fileInput.value = ''; // Limpia el input file si usó URL
            }
        });
    }
}

function enableCharacterEditing() {
    document.getElementById('edit-char-name').disabled = false;
    document.getElementById('edit-char-species').disabled = false;
    document.getElementById('edit-char-gender').disabled = false;
    document.getElementById('edit-char-type').disabled = false;
    document.getElementById('avatar-inputs-zone').style.display = 'block';
    
    document.getElementById('btn-modal-edit').style.display = 'none';
    document.getElementById('btn-modal-save').style.display = 'inline-block';
}

function saveCharacterChanges(event, id) {
    event.preventDefault();
    const charIndex = charactersList.findIndex(c => c.id === id);
    if (charIndex === -1) return;

    // Extraer y actualizar la información del formulario hacia la memoria RAM
    charactersList[charIndex].name = document.getElementById('edit-char-name').value.trim();
    charactersList[charIndex].species = document.getElementById('edit-char-species').value.trim();
    charactersList[charIndex].gender = document.getElementById('edit-char-gender').value;
    charactersList[charIndex].type = document.getElementById('edit-char-type').value.trim();
    
    const newImg = document.getElementById('detail-img-preview').src;
    charactersList[charIndex].image = newImg;
    charactersList[charIndex].avatar = newImg;

    // Redibujar la tabla e informar
    renderCharactersTable(charactersList);
    closeModal();
    alert('🎉 Los cambios del personaje se han aplicado en la tabla.');
}

/**
 * 2. PANTALLA DETALLE / EDICIÓN DE EPISODIO
 */
function openEpisodeDetail(id) {
    const epi = episodesList.find(e => e.id === parseInt(id));
    if (!epi) return;

    const modalOverlay = document.getElementById('detail-modal');
    const modalContent = document.getElementById('modal-content-body');
    if (!modalOverlay || !modalContent) return;

    modalOverlay.style.display = 'flex';
    modalContent.innerHTML = `
        <h3 style="margin-top: 0; border-bottom: 2px solid var(--border-color); padding-bottom: 0.5rem;">Detalle del Episodio #${epi.id}</h3>
        <form id="modal-epi-form" onsubmit="saveEpisodeChanges(event, ${epi.id})" style="margin-top:1rem;">
            <div class="form-group" style="margin-bottom: 1rem;">
                <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Nombre del Episodio</label>
                <input type="text" id="edit-epi-name" class="form-control-detail" value="${epi.name}" disabled required>
            </div>
            <div class="form-group" style="margin-bottom: 1rem;">
                <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Fecha de Emisión</label>
                <input type="text" id="edit-epi-airdate" class="form-control-detail" value="${epi.air_date}" disabled required>
            </div>
            <div class="form-group" style="margin-bottom: 1rem;">
                <label style="font-size:0.85rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Código de Producción</label>
                <input type="text" id="edit-epi-code" class="form-control-detail" value="${epi.episode}" disabled required>
            </div>
            
            <div class="modal-footer-actions" style="margin-top: 1.5rem; text-align: right;">
                <button type="button" id="btn-modal-epi-edit" class="btn-edit-trigger" onclick="enableEpisodeEditing()">
                    <img src="../assets/icon-edit.svg" class="icon-edit-svg" alt="Editar"> Editar
                </button>
                <button type="submit" id="btn-modal-epi-save" class="btn-primary" style="display: none; width: auto; padding: 0.55rem 1.5rem; font-size:0.9rem;">Guardar Cambios</button>
            </div>
        </form>
    `;
}

function enableEpisodeEditing() {
    document.getElementById('edit-epi-name').disabled = false;
    document.getElementById('edit-epi-airdate').disabled = false;
    document.getElementById('edit-epi-code').disabled = false;
    
    document.getElementById('btn-modal-epi-edit').style.display = 'none';
    document.getElementById('btn-modal-epi-save').style.display = 'inline-block';
}

function saveEpisodeChanges(event, id) {
    event.preventDefault();
    const epiIndex = episodesList.findIndex(e => e.id === id);
    if (epiIndex === -1) return;

    // Guardar modificaciones de episodio en memoria
    episodesList[epiIndex].name = document.getElementById('edit-epi-name').value.trim();
    episodesList[epiIndex].air_date = document.getElementById('edit-epi-airdate').value.trim();
    episodesList[epiIndex].episode = document.getElementById('edit-epi-code').value.trim();

    // Re-renderizar tabla de episodios
    renderEpisodesTable(episodesList);
    closeModal();
    alert('🎉 Información del episodio actualizada correctamente.');
}

/**
 * RENDERIZAR INFORMACIÓN DE SESIÓN EN EL HEADER
 */
function renderUserProfile() {
    const display = document.getElementById('profile-display');
    if (!display) return;

    const sesion = JSON.parse(localStorage.getItem('sesion'));
    if (!sesion) {
        window.location.assign('../index.html');
        return;
    }

    display.innerHTML = `
        <span style="font-size: 0.9rem; font-weight: bold; color: var(--text-color);">@${sesion.username}</span>
        <img src="${sesion.avatar}" alt="Avatar" class="profile-avatar-img" style="width: 32px; height: 32px; border-radius: 50%;">
        <button id="logout-btn" class="btn-logout">Salir</button>
    `;

    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('sesion');
        window.location.assign('../index.html');
    });
}

/**
 * ALGORITMO DE ORDENACIÓN DE TABLAS
 */
function sortTable(tableId, columnIndex) {
    const table = document.getElementById(tableId);
    const headers = table.querySelectorAll('th');
    
    headers.forEach(th => th.classList.remove('th-sort-active'));
    const activeHeader = headers[columnIndex];
    if (activeHeader) {
        activeHeader.classList.add('th-sort-active');
    }

    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    let isAscending = activeHeader.getAttribute('data-order') !== 'asc';
    headers.forEach(th => th.removeAttribute('data-order'));
    activeHeader.setAttribute('data-order', isAscending ? 'asc' : 'desc');

    rows.sort((rowA, rowB) => {
        const cellA = rowA.children[columnIndex].textContent.trim();
        const cellB = rowB.children[columnIndex].textContent.trim();

        if (!isNaN(cellA) && !isNaN(cellB)) {
            return isAscending ? cellA - cellB : cellB - cellA;
        }
        return isAscending ? cellA.localeCompare(cellB, 'es') : cellB.localeCompare(cellA, 'es');
    });

    rows.forEach(row => tbody.appendChild(row));
}