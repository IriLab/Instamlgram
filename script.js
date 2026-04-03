//Configuration des filtres
const filters = [
    { id: 'f-normal', name: 'Normal' }, { id: 'f-grayscale', name: 'N&B' },
    { id: 'f-sepia', name: 'Sépia' }, { id: 'f-contrast', name: 'Contraste' },
    { id: 'f-brightness', name: 'Clair' }, { id: 'f-invert', name: 'Inversé' },
    { id: 'f-blur', name: 'Flou' }, { id: 'f-hue', name: 'Alien' },
    { id: 'f-saturate', name: 'Vivid' }, { id: 'f-vintage', name: 'Vintage' }
];

//État Global (State) 
let posts = []; 
let state = { filter: 'f-normal', img: null };

//Sélecteurs du DOM 
const dom = {
    modal: document.getElementById('modal'), // La fenêtre de modale (création de publication)
    fileIn: document.getElementById('file-input'), // L'input de type "file" caché (pour charger l'image)
    preview: document.getElementById('preview-img'), // La balise <img> pour l'aperçu
    previewArea: document.getElementById('preview-area'), // La zone englobant l'image d'aperçu
    gridFilters: document.getElementById('filters-grid'), // La grille contenant les choix de filtres
    inputs: {
        caption: document.getElementById('caption-input') // Le champ de texte pour la légende
    },
    btns: {
        open: document.getElementById('open-modal-btn'), // Bouton Nouvelle publication
        close: document.getElementById('close-modal-btn'), // La croix pour fermer la modale
        pub: document.getElementById('publish-btn'), // Le bouton "Publier" dans la modale
        upload: document.getElementById('upload-trigger') // La fausse zone cliquable pour déclencher l'upload (avec l'icône)
    },
    feed: document.getElementById('feed') // Le conteneur principal du fil d'actualité
};

// Initialisation 
window.addEventListener('DOMContentLoaded', () => {
    loadPosts(); 
    renderFeed();
});

//  Événements et Interactions
dom.btns.open.onclick = () => { dom.modal.classList.add('open'); reset(); };
dom.btns.close.onclick = () => dom.modal.classList.remove('open');
dom.modal.onclick = (e) => { if (e.target === dom.modal) dom.modal.classList.remove('open'); };
dom.btns.upload.onclick = () => dom.fileIn.click();
dom.fileIn.onchange = (e) => {
    const file = e.target.files[0]; 
    if (file) {
        const reader = new FileReader(); 
        reader.onload = (ev) => {
            state.img = ev.target.result; 
            dom.preview.src = state.img; 
            dom.preview.style.display = 'block'; 
            dom.btns.upload.style.display = 'none'; 
            dom.previewArea.classList.add('has-image'); 
            renderFilters();
            document.getElementById('filters-section').style.display = 'block'; 
            dom.btns.pub.disabled = false; 
        };
        reader.readAsDataURL(file);
    }
};


dom.btns.pub.onclick = () => {
    posts.unshift({
        id: Date.now(), 
        content: state.img,
        filter: state.filter, 
        caption: dom.inputs.caption.value.trim(),
        likes: 0, 
        isLiked: false,
        date: new Date().toLocaleDateString('fr-FR') 
    });
    savePosts(); renderFeed(); dom.modal.classList.remove('open');
};


// Fonction de réinitialisation du formulaire de création de publication 
function reset() {
    state = { filter: 'f-normal', img: null };
    dom.preview.src = ''; dom.preview.className = 'f-normal'; dom.preview.style.display = 'none';
    dom.previewArea.classList.remove('has-image'); dom.btns.upload.style.display = 'block';
    document.getElementById('filters-section').style.display = 'none'; dom.gridFilters.innerHTML = '';
    dom.fileIn.value = ''; dom.btns.pub.disabled = true;
    dom.inputs.caption.value = '';
}

// Fonction qui génère l'interface visuelle  des différents filtres
function renderFilters() {
    dom.gridFilters.innerHTML = ''; 
    filters.forEach(f => {
        const div = document.createElement('div'); 
        div.className = `filter-option ${f.id === state.filter ? 'active' : ''}`;
        div.onclick = () => {
            state.filter = f.id;
            dom.preview.className = f.id;
            renderFilters(); 
        };

        const img = document.createElement('img'); 
        img.src = state.img; img.className = `filter-preview-img ${f.id}`;
        const lbl = document.createElement('div'); 
        lbl.className = 'filter-preview-label'; lbl.innerText = f.name;

        div.append(img, lbl); dom.gridFilters.appendChild(div); 
    });
}

function renderFeed() {
    dom.feed.innerHTML = posts.length ? '' : '<div class="empty-state">Ajouter une nouvelle publication</div>';

    posts.forEach(p => {
        const art = document.createElement('article');
        art.className = 'post-card';
        art.innerHTML = `
            <div class="post-header">
                <img src="mon-logo.png"  class="user-avatar" alt="IriLab">
                <span class="username">IriLab</span>
            </div>
            <div class="post-image-container">
                <img src="${p.content}" class="post-image ${p.filter}">
            </div>
            <div class="post-footer">
                <div class="action-bar">
                    <!-- Système vérifiant si un post est like ou non pour rajouter logiciellement une animation de cœur et changer le bouton-->
                    <button class="action-btn ${p.isLiked ? 'liked' : ''}" onclick="toggleLike(${p.id})">${p.isLiked ? '♥' : '♡'}</button>
                </div>
                <div class="likes-count">${p.likes} j'aime</div>
                <div class="caption"><strong>IriLab</strong> ${p.caption}</div>
                <span class="date-text">${p.date}</span>
            </div>
        `;
        dom.feed.appendChild(art); 
    });
}

//Stockage partiel des données 

window.toggleLike = (id) => {
    const p = posts.find(x => x.id === id);
    if (p) { 
        p.isLiked = !p.isLiked; 
        p.likes += p.isLiked ? 1 : -1; 
        savePosts(); renderFeed(); 
    }
};

function savePosts() { try { localStorage.setItem('insta_posts', JSON.stringify(posts)); } catch (e) { } }
function loadPosts() { const d = localStorage.getItem('insta_posts'); if (d) posts = JSON.parse(d); }