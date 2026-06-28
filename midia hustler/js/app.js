/**
 * MÍDIA HUSTLER - CORE ENGINE VANILLA JS
 */

// --- BASE DE DADOS LOCAL (Estrutura e Inicialização) ---
const DB = {
  get(key, defaultVal = []) {
    const data = localStorage.getItem(`hustler_${key}`);
    return data ? JSON.parse(data) : defaultVal;
  },
  set(key, data) {
    localStorage.setItem(`hustler_${key}`, JSON.stringify(data));
  }
};

// Inicialização dos Schemas caso estejam vazios
if (!localStorage.getItem('hustler_posts')) {
  DB.set('posts', [
    { id: '1', title: 'Grand Theft Auto V APK', category: 'apk', type: 'APK', author: 'AdminHustler', downloads: 1420, likes: 320, views: 5000, date: '2026-06-25', size: '1.8 GB', desc: 'Versão mobile modificada optimizada.', isPinned: true, isFeatured: true, comments: [] },
    { id: '2', title: 'God of War: Ghost of Sparta', category: 'psp', type: 'ISO', author: 'AdminHustler', downloads: 950, likes: 210, views: 3100, date: '2026-06-26', size: '1.2 GB', isPinned: false, isFeatured: true, comments: [] },
    { id: '3', title: 'Hustler Beats Vol 1', category: 'musicas', type: 'MP3', author: 'DJ Hustler', downloads: 430, likes: 98, views: 1200, date: '2026-06-27', size: '45 MB', isPinned: false, isFeatured: false, comments: [] }
  ]);
}
if (!localStorage.getItem('hustler_users')) {
  DB.set('users', [
    { id: 'u1', username: 'admin', password: 'adminpassword', email: 'admin@hustler.com', role: 'admin', level: 10, points: 5000, avatar: '👤', blocked: false },
    { id: 'u2', username: 'user1', password: 'userpassword', email: 'user@hustler.com', role: 'user', level: 1, points: 50, avatar: '🦊', blocked: false }
  ]);
}
if (!localStorage.getItem('hustler_notifications')) {
  DB.set('notifications', [
    { id: 'n1', text: 'Bem-vindo ao Mídia Hustler Premium!', date: '2026-06-28' }
  ]);
}
if (!localStorage.getItem('hustler_feedbacks')) {
  DB.set('feedbacks', [
    { id: 'f1', user: 'user1', stars: 5, comment: 'Plataforma super rápida! Os jogos de PSP funcionam às mil maravilhas.', likes: 12, replies: [] }
  ]);
}

// --- CONFIGURAÇÃO DA SESSÃO ---
let currentUser = JSON.parse(sessionStorage.getItem('hustler_session')) || null;

