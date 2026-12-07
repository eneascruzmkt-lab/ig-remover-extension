(function() {
  if (document.getElementById('ig-remover-panel')) return;

  const STORAGE_KEY = 'igr_history';
  const PENDING_KEY = 'igr_pending';

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { removed: [], failed: [] }; }
    catch { return { removed: [], failed: [] }; }
  }
  function saveHistory(h) { localStorage.setItem(STORAGE_KEY, JSON.stringify(h)); }
  function savePending(d) { localStorage.setItem(PENDING_KEY, JSON.stringify(d)); }
  function loadPending() { try { return JSON.parse(localStorage.getItem(PENDING_KEY)); } catch { return null; } }
  function clearPending() { localStorage.removeItem(PENDING_KEY); }

  const panel = document.createElement('div');
  panel.id = 'ig-remover-panel';
  panel.innerHTML = `
    <div style="position:fixed;top:10px;right:10px;z-index:99999;background:#1a1a2e;color:#fff;
      border-radius:12px;padding:16px;width:320px;font-family:Arial,sans-serif;font-size:13px;
      box-shadow:0 4px 20px rgba(0,0,0,0.5);" id="igr-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <b style="font-size:15px;">IG Remover</b>
        <div style="display:flex;gap:8px;align-items:center;">
          <span id="igr-help" style="cursor:pointer;font-size:16px;color:#ff0;font-weight:bold;" title="Avisos">!</span>
          <span id="igr-toggle" style="cursor:pointer;font-size:18px;">_</span>
        </div>
      </div>
      <div id="igr-help-box" style="display:none;background:#2a2a4e;border-radius:8px;padding:10px;margin-bottom:8px;font-size:11px;color:#ccc;line-height:1.5;">
        <b style="color:#ff0;">Avisos importantes:</b><br>
        ⚠ Abra o Instagram numa <b>janela separada</b> do Chrome (Ctrl+N).<br>
        ⚠ Nao navegue pra outro site na aba do Instagram.<br>
        ⚠ Nao feche o modal de \"Seguindo\".<br>
        ⚠ O historico fica no navegador (localStorage). Se limpar dados do Chrome, o historico some.<br>
        ⚠ Antes de trocar de PC ou limpar dados, clique em \"Exportar historico\".<br>
        ⚠ Recomendado: max 100 por sessao pra evitar block do Instagram.
      </div>
      <div id="igr-body">
        <div id="igr-stats" style="margin-bottom:8px;font-size:11px;color:#8f8;"></div>
        <textarea id="igr-users" placeholder="Usernames (um por linha, sem @). Já removidos serão pulados."
          style="width:100%;height:100px;border-radius:6px;border:1px solid #333;background:#0f0f23;
          color:#fff;padding:6px;font-size:12px;resize:vertical;box-sizing:border-box;"></textarea>
        <div style="display:flex;gap:8px;margin:8px 0;align-items:center;">
          <label style="flex:1;">Min (s):</label>
          <input id="igr-min" type="number" value="2" min="1" style="width:45px;text-align:center;background:#0f0f23;color:#fff;border:1px solid #333;border-radius:4px;">
          <label style="flex:1;">Max (s):</label>
          <input id="igr-max" type="number" value="5" min="1" style="width:45px;text-align:center;background:#0f0f23;color:#fff;border:1px solid #333;border-radius:4px;">
        </div>
        <button id="igr-start" style="width:100%;padding:8px;border:none;border-radius:6px;
          background:#e1306c;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;">
          Iniciar Unfollow (lista)</button>
        <button id="igr-all" style="width:100%;padding:8px;border:none;border-radius:6px;
          background:#8b0000;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;margin-top:4px;">
          Remover TODOS os seguindo</button>
        <button id="igr-stop" style="width:100%;padding:8px;border:none;border-radius:6px;
          background:#333;color:#fff;font-weight:bold;font-size:14px;cursor:pointer;margin-top:4px;display:none;">
          Parar</button>
        <div style="display:flex;gap:4px;margin-top:6px;">
          <button id="igr-export" style="flex:1;padding:6px;border:none;border-radius:6px;
            background:#2a2a4e;color:#aaa;font-size:11px;cursor:pointer;">
            Exportar historico</button>
          <button id="igr-clear" style="flex:1;padding:6px;border:none;border-radius:6px;
            background:#2a2a4e;color:#aaa;font-size:11px;cursor:pointer;">
            Limpar historico</button>
        </div>
        <div id="igr-log" style="margin-top:8px;max-height:150px;overflow-y:auto;font-size:11px;
          color:#aaa;white-space:pre-wrap;"></div>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  const logEl = document.getElementById('igr-log');
  const startBtn = document.getElementById('igr-start');
  const allBtn = document.getElementById('igr-all');
  const stopBtn = document.getElementById('igr-stop');
  const statsEl = document.getElementById('igr-stats');
  let stopped = false;

  function updateStats() {
    const h = loadHistory();
    statsEl.textContent = `Removidos: ${h.removed.length} | Falhas: ${h.failed.length}`;
  }
  updateStats();

  const savedList = localStorage.getItem('igr_original_list');
  if (savedList) document.getElementById('igr-users').value = savedList;

  function log(msg) {
    console.log('[IG Remover] ' + msg);
    logEl.textContent += msg + '\n';
    logEl.scrollTop = logEl.scrollHeight;
  }

  document.getElementById('igr-help').addEventListener('click', () => {
    const box = document.getElementById('igr-help-box');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('igr-toggle').addEventListener('click', function() {
    const body = document.getElementById('igr-body');
    const helpBox = document.getElementById('igr-help-box');
    body.style.display = body.style.display === 'none' ? 'block' : 'none';
    if (body.style.display === 'none') helpBox.style.display = 'none';
    this.textContent = body.style.display === 'none' ? '□' : '_';
  });

  document.getElementById('igr-export').addEventListener('click', () => {
    const h = loadHistory();
    const lines = ['=== REMOVIDOS (' + h.removed.length + ') ==='];
    for (const r of h.removed) lines.push(`${r.user} | ${r.date}`);
    lines.push('', '=== FALHAS (' + h.failed.length + ') ===');
    for (const f of h.failed) lines.push(`${f.user} | ${f.reason} | ${f.date}`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ig-remover-historico.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById('igr-clear').addEventListener('click', () => {
    if (confirm('Limpar todo o historico de removidos e falhas?')) {
      saveHistory({ removed: [], failed: [] });
      updateStats();
      log('Historico limpo.');
    }
  });

  function sleep(ms) {
    return new Promise(r => {
      if (document.hidden) ms = Math.max(ms, 1500);
      setTimeout(r, ms);
    });
  }
  function isBackground() { return document.hidden; }

  function getFollowingDialog() {
    const dialogs = document.querySelectorAll('div[role="dialog"]');
    for (const d of dialogs) {
      const h = d.querySelector('h1, h2');
      if (h) {
        const txt = (h.innerText || '').toLowerCase();
        if (txt.includes('seguindo') || txt.includes('following')) return d;
      }
      const spans = d.querySelectorAll('span');
      for (const s of spans) {
        const txt = (s.innerText || '').toLowerCase();
        if (txt === 'seguindo' || txt === 'following') return d;
      }
    }
    return dialogs.length > 0 ? dialogs[dialogs.length - 1] : null;
  }

  function getScrollableInDialog(dialog) {
    const candidates = dialog.querySelectorAll('div');
    let best = null;
    let bestHeight = 0;
    for (const el of candidates) {
      const s = getComputedStyle(el);
      if ((s.overflowY === 'auto' || s.overflowY === 'scroll' || s.overflow === 'auto' || s.overflow === 'scroll')
          && el.scrollHeight > el.clientHeight + 10 && el.scrollHeight > bestHeight) {
        best = el;
        bestHeight = el.scrollHeight;
      }
    }
    return best || dialog;
  }

  async function openFollowingDialog() {
    let dialog = getFollowingDialog();
    if (dialog) return dialog;

    log('Abrindo modal de Seguindo...');
    const followingLink = [...document.querySelectorAll('a[href]')].find(a => {
      const href = a.getAttribute('href') || '';
      return href.includes('/following');
    });
    if (followingLink) {
      followingLink.click();
    } else {
      const spans = document.querySelectorAll('span, a');
      for (const el of spans) {
        const txt = (el.innerText || '').toLowerCase();
        if (txt.includes('seguindo') || txt.includes('following')) {
          const clickable = el.closest('a') || el.closest('[role="link"]') || el;
          clickable.click();
          break;
        }
      }
    }
    for (let i = 0; i < 15; i++) {
      await sleep(1000);
      dialog = getFollowingDialog();
      if (dialog) return dialog;
    }
    return null;
  }

  function getVisibleUsers(container) {
    const users = [];
    const links = container.querySelectorAll('a[href]');
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([a-zA-Z0-9._]+)\/$/); 
      if (match) {
        const username = match[1].toLowerCase();
        if (!['explore', 'reels', 'stories', 'direct', 'accounts', 'p'].includes(username)) {
          users.push({ username, element: link });
        }
      }
    }
    return users;
  }

  function findFollowingBtn(rowEl) {
    let parent = rowEl;
    for (let i = 0; i < 15; i++) {
      if (!parent.parentElement) break;
      parent = parent.parentElement;
      const buttons = parent.querySelectorAll('button');
      for (const btn of buttons) {
        const txt = (btn.innerText || '').trim().toLowerCase();
        if (txt === 'seguindo' || txt === 'following' || txt === 'requested' || txt === 'solicitado') return btn;
      }
      const divBtns = parent.querySelectorAll('div[role="button"]');
      for (const btn of divBtns) {
        const txt = (btn.innerText || '').trim().toLowerCase();
        if (txt === 'seguindo' || txt === 'following') return btn;
      }
    }
    return null;
  }

  async function clickConfirmUnfollow() {
    for (let attempt = 0; attempt < 10; attempt++) {
      await sleep(300);
      for (const btn of document.querySelectorAll('button')) {
        const txt = (btn.innerText || '').trim().toLowerCase();
        if (txt === 'deixar de seguir' || txt === 'unfollow') { btn.click(); return true; }
      }
      for (const btn of document.querySelectorAll('div[role="button"]')) {
        const txt = (btn.innerText || '').trim().toLowerCase();
        if (txt === 'deixar de seguir' || txt === 'unfollow') { btn.click(); return true; }
      }
    }
    return false;
  }

  function setRunning(running) {
    startBtn.style.display = running ? 'none' : 'block';
    allBtn.style.display = running ? 'none' : 'block';
    stopBtn.style.display = running ? 'block' : 'none';
  }

  async function processUser(element, username, targetSet, mode, stats) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(400);

    const btn = findFollowingBtn(element);
    if (!btn) {
      log(`Botao nao achado: ${username}`);
      const h = loadHistory();
      h.failed.push({ user: username, reason: 'botao nao encontrado', date: stats.now() });
      saveHistory(h);
      updateStats();
      if (mode === 'list') targetSet.delete(username);
      return false;
    }

    btn.click();
    await sleep(400);

    const ok = await clickConfirmUnfollow();
    if (ok) {
      stats.removed++;
      if (mode === 'list') targetSet.delete(username);
      const remaining = mode === 'list' ? ` (faltam ${targetSet.size})` : '';
      log(`#${stats.removed} Unfollow: ${username}${remaining}`);
      const h = loadHistory();
      h.removed.push({ user: username, date: stats.now() });
      saveHistory(h);
      updateStats();
      return true;
    } else {
      log(`Confirmacao falhou: ${username}`);
      const h = loadHistory();
      h.failed.push({ user: username, reason: 'confirmacao falhou', date: stats.now() });
      saveHistory(h);
      updateStats();
      if (mode === 'list') targetSet.delete(username);
      return false;
    }
  }

  async function runUnfollow(targetSet, mode) {
    stopped = false;
    setRunning(true);
    logEl.textContent = '';

    const dialog = await openFollowingDialog();
    if (!dialog) {
      log('ERRO: Nao conseguiu abrir a lista de \"Seguindo\". Abre o perfil e tenta de novo.');
      setRunning(false);
      return;
    }
    log('Dialog encontrado. Scrollando a lista...');

    const container = getScrollableInDialog(dialog);
    container.scrollTop = 0;
    await sleep(500);

    const delayMin = Math.max(1, parseInt(document.getElementById('igr-min').value) || 2);
    const delayMax = Math.max(delayMin, parseInt(document.getElementById('igr-max').value) || 5);
    const stats = { removed: 0, now: () => new Date().toLocaleString('pt-BR') };
    let noNewCount = 0;
    const processed = new Set();

    while (!stopped) {
      if (mode === 'list' && targetSet.size === 0) break;

      const visible = getVisibleUsers(container);
      let foundAny = false;

      for (const { username, element } of visible) {
        if (stopped) break;
        if (processed.has(username)) continue;
        processed.add(username);

        if (mode === 'list' && !targetSet.has(username)) continue;

        foundAny = true;
        noNewCount = 0;

        await processUser(element, username, targetSet, mode, stats);

        const delay = (Math.random() * (delayMax - delayMin) + delayMin) * 1000;
        await sleep(delay);
      }

      if (stopped || (mode === 'list' && targetSet.size === 0)) break;

      const prevScroll = container.scrollTop;
      container.scrollTop += 300;
      await sleep(isBackground() ? 2000 : 800);

      if (container.scrollTop === prevScroll) {
        if (isBackground()) {
          await sleep(2000);
          container.scrollTop += 500;
          await sleep(2000);
          if (container.scrollTop === prevScroll) noNewCount += 3;
        } else {
          noNewCount += 3;
        }
      } else if (!foundAny) {
        noNewCount++;
      }

      if (noNewCount >= 50) {
        if (mode === 'list' && targetSet.size > 0 && !stopped) {
          log(`Fim da lista visivel. Faltam ${targetSet.size}. Recarregando...`);
          savePending({ users: [...targetSet], mode, delayMin, delayMax });
          await sleep(1500);
          location.reload();
          return;
        }
        if (mode === 'all' && !stopped && stats.removed > 0) {
          log(`Rodada: ${stats.removed} removidos. Recarregando...`);
          savePending({ users: [], mode: 'all', delayMin, delayMax });
          await sleep(1500);
          location.reload();
          return;
        }
        log('Fim da lista.');
        break;
      }
    }

    if (mode === 'list' && targetSet.size > 0 && !stopped) {
      log(`\n${targetSet.size} nao encontrados na lista:`);
      for (const u of targetSet) {
        log(`  ${u}`);
        const h = loadHistory();
        h.failed.push({ user: u, reason: 'nao apareceu na lista', date: stats.now() });
        saveHistory(h);
      }
      updateStats();
    }

    clearPending();
    log(`\nConcluido! Removidos nesta sessao: ${stats.removed}`);
    setRunning(false);
  }

  startBtn.addEventListener('click', async () => {
    const raw = document.getElementById('igr-users').value.trim();
    if (!raw) { log('Cole os usernames primeiro.'); return; }
    const allUsernames = raw.split('\n').map(u => u.trim().replace(/^@/, '').toLowerCase()).filter(Boolean);
    if (!allUsernames.length) { log('Lista vazia.'); return; }

    const doneSet = new Set(loadHistory().removed.map(r => r.user.toLowerCase()));
    const targetSet = new Set();
    for (const u of allUsernames) {
      if (!doneSet.has(u)) targetSet.add(u);
    }

    if (!targetSet.size) { log('Todos ja foram removidos!'); return; }
    log(`${targetSet.size} pendentes (${allUsernames.length - targetSet.size} ja removidos).`);
    localStorage.setItem('igr_original_list', raw);
    await runUnfollow(targetSet, 'list');
  });

  allBtn.addEventListener('click', async () => {
    if (!confirm('Tem certeza? Isso vai dar unfollow em TODOS que voce segue!')) return;
    log('Modo: remover TODOS os seguindo.');
    await runUnfollow(new Set(), 'all');
  });

  stopBtn.addEventListener('click', () => {
    stopped = true;
    clearPending();
    log('Parando...');
  });

  // Auto-resume after page reload
  async function autoResume() {
    const pending = loadPending();
    if (!pending) return;

    log('Retomando apos reload...');
    await sleep(3000);

    if (pending.mode === 'all') {
      log('Continuando modo \"Remover todos\"...');
      document.getElementById('igr-min').value = pending.delayMin || 2;
      document.getElementById('igr-max').value = pending.delayMax || 5;
      clearPending();
      await runUnfollow(new Set(), 'all');
    } else {
      const doneSet = new Set(loadHistory().removed.map(r => r.user.toLowerCase()));
      const targetSet = new Set();
      for (const u of pending.users) {
        if (!doneSet.has(u.toLowerCase())) targetSet.add(u.toLowerCase());
      }
      if (targetSet.size === 0) {
        log('Todos ja foram removidos!');
        clearPending();
        return;
      }
      log(`${targetSet.size} pendentes restantes.`);
      document.getElementById('igr-min').value = pending.delayMin || 2;
      document.getElementById('igr-max').value = pending.delayMax || 5;
      clearPending();
      await runUnfollow(targetSet, 'list');
    }
  }

  setTimeout(() => autoResume(), 2000);
})();
