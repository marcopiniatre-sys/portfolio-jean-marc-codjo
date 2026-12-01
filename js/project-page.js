/* Contrôleur de la page dédiée d'étude de cas (projet.html) */
(() => {
  if (localStorage.getItem('jmc-theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  function renderDataBoardHtml(board) {
    if (!board) return '';
    if (board.type === 'matrix') {
      return `
        <div class="data-board">
          <div class="data-board-title">${board.title}</div>
          <div class="data-matrix-grid">
            ${board.columns.map((col) => `
              <div class="data-matrix-col tone-${col.tone || 'blue'}">
                <span class="data-matrix-badge">${col.badge}</span>
                <ul>${col.items.map((it) => `<li>${it}</li>`).join('')}</ul>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    if (board.type === 'budget-gantt') {
      return `
        <div class="data-board">
          <div class="data-board-title">${board.title}</div>
          <div class="data-split-grid">
            <div class="data-panel">
              <div class="data-subhead">Répartition Budgétaire (6 100 000 FCFA)</div>
              <div class="budget-bars">
                ${board.budget.map((b) => `
                  <div class="budget-row">
                    <div class="budget-meta">
                      <span>${b.label}</span>
                      <strong>${b.amount} <em>(${b.pct}%)</em></strong>
                    </div>
                    <div class="budget-track"><span class="budget-fill" style="width:${b.pct}%;"></span></div>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="data-panel">
              <div class="data-subhead">Macro-Planning Gantt (14 Semaines)</div>
              <div class="gantt-rows">
                ${board.gantt.map((g) => `
                  <div class="gantt-row">
                    <div class="gantt-meta"><span>${g.label}</span><strong>${g.period}</strong></div>
                    <div class="gantt-track">
                      <span class="gantt-bar" style="left:${g.start}%;width:${g.span}%;"></span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }
    if (board.type === 'kpi-cockpit') {
      return `
        <div class="data-board">
          <div class="data-board-title">${board.title}</div>
          <div class="cockpit-grid">
            ${board.gauges.map((g) => `
              <div class="cockpit-item">
                <div class="cockpit-head">
                  <span>${g.label}</span>
                  <strong>${g.value}</strong>
                </div>
                <div class="budget-track"><span class="budget-fill is-accent" style="width:${g.pct}%;"></span></div>
                <div class="cockpit-note">${g.note}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    if (board.type === 'specs') {
      return `
        <div class="data-board">
          <div class="data-board-title">${board.title}</div>
          <div class="specs-grid">
            ${board.specs.map((s) => `
              <div class="spec-row">
                <span class="spec-k">${s.k}</span>
                <span class="spec-v">${s.v}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    return '';
  }

  async function initProjectPage() {
    const root = document.getElementById('project-detail-root');
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    try {
      const res = await fetch('data/projects.json');
      const projects = await res.json();
      const idx = Math.max(0, projects.findIndex((p) => p.slug === slug));
      const project = projects[idx];
      const prev = idx > 0 ? projects[idx - 1] : null;
      const next = projects[(idx + 1) % projects.length];

      document.title = `${project.shortTitle} — Jean-Marc CODJO`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', project.excerpt);

      root.innerHTML = `
        <!-- Sommaire interactif du cycle projet -->
        <nav class="lifecycle-stepper is-compact" aria-label="Sommaire interactif du cycle projet" style="margin-bottom:24px;">
          ${projects.map((p) => `
            <a href="projet.html?slug=${encodeURIComponent(p.slug)}" class="lifecycle-step ${p.slug === project.slug ? 'is-active' : ''}">
              <span class="lifecycle-num">${p.number}</span>
              <span class="lifecycle-text">
                <strong>${p.phaseShort || p.shortTitle}</strong>
                <small>${p.shortTitle}</small>
              </span>
            </a>
          `).join('')}
        </nav>

        <div class="project-tags" style="margin-bottom:14px;">
          ${project.phaseLabel ? `<span class="phase-pill">${project.phaseLabel}</span>` : ''}
          ${project.tags.map((t) => `<span class="tag-pill">${t}</span>`).join('')}
        </div>
        <h1 class="section-title" style="margin-bottom:12px;">${project.title}</h1>
        <p style="color:var(--text-secondary);margin-bottom:22px;">
          <strong>Client / Cadre :</strong> ${project.client} · <strong>Période :</strong> ${project.date}
        </p>

        ${project.executiveProblem ? `
          <div class="exec-problem-box" style="margin-bottom:20px;">
            <div class="exec-problem-label">Problématique Direction / Enjeu financier résolu</div>
            <p>${project.executiveProblem}</p>
            ${project.narrativeBridge ? `<div class="exec-bridge"><strong>Fil conducteur stratégique :</strong> ${project.narrativeBridge}</div>` : ''}
          </div>
        ` : ''}

        ${project.codirSummary ? `
          <div class="codir-strip" style="margin-bottom:24px;" aria-label="Synthèse Codir en 30 secondes">
            <div class="codir-strip-title">Synthèse Codir (30 secondes)</div>
            <div class="codir-grid">
              ${project.codirSummary.map((c) => `
                <div class="codir-cell">
                  <span class="codir-badge">${c.label}</span>
                  <p>${c.text}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="modal-results-grid" style="margin-bottom:24px;">
          ${project.results.map((r) => `<div class="modal-result-box"><strong>${r.value}</strong><span>${r.label}</span></div>`).join('')}
        </div>

        ${renderDataBoardHtml(project.dataBoard)}

        <div class="detail-card" style="padding:16px;margin-top:24px;">
          <img src="${project.image}" alt="${project.imageAlt}" style="border-radius:16px;width:100%;">
        </div>

        <div class="detail-card">
          <h2 class="modal-section-h" style="margin-top:0;">1. Contexte &amp; objectifs</h2>
          <p>${project.context}</p>

          <h2 class="modal-section-h">2. Mon rôle</h2>
          <p>${project.role}</p>

          <h2 class="modal-section-h">3. Actions déployées</h2>
          <ul class="modal-list">
            ${project.actions.map((a) => `<li>${a}</li>`).join('')}
          </ul>

          <h2 class="modal-section-h">4. Outils &amp; méthodologies</h2>
          <div class="project-tags" style="margin-top:8px;">
            ${project.tools.map((t) => `<span class="project-kpi-chip">${t}</span>`).join('')}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;margin-top:24px;">
          <a href="${project.deliverableUrl}" ${project.externalLink ? 'target="_blank" rel="noopener noreferrer"' : 'download'} class="btn-pill btn-pill-green">
            <span>${project.deliverableLabel}</span>
            <span class="btn-circle">${project.externalLink ? '↗' : '↓'}</span>
          </a>

          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            ${prev ? `<a href="projet.html?slug=${encodeURIComponent(prev.slug)}" class="btn-pill btn-pill-outline">← Étape ${prev.number}</a>` : ''}
            <a href="projet.html?slug=${encodeURIComponent(next.slug)}" class="btn-pill btn-pill-amber">
              <span>Étape suivante : ${next.shortTitle}</span>
              <span class="btn-circle">→</span>
            </a>
          </div>
        </div>
      `;
    } catch (e) {
      root.innerHTML = `<p>Impossible de charger cette étude de cas. <a href="index.html">Retour à l'accueil</a>.</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', initProjectPage);
})();