// --- MOTOR DA APLICAÇÃO ---
const app = {
  currentPage: 'home',
  searchQuery: '',

  init() {
    this.updateUserBar();
    this.navigate('home');
    this.refreshNotificationCount();
  },

  navigate(pageId, extraParam = null) {
    this.currentPage = pageId;
    
    // Atualizar classe ativa na Sidebar
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-target') === pageId);
    });

    // Controlar visibilidade do botão de Admin
    const adminBtn = document.getElementById('sidebar-admin-btn');
    if (adminBtn) adminBtn.style.display = (currentUser && currentUser.role === 'admin') ? 'block' : 'none';

    // Renderizar a View correspondente
    const viewContainer = document.getElementById('content-area');
    viewContainer.innerHTML = this.renderPage(pageId, extraParam);
    
    // Hooks pós-renderização
    if (pageId === 'admin') this.loadAdminStats();
  },

  updateUserBar() {
    const container = document.getElementById('user-session-zone');
    if (currentUser) {
      container.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <span style="font-size:14px; color:var(--text-muted)">Nív. ${currentUser.level} (${currentUser.points} pts)</span>
          <div class="user-avatar-clickable" onclick="app.navigate('profile')" style="cursor:pointer; font-size:22px;">${currentUser.avatar || '👤'}</div>
          <button onclick="app.logout()" style="background:none; border:none; color:var(--danger); cursor:pointer;">Sair</button>
        </div>
      `;
    } else {
      container.innerHTML = `<button class="btn-primary" onclick="ui.openLoginModal()">Entrar / Registar</button>`;
    }
  },

  logout() {
    sessionStorage.removeItem('hustler_session');
    currentUser = null;
    this.updateUserBar();
    this.navigate('home');
    ui.toast('Sessão terminada.');
  },

  refreshNotificationCount() {
    const count = DB.get('notifications').length;
    document.getElementById('notification-count').innerText = count;
  },

  handleSearch(val) {
    this.searchQuery = val.toLowerCase();
    if (this.currentPage !== 'search-results') {
      this.navigate('search-results');
    } else {
      document.getElementById('content-area').innerHTML = this.renderPage('search-results');
    }
  },

  // --- ROTEADOR DE TEMPLATES ---
  renderPage(pageId, param) {
    let posts = DB.get('posts');

    switch(pageId) {
      case 'home':
        const pinned = posts.filter(p => p.isPinned);
        const featured = posts.filter(p => p.isFeatured && !p.isPinned);
        const recents = [...posts].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
        
        return `
          <div class="promo-banner">
            <h1>MÍDIA HUSTLER PREMIUM</h1>
            <p>O maior centro de uploads e downloads de alta velocidade. Jogos PSP, APKs Modificados, Filmes e Documentos sem limites.</p>
          </div>
          
          ${pinned.length ? `
            <div class="section-title">📌 Publicações Fixadas</div>
            <div class="grid-cards">${pinned.map(p => this.createCardHtml(p)).join('')}</div>
          ` : ''}

          <div class="section-title">🔥 Conteúdo em Destaque</div>
          <div class="grid-cards">${featured.map(p => this.createCardHtml(p)).join('')}</div>

          <div class="section-title">✨ Adicionados Recentemente</div>
          <div class="grid-cards">${recents.map(p => this.createCardHtml(p)).join('')}</div>
        `;

      case 'explore':
        return `
          <div class="section-title">🧭 Explorar Tudo</div>
          <div class="grid-cards">${posts.map(p => this.createCardHtml(p)).join('')}</div>
        `;

      case 'trends':
        const trendPosts = [...posts].sort((a,b) => b.downloads - a.downloads);
        return `
          <div class="section-title">🔥 Mais Baixados e Populares</div>
          <div class="grid-cards">${trendPosts.map(p => this.createCardHtml(p)).join('')}</div>
        `;

      case 'news':
        const newsPosts = [...posts].sort((a,b) => new Date(b.date) - new Date(a.date));
        return `
          <div class="section-title">✨ Últimas Novidades</div>
          <div class="grid-cards">${newsPosts.map(p => this.createCardHtml(p)).join('')}</div>
        `;

      case 'categories':
        const cats = ['musicas', 'videos', 'filmes', 'series', 'imagens', 'wallpapers', 'aplicativos', 'apk', 'jogos-android', 'jogos-psp', 'jogos-pc', 'livros', 'pdf', 'documentos', 'zip', 'rar'];
        return `
          <div class="section-title">📁 Categorias Disponíveis</div>
          <div class="grid-cards" style="grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));">
            ${cats.map(c => `
              <div class="post-card" style="padding:24px; text-align:center; cursor:pointer;" onclick="app.navigate('category-view', '${c}')">
                <div style="font-size:32px; margin-bottom:10px;">📦</div>
                <div style="text-transform: uppercase; font-weight:bold;">${c.replace('-', ' ')}</div>
              </div>
            `).join('')}
          </div>
        `;

      case 'category-view':
        const catFiltered = posts.filter(p => p.category === param);
        return `
          <div class="section-title">Categoria: ${param.toUpperCase()}</div>
          <div class="grid-cards">
            ${catFiltered.length ? catFiltered.map(p => this.createCardHtml(p)).join('') : '<p>Nenhum ficheiro nesta categoria.</p>'}
          </div>
        `;

      case 'search-results':
        const filtered = posts.filter(p => 
          p.title.toLowerCase().includes(this.searchQuery) ||
          p.category.toLowerCase().includes(this.searchQuery) ||
          p.author.toLowerCase().includes(this.searchQuery) ||
          p.type.toLowerCase().includes(this.searchQuery)
        );
        return `
          <div class="section-title">🔍 Resultados da Pesquisa para: "${this.searchQuery}"</div>
          <div class="grid-cards">
            ${filtered.length ? filtered.map(p => this.createCardHtml(p)).join('') : '<p>Nenhum resultado encontrado.</p>'}
          </div>
        `;

      case 'favorites':
        if(!currentUser) return `<p>Faça login para ver os seus favoritos.</p>`;
        const favs = DB.get(`favs_${currentUser.id}`, []);
        const favPosts = posts.filter(p => favs.includes(p.id));
        return `
          <div class="section-title">⭐ Meus Favoritos</div>
          <div class="grid-cards">
            ${favPosts.length ? favPosts.map(p => this.createCardHtml(p)).join('') : '<p>Nenhum item guardado nos favoritos.</p>'}
          </div>
        `;

      case 'history':
        if(!currentUser) return `<p>Faça login para ver o seu histórico.</p>`;
        const histIds = DB.get(`history_${currentUser.id}`, []);
        const histPosts = posts.filter(p => histIds.includes(p.id));
        return `
          <div class="section-title">📜 Histórico de Downloads</div>
          <div class="grid-cards">
            ${histPosts.length ? histPosts.map(p => this.createCardHtml(p)).join('') : '<p>Ainda não efetuou downloads.</p>'}
          </div>
        `;

      case 'feedback':
        return this.renderFeedbackPage();

      case 'profile':
        return this.renderProfilePage();

      case 'settings':
        return `
          <div class="section-title">⚙️ Definições da Conta</div>
          <div style="max-width:500px; background:var(--bg-card); padding:24px; border-radius:12px; border:1px solid var(--border-color)">
            <div class="form-group">
              <label>Alterar Palavra-passe</label>
              <input type="password" id="settings-new-pass" class="form-control" placeholder="Nova Palavra-passe">
            </div>
            <button class="btn-primary" onclick="actions.updatePassword()">Atualizar Palavra-passe</button>
          </div>
        `;

      case 'notifications':
        const notifs = DB.get('notifications');
        return `
          <div class="section-title">🔔 Notificações da Plataforma</div>
          <div>
            ${notifs.map(n => `
              <div class="comment-item">
                <p style="font-size:15px;">${n.text}</p>
                <span style="font-size:11px; color:var(--text-muted);">${n.date}</span>
              </div>
            `).join('')}
          </div>
        `;

      case 'admin':
        return this.renderAdminDashboard();

      case 'about':
        return `<div class="section-title">Sobre Nós</div><p>Mídia Hustler Premium - A melhor infraestrutura de partilha de dados em 2026.</p>`;
      case 'privacy':
        return `<div class="section-title">Política de Privacidade</div><p>Os seus dados locais estão protegidos via sandbox do cliente.</p>`;
      case 'terms':
        return `<div class="section-title">Termos de Utilização</div><p>Uso justo para download de ficheiros de alta capacidade.</p>`;

      default:
        return `<h2>Página não encontrada</h2>`;
    }
  },

  createCardHtml(p) {
    let typeEmoji = '📁';
    if(p.category === 'musicas') typeEmoji = '🎵';
    if(p.category === 'videos' || p.category === 'filmes') typeEmoji = '🎬';
    if(p.category.includes('jogo')) typeEmoji = '🎮';
    if(p.category === 'apk') typeEmoji = '🤖';

    return `
      <div class="post-card">
        <div class="post-thumb">
          ${typeEmoji}
          ${p.isPinned ? `<span class="pinned-badge">FIXADO</span>` : ''}
        </div>
        <div class="post-info">
          <div>
            <div class="post-title">${p.title}</div>
            <div class="post-meta">Por ${p.author} • ${p.size} • ${p.type}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--text-muted)">
              <span>👁️ ${p.views}</span>
              <span>👍 ${p.likes}</span>
              <span>📥 ${p.downloads}</span>
            </div>
            <button class="btn-primary" onclick="ui.openDetailsModal('${p.id}')">Aceder Hub</button>
          </div>
        </div>
      </div>
    `;
  },

  renderFeedbackPage() {
    const feeds = DB.get('feedbacks');
    return `
      <div class="section-title">💬 Canal de Feedback e Avaliação</div>
      <div style="grid-template-columns: 1fr; display:grid; gap:24px;">
        <div style="background:var(--bg-card); padding:24px; border-radius:12px; border:1px solid var(--border-color);">
          <h3>Deixe a sua Avaliação</h3>
          <div class="form-group" style="margin-top:12px;">
            <label>Classificação (1 a 5 Estrelas)</label>
            <select id="feed-stars" class="form-control" style="width:120px;">
              <option value="5">⭐⭐⭐⭐⭐</option>
              <option value="4">⭐⭐⭐⭐</option>
              <option value="3">⭐⭐⭐</option>
              <option value="2">⭐⭐</option>
              <option value="1">⭐</option>
            </select>
          </div>
          <div class="form-group">
            <label>Mensagem</label>
            <textarea id="feed-msg" class="form-control" placeholder="Escreva o seu comentário..."></textarea>
          </div>
          <button class="btn-primary" onclick="actions.submitFeedback()">Submeter Avaliação</button>
        </div>
        <div>
          <h3>Avaliações da Comunidade</h3>
          <div style="margin-top:12px;">
            ${feeds.map(f => `
              <div class="feedback-card">
                <div style="display:flex; justify-content:between; align-items:center;">
                  <strong>👤 ${f.user}</strong>
                  <span style="color:gold; margin-left:10px;">${'⭐'.repeat(f.stars)}</span>
                </div>
                <p style="margin:10px 0;">${f.comment}</p>
                <button style="background:none; border:none; color:var(--accent); cursor:pointer;" onclick="actions.likeFeedback('${f.id}')">👍 Gostei (${f.likes})</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderProfilePage() {
    if (!currentUser) return `<p>Por favor, faça autenticação para gerir o seu perfil.</p>`;
    return `
      <div class="section-title">👤 Perfil do Utilizador</div>
      <div style="background:var(--bg-card); padding:32px; border-radius:16px; border:1px solid var(--border-color); max-width:600px;">
        <div style="text-align:center; margin-bottom:24px;">
          <div style="font-size:64px;" id="profile-avatar-display">${currentUser.avatar || '👤'}</div>
          <h2 style="margin-top:10px;">${currentUser.username}</h2>
          <p style="color:var(--text-muted)">E-mail: ${currentUser.email}</p>
        </div>
        <div class="form-group">
          <label>Alterar Avatar (Emoji)</label>
          <input type="text" id="profile-avatar-input" class="form-control" value="${currentUser.avatar || '👤'}">
        </div>
        <button class="btn-primary" onclick="actions.saveProfile()">Guardar Alterações</button>
      </div>
    `;
  },

  renderAdminDashboard() {
    const users = DB.get('users');
    return `
      <div class="section-title">🛠️ Painel Administrativo Central</div>
      <div class="grid-cards" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));">
        <div class="post-card" style="padding:20px; text-align:center;">
          <h3 id="stat-posts">0</h3><p style="color:var(--text-muted)">Publicações</p>
        </div>
        <div class="post-card" style="padding:20px; text-align:center;">
          <h3 id="stat-users">0</h3><p style="color:var(--text-muted)">Utilizadores</p>
        </div>
        <div class="post-card" style="padding:20px; text-align:center;">
          <h3 id="stat-downloads">0</h3><p style="color:var(--text-muted)">Downloads Totais</p>
        </div>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:32px; margin-top:32px;">
        <div style="background:var(--bg-card); padding:24px; border-radius:12px; border:1px solid var(--border-color)">
          <h3>Formulário de Carregamento de Ficheiros (Até 8 GB)</h3>
          <div class="form-group" style="margin-top:16px;">
            <label>Título da Publicação</label>
            <input type="text" id="adm-title" class="form-control">
          </div>
          <div class="form-group">
            <label>Categoria</label>
            <select id="adm-cat" class="form-control">
              <option value="musicas">Músicas</option>
              <option value="videos">Vídeos</option>
              <option value="filmes">Filmes</option>
              <option value="apk">APK</option>
              <option value="jogos-psp">Jogos PSP (.ISO/.CSO)</option>
              <option value="jogos-android">Jogos Android</option>
              <option value="documentos">Documentos / PDF</option>
              <option value="zip">ZIP / RAR</option>
            </select>
          </div>
          <div class="form-group">
            <label>Extensão / Tipo</label>
            <input type="text" id="adm-type" class="form-control" placeholder="Ex: APK, ISO, MP3, ZIP">
          </div>
          <div class="form-group">
            <label>Tamanho do Ficheiro simulado</label>
            <input type="text" id="adm-size" class="form-control" placeholder="Ex: 450 MB, 2.4 GB">
          </div>
          <div class="form-group">
            <label>Descrição</label>
            <textarea id="adm-desc" class="form-control"></textarea>
          </div>
          <div style="display:flex; gap:16px; margin-bottom:16px;">
            <label><input type="checkbox" id="adm-pin"> Fixar Publicação</label>
            <label><input type="checkbox" id="adm-feat"> Destacar</label>
          </div>
          <button class="btn-primary" style="width:100%" onclick="actions.createPost()">Publicar Ficheiro na Plataforma</button>
        </div>

        <div style="background:var(--bg-card); padding:24px; border-radius:12px; border:1px solid var(--border-color)">
          <h3>Gestão de Utilizadores e Alertas</h3>
          <div class="form-group" style="margin-top:16px;">
            <label>Enviar Notificação Global</label>
            <input type="text" id="adm-notif-text" class="form-control" placeholder="Escreva o aviso aos utilizadores...">
            <button class="btn-primary" style="margin-top:8px;" onclick="actions.sendGlobalNotification()">Disparar Notificação</button>
          </div>
          <h4>Lista de Registados</h4>
          <div style="max-height:200px; overflow-y:auto; margin-top:12px;" id="admin-users-list">
            <!-- Injetado dinamicamente -->
          </div>
        </div>
      </div>
    `;
  },

  loadAdminStats() {
    const posts = DB.get('posts');
    const users = DB.get('users');
    
    document.getElementById('stat-posts').innerText = posts.length;
    document.getElementById('stat-users').innerText = users.length;
    document.getElementById('stat-downloads').innerText = posts.reduce((acc, p) => acc + p.downloads, 0);

    const userListContainer = document.getElementById('admin-users-list');
    if(userListContainer) {
      userListContainer.innerHTML = users.map(u => `
        <div style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid var(--border-color)">
          <span>👤 ${u.username} (${u.role})</span>
          <button class="btn-primary" style="background:var(--danger); padding:4px 8px; font-size:12px;" onclick="actions.toggleBlockUser('${u.id}')">
            ${u.blocked ? 'Desbloquear' : 'Bloquear'}
          </button>
        </div>
      `).join('');
    }
  }
};

// --- INTERFACE DE UTILIZADOR (Modais e Interações) ---
const ui = {
  openModal(htmlContent) {
    document.getElementById('modal-content').innerHTML = htmlContent;
    document.getElementById('global-modal').style.display = 'flex';
  },
  closeModal() {
    document.getElementById('global-modal').style.display = 'none';
  },
  toast(msg) {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.style = "background:var(--accent); color:white; padding:12px 24px; margin-top:8px; border-radius:6px; box-shadow:0 4px 12px rgba(0,0,0,0.3); animation: fadeIn 0.2s ease;";
    t.innerText = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  },

  openLoginModal() {
    this.openModal(`
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
        <div>
          <h3>Aceder à Conta</h3>
          <div class="form-group" style="margin-top:12px;"><label>Username</label><input type="text" id="l-user" class="form-control"></div>
          <div class="form-group"><label>Palavra-passe</label><input type="password" id="l-pass" class="form-control"></div>
          <button class="btn-primary" onclick="actions.login()">Entrar</button>
        </div>
        <div style="border-left:1px solid var(--border-color); padding-left:24px;">
          <h3>Criar Conta Gratuita</h3>
          <div class="form-group" style="margin-top:12px;"><label>Novo Username</label><input type="text" id="r-user" class="form-control"></div>
          <div class="form-group"><label>E-mail</label><input type="email" id="r-email" class="form-control"></div>
          <div class="form-group"><label>Palavra-passe</label><input type="password" id="r-pass" class="form-control"></div>
          <button class="btn-primary" onclick="actions.register()">Registar</button>
        </div>
      </div>
    `);
  },

  openDetailsModal(id) {
    let posts = DB.get('posts');
    let p = posts.find(item => item.id === id);
    if(!p) return;

    p.views++;
    DB.set('posts', posts);

    this.openModal(`
      <h2>${p.title}</h2>
      <p style="color:var(--text-muted); margin-bottom:16px;">Categoria: ${p.category.toUpperCase()} | Formato: ${p.type} | Tamanho: ${p.size}</p>
      <div style="background:var(--bg-main); padding:16px; border-radius:8px; margin-bottom:20px;">
        <h4>Descrição do Ficheiro</h4>
        <p>${p.desc || 'Sem descrição adicional.'}</p>
      </div>

      <div style="display:flex; gap:12px; margin-bottom:24px; flex-wrap:wrap;">
        <button class="btn-primary" onclick="actions.downloadFile('${p.id}')">📥 Baixar Ficheiro</button>
        <button class="btn-primary" style="background:#334155" onclick="actions.likePost('${p.id}')">👍 Gostar (${p.likes})</button>
        <button class="btn-primary" style="background:#334155" onclick="actions.favPost('${p.id}')">⭐ Favorito</button>
        <button class="btn-primary" style="background:#334155" onclick="actions.sharePost('${p.id}')">🔗 Partilhar</button>
      </div>

      <h3>Comentários da Comunidade</h3>
      <div id="modal-comments-zone" style="margin-top:12px; max-height:200px; overflow-y:auto;">
        ${p.comments && p.comments.length ? p.comments.map(c => `
          <div class="comment-item">
            <strong>${c.user}</strong> <span style="font-size:11px; color:var(--text-muted)">${c.date}</span>
            <p style="margin-top:6px;">${c.text}</p>
          </div>
        `).join('') : '<p style="color:var(--text-muted)">Seja o primeiro a comentar!</p>'}
      </div>
      
      <div style="display:flex; gap:8px; margin-top:12px;">
        <input type="text" id="new-comment-input" class="form-control" placeholder="Adicione um comentário público...">
        <button class="btn-primary" onclick="actions.addComment('${p.id}')">Enviar</button>
      </div>
    `);
  }
};

// --- AÇÕES DO UTILIZADOR E PROCESSAMENTO DE DADOS ---
const actions = {
  login() {
    const u = document.getElementById('l-user').value;
    const p = document.getElementById('l-pass').value;
    const users = DB.get('users');
    const user = users.find(x => x.username === u && x.password === p);

    if(user) {
      if(user.blocked) { alert("Esta conta encontra-se bloqueada."); return; }
      sessionStorage.setItem('hustler_session', JSON.stringify(user));
      currentUser = user;
      app.updateUserBar();
      ui.closeModal();
      ui.toast(`Bem-vindo de volta, ${user.username}!`);
      app.navigate('home');
    } else {
      alert("Credenciais incorretas.");
    }
  },

  register() {
    const u = document.getElementById('r-user').value;
    const e = document.getElementById('r-email').value;
    const p = document.getElementById('r-pass').value;
    
    if(!u || !e || !p) return alert("Preencha os campos.");
    let users = DB.get('users');
    
    if(users.some(x => x.username === u)) return alert("Nome de utilizador indisponível.");

    const newUser = { id: 'u_' + Date.now(), username: u, email: e, password: p, role: 'user', level: 1, points: 10, avatar: '👤', blocked: false };
    users.push(newUser);
    DB.set('users', users);
    
    sessionStorage.setItem('hustler_session', JSON.stringify(newUser));
    currentUser = newUser;
    app.updateUserBar();
    ui.closeModal();
    ui.toast("Conta registada com sucesso!");
    app.navigate('home');
  },

  createPost() {
    const title = document.getElementById('adm-title').value;
    const category = document.getElementById('adm-cat').value;
    const type = document.getElementById('adm-type').value;
    const size = document.getElementById('adm-size').value;
    const desc = document.getElementById('adm-desc').value;
    const isPinned = document.getElementById('adm-pin').checked;
    const isFeatured = document.getElementById('adm-feat').checked;

    if(!title || !size) return alert("Por favor introduza o título e o tamanho do ficheiro.");

    let posts = DB.get('posts');
    const newPost = {
      id: 'p_' + Date.now(),
      title, category, type, size, desc, isPinned, isFeatured,
      author: currentUser ? currentUser.username : 'Admin',
      downloads: 0, likes: 0, views: 0,
      date: new Date().toISOString().split('T')[0],
      comments: []
    };

    posts.unshift(newPost);
    DB.set('posts', posts);
    ui.toast("Ficheiro carregado no sistema!");
    app.navigate('admin');
  },

  downloadFile(id) {
    let posts = DB.get('posts');
    let p = posts.find(item => item.id === id);
    if(p) {
      p.downloads++;
      DB.set('posts', posts);
      
      if(currentUser) {
        let history = DB.get(`history_${currentUser.id}`, []);
        if(!history.includes(id)) history.push(id);
        DB.set(`history_${currentUser.id}`, history);

        // Atribuir pontos por atividade de download
        let users = DB.get('users');
        let uIdx = users.findIndex(u => u.id === currentUser.id);
        if(uIdx !== -1) {
          users[uIdx].points += 5;
          if(users[uIdx].points >= users[uIdx].level * 100) {
            users[uIdx].level++;
            ui.toast(`Subiu de Nível! Agora é Nível ${users[uIdx].level}`);
          }
          DB.set('users', users);
          currentUser = users[uIdx];
          sessionStorage.setItem('hustler_session', JSON.stringify(currentUser));
          app.updateUserBar();
        }
      }
      
      ui.toast("O seu download foi iniciado via túnel de alta velocidade.");
      ui.closeModal();
      app.navigate(app.currentPage);
    }
  },

  likePost(id) {
    let posts = DB.get('posts');
    let p = posts.find(item => item.id === id);
    if(p) { p.likes++; DB.set('posts', posts); ui.toast("Gosto adicionado!"); ui.closeModal(); app.navigate(app.currentPage); }
  },

  favPost(id) {
    if(!currentUser) return alert("Inicie sessão para guardar nos favoritos.");
    let favs = DB.get(`favs_${currentUser.id}`, []);
    if(!favs.includes(id)) {
      favs.push(id);
      DB.set(`favs_${currentUser.id}`, favs);
      ui.toast("Guardado nos favoritos.");
    } else {
      ui.toast("Já se encontra nos favoritos.");
    }
  },

  sharePost(id) {
    const dummyUrl = window.location.href + "?file=" + id;
    navigator.clipboard.writeText(dummyUrl).then(() => {
      ui.toast("Link direto copiado para a Área de Transferência!");
    });
  },

  addComment(id) {
    const text = document.getElementById('new-comment-input').value;
    if(!text) return;
    let posts = DB.get('posts');
    let pIdx = posts.findIndex(item => item.id === id);
    if(pIdx !== -1) {
      posts[pIdx].comments.push({
        user: currentUser ? currentUser.username : 'Anónimo',
        text: text,
        date: new Date().toLocaleDateString()
      });
      DB.set('posts', posts);
      ui.toast("Comentário publicado.");
      ui.closeModal();
    }
  },

  submitFeedback() {
    const stars = parseInt(document.getElementById('feed-stars').value);
    const comment = document.getElementById('feed-msg').value;
    if(!comment) return;

    let feeds = DB.get('feedbacks');
    feeds.unshift({
      id: 'f_' + Date.now(),
      user: currentUser ? currentUser.username : 'Visitante',
      stars, comment, likes: 0, replies: []
    });
    DB.set('feedbacks', feeds);
    ui.toast("Obrigado pelo seu feedback!");
    app.navigate('feedback');
  },

  sendGlobalNotification() {
    const text = document.getElementById('adm-notif-text').value;
    if(!text) return;
    let notifs = DB.get('notifications');
    notifs.unshift({ id: 'n_' + Date.now(), text, date: new Date().toLocaleDateString() });
    DB.set('notifications', notifs);
    app.refreshNotificationCount();
    ui.toast("Alerta enviado para todos os ecrãs.");
    document.getElementById('adm-notif-text').value = '';
  },

  toggleBlockUser(userId) {
    let users = DB.get('users');
    let idx = users.findIndex(u => u.id === userId);
    if(idx !== -1) {
      users[idx].blocked = !users[idx].blocked;
      DB.set('users', users);
      ui.toast("Estado do utilizador atualizado.");
      app.loadAdminStats();
    }
  },

  saveProfile() {
    const avatar = document.getElementById('profile-avatar-input').value;
    let users = DB.get('users');
    let idx = users.findIndex(u => u.id === currentUser.id);
    if(idx !== -1) {
      users[idx].avatar = avatar;
      DB.set('users', users);
      currentUser = users[idx];
      sessionStorage.setItem('hustler_session', JSON.stringify(currentUser));
      app.updateUserBar();
      ui.toast("Perfil guardado.");
      app.navigate('profile');
    }
  },

  updatePassword() {
    const pass = document.getElementById('settings-new-pass').value;
    if(!pass) return alert("Introduza a nova password.");
    let users = DB.get('users');
    let idx = users.findIndex(u => u.id === currentUser.id);
    if(idx !== -1) {
      users[idx].password = pass;
      DB.set('users', users);
      ui.toast("Palavra-passe alterada.");
    }
  }
};

// Inicialização Global
window.onload = () => app.init();