

export class EventListView {

  constructor(container, model, controller) {
    this.container  = container;
    this.model      = model;
    this.controller = controller;

    this._modelListener = () => this.refresh(this.currentFilters);
  }

  render(filters = { status: 'all', tagId: 'all', participantId: 'all' }) {
    this.currentFilters = filters;

    const events       = this.model.getFilteredEvents(filters);
    const tags         = this.model.getTags();
    const participants = this.model.getParticipants();

    this.container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="font-display font-800 text-3xl text-white">Events</h1>
          <p class="text-slate-400 text-sm mt-1">${events.length} Event${events.length !== 1 ? 's' : ''} gefunden</p>
        </div>
        <button class="btn btn-primary" id="btn-create-event">
          <span>＋</span> Neues Event
        </button>
      </div>

      <div class="card mb-6 p-4">
        <div class="flex flex-wrap gap-3 items-end">
          <!-- Filter: Status -->
          <div class="flex-1 min-w-36">
            <label class="form-label">Status</label>
            <select id="filter-status" class="form-input">
              <option value="all"     ${filters.status === 'all'     ? 'selected' : ''}>Alle</option>
              <option value="planned" ${filters.status === 'planned' ? 'selected' : ''}>Geplant</option>
              <option value="done"    ${filters.status === 'done'    ? 'selected' : ''}>Abgeschlossen</option>
            </select>
          </div>
          <div class="flex-1 min-w-36">
            <label class="form-label">Tag</label>
            <select id="filter-tag" class="form-input">
              <option value="all">Alle Tags</option>
              ${tags.map(t => `<option value="${t.id}" ${filters.tagId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
            </select>
          </div>
          <div class="flex-1 min-w-36">
            <label class="form-label">Teilnehmer</label>
            <select id="filter-participant" class="form-input">
              <option value="all">Alle Teilnehmer</option>
              ${participants.map(p => `<option value="${p.id}" ${filters.participantId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
          </div>
          <button class="btn btn-secondary" id="btn-reset-filters">
            ✕ Reset
          </button>
        </div>
      </div>

   
      <div class="events-grid" id="events-grid">
        ${events.length > 0 ? events.map(e => this._renderEventCard(e)).join('') : this._renderEmptyState()}
      </div>
    `;

    this._attachListeners();

    this.model.addEventListener('events-changed', this._modelListener);
    this.model.addEventListener('tags-changed',   this._modelListener);
  }


  _renderEventCard(event) {
    const tags = event.tagIds
      .map(tid => this.model.getTagById(tid))
      .filter(Boolean)
      .map(t => `<span class="tag-badge">${t.name}</span>`)
      .join('');

    const participantCount = event.participantIds?.length || 0;
    const statusClass = event.status === 'planned' ? 'status-planned' : 'status-done';
    const statusLabel = event.status === 'planned' ? 'Geplant' : 'Abgeschlossen';

    const dateFormatted = event.date
      ? new Date(event.date + 'T00:00:00').toLocaleDateString('de-AT', { day:'2-digit', month:'2-digit', year:'numeric' })
      : '';

    return `
      <article class="card cursor-pointer event-card" data-event-id="${event.id}">
        <div class="flex items-start justify-between mb-3">
          <span class="text-3xl">${event.symbol || '📅'}</span>
          <span class="status-badge ${statusClass}">${statusLabel}</span>
        </div>
        
        <h3 class="font-display font-700 text-lg text-white mb-1 line-clamp-2">${event.title}</h3>
        
        <div class="text-slate-400 text-sm space-y-1 mb-3">
          ${event.date ? `<div>📅 ${dateFormatted}${event.time ? ' · ' + event.time : ''}</div>` : ''}
          ${event.location ? `<div>📍 ${event.location}</div>` : ''}
          <div>👥 ${participantCount} Teilnehmer</div>
        </div>

        ${tags ? `<div class="flex flex-wrap gap-1 mt-2">${tags}</div>` : ''}
      </article>
    `;
  }

  _renderEmptyState() {
    return `
      <div class="col-span-full empty-state">
        <div class="text-6xl mb-4">📭</div>
        <p class="text-xl font-display font-600 mb-2">Keine Events gefunden</p>
        <p class="text-sm">Erstelle dein erstes Event oder ändere die Filtereinstellungen.</p>
      </div>
    `;
  }


  _attachListeners() {
    this.container.querySelector('#btn-create-event')?.addEventListener('click', () => {
      this.controller.openCreateEventModal();
    });

    this.container.querySelector('#filter-status')?.addEventListener('change', (e) => {
      this.controller.applyFilters({ status: e.target.value });
    });
    this.container.querySelector('#filter-tag')?.addEventListener('change', (e) => {
      this.controller.applyFilters({ tagId: e.target.value });
    });
    this.container.querySelector('#filter-participant')?.addEventListener('change', (e) => {
      this.controller.applyFilters({ participantId: e.target.value });
    });

    this.container.querySelector('#btn-reset-filters')?.addEventListener('click', () => {
      this.controller.applyFilters({ status: 'all', tagId: 'all', participantId: 'all' });
    });

    this.container.querySelectorAll('.event-card').forEach(card => {
      card.addEventListener('click', () => {
        const eventId = card.dataset.eventId;
        this.controller.showEventDetail(eventId);
      });
    });
  }


  refresh(filters) {
    if (filters) this.currentFilters = filters;
    this.render(this.currentFilters);
  }


  destroy() {
    this.model.removeEventListener('events-changed', this._modelListener);
    this.model.removeEventListener('tags-changed',   this._modelListener);
  }
}
