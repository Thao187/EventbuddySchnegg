

export class ModalService {

  static showEventForm(model, event = null, onSave) {
    const isEdit = event !== null;
    const tags   = model.getTags();

    const currentTagIds = event?.tagIds || [];

    const tagCheckboxes = tags.map(tag => `
      <label class="flex items-center gap-2 cursor-pointer py-1">
        <input type="checkbox"
               name="tagIds"
               value="${tag.id}"
               class="rounded bg-slate-700 border-slate-600 text-indigo-500 focus:ring-indigo-500"
               ${currentTagIds.includes(tag.id) ? 'checked' : ''} />
        <span class="tag-badge">${tag.name}</span>
      </label>
    `).join('');

    const modalHtml = `
      <div class="modal-overlay" id="event-modal-overlay">
        <div class="modal-box">
          <h2 class="font-display text-xl font-700 mb-5">
            ${isEdit ? '✏️ Event bearbeiten' : '➕ Neues Event erstellen'}
          </h2>
          <form id="event-form" novalidate>
            <!-- Titel -->
            <div class="mb-4">
              <label class="form-label" for="ef-title">Titel *</label>
              <input type="text" id="ef-title" name="title" class="form-input"
                     placeholder="z.B. Sommerfest 2025"
                     value="${event?.title || ''}" />
              <p class="form-error hidden" id="ef-title-error">Bitte einen Titel eingeben.</p>
            </div>

            <div class="flex gap-3 mb-4">
              <div class="flex-1">
                <label class="form-label" for="ef-date">Datum *</label>
                <input type="date" id="ef-date" name="date" class="form-input"
                       value="${event?.date || ''}" />
                <p class="form-error hidden" id="ef-date-error">Bitte ein Datum wählen.</p>
              </div>
              <div class="w-32">
                <label class="form-label" for="ef-time">Uhrzeit</label>
                <input type="time" id="ef-time" name="time" class="form-input"
                       value="${event?.time || ''}" />
              </div>
            </div>

            <div class="mb-4">
              <label class="form-label" for="ef-location">Ort</label>
              <input type="text" id="ef-location" name="location" class="form-input"
                     placeholder="z.B. Stadtpark Wien"
                     value="${event?.location || ''}" />
            </div>

            <div class="mb-4">
              <label class="form-label" for="ef-description">Beschreibung</label>
              <textarea id="ef-description" name="description" class="form-input"
                        rows="3" placeholder="Kurze Beschreibung des Events..."
                        >${event?.description || ''}</textarea>
            </div>

            <div class="flex gap-3 mb-4">
              <div class="flex-1">
                <label class="form-label" for="ef-symbol">Symbol (Emoji)</label>
                <input type="text" id="ef-symbol" name="symbol" class="form-input"
                       placeholder="z.B. 🎉" maxlength="4"
                       value="${event?.symbol || '📅'}" />
              </div>
              <div class="flex-1">
                <label class="form-label" for="ef-status">Status</label>
                <select id="ef-status" name="status" class="form-input">
                  <option value="planned" ${(event?.status || 'planned') === 'planned' ? 'selected' : ''}>Geplant</option>
                  <option value="done"    ${event?.status === 'done' ? 'selected' : ''}>Abgeschlossen</option>
                </select>
              </div>
            </div>

            <div class="mb-6">
              <label class="form-label">Tags</label>
              <div class="flex flex-wrap gap-1 p-3 bg-slate-800 rounded-lg border border-slate-700 max-h-32 overflow-y-auto">
                ${tagCheckboxes || '<p class="text-slate-500 text-sm">Noch keine Tags vorhanden. Erst Tags anlegen!</p>'}
              </div>
            </div>

            <div class="flex justify-end gap-3">
              <button type="button" class="btn btn-secondary" id="ef-cancel">Abbrechen</button>
              <button type="submit" class="btn btn-primary">${isEdit ? 'Speichern' : 'Erstellen'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const container = document.getElementById('modal-container');
    container.innerHTML = modalHtml;

    const form = container.querySelector('#event-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let valid = true;
      const titleInput = form.querySelector('#ef-title');
      const dateInput  = form.querySelector('#ef-date');
      
      if (!titleInput.value.trim()) {
        form.querySelector('#ef-title-error').classList.remove('hidden');
        valid = false;
      } else {
        form.querySelector('#ef-title-error').classList.add('hidden');
      }
      
      if (!dateInput.value) {
        form.querySelector('#ef-date-error').classList.remove('hidden');
        valid = false;
      } else {
        form.querySelector('#ef-date-error').classList.add('hidden');
      }

      if (!valid) return;

      const selectedTags = [...form.querySelectorAll('input[name="tagIds"]:checked')]
        .map(cb => cb.value);

      const formData = {
        title:       titleInput.value.trim(),
        date:        dateInput.value,
        time:        form.querySelector('#ef-time').value,
        location:    form.querySelector('#ef-location').value.trim(),
        description: form.querySelector('#ef-description').value.trim(),
        symbol:      form.querySelector('#ef-symbol').value.trim() || '📅',
        status:      form.querySelector('#ef-status').value,
        tagIds:      selectedTags,
      };

      ModalService.close();
      onSave(formData);
    });

    container.querySelector('#ef-cancel').addEventListener('click', () => {
      ModalService.close();
    });

    container.querySelector('#event-modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'event-modal-overlay') ModalService.close();
    });
  }


  static showConfirm(title, message, onConfirm) {
    const container = document.getElementById('modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="confirm-overlay">
        <div class="modal-box confirm-box">
          <div class="text-center mb-4">
            <span class="text-4xl">⚠️</span>
          </div>
          <h3 class="font-display font-700 text-lg text-center mb-2">${title}</h3>
          <p class="text-slate-400 text-sm text-center mb-6">${message}</p>
          <div class="flex gap-3 justify-center">
            <button class="btn btn-secondary" id="confirm-cancel">Abbrechen</button>
            <button class="btn btn-danger" id="confirm-ok">Löschen</button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#confirm-ok').addEventListener('click', () => {
      ModalService.close();
      onConfirm();
    });
    container.querySelector('#confirm-cancel').addEventListener('click', () => {
      ModalService.close();
    });
  }

  static showAlert(title, message) {
    const container = document.getElementById('modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="alert-overlay">
        <div class="modal-box confirm-box">
          <div class="text-center mb-4">
            <span class="text-4xl">ℹ️</span>
          </div>
          <h3 class="font-display font-700 text-lg text-center mb-2">${title}</h3>
          <p class="text-slate-400 text-sm text-center mb-6">${message}</p>
          <div class="flex justify-center">
            <button class="btn btn-primary" id="alert-ok">OK</button>
          </div>
        </div>
      </div>
    `;
    container.querySelector('#alert-ok').addEventListener('click', () => {
      ModalService.close();
    });
  }

  static close() {
    const container = document.getElementById('modal-container');
    container.innerHTML = '';
  }
}
