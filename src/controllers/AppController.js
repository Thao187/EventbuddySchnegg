
import { EventListView }        from '../views/EventListView.js';
import { EventDetailView }       from '../views/EventDetailView.js';
import { TagManagerView }        from '../views/TagManagerView.js';
import { ParticipantManagerView} from '../views/ParticipantManagerView.js';
import { ModalService }          from '../views/ModalService.js';
import { NavBarComponent }       from '../components/NavBarComponent.js';

export class AppController {


  constructor(model) {
    this.model = model;

    this.appRoot = document.getElementById('app-root');

    this.currentView = null;

    this.currentFilters = { status: 'all', tagId: 'all', participantId: 'all' };
  }


  init() {
    this._initNavBar();

    this.showEventList();
  }


  _initNavBar() {
    const navBar = document.querySelector('nav-bar');
    if (navBar) {
      // NavBar kennt den Controller um Navigation-Aktionen auszulösen
      navBar.setController(this);
    }
  }


  showEventList() {
    this._clearView();
    const view = new EventListView(this.appRoot, this.model, this);
    view.render(this.currentFilters);
    this.currentView = view;
    document.querySelector('nav-bar')?.setActiveLink('events');
  }

  showEventDetail(eventId) {
    this._clearView();
    const event = this.model.getEventById(eventId);
    if (!event) {
      this.showEventList();
      return;
    }
    const view = new EventDetailView(this.appRoot, this.model, this);
    view.render(event);
    this.currentView = view;
    document.querySelector('nav-bar')?.setActiveLink('events');
  }

  showTagManager() {
    this._clearView();
    const view = new TagManagerView(this.appRoot, this.model, this);
    view.render();
    this.currentView = view;
    document.querySelector('nav-bar')?.setActiveLink('tags');
  }

  showParticipantManager() {
    this._clearView();
    const view = new ParticipantManagerView(this.appRoot, this.model, this);
    view.render();
    this.currentView = view;
    document.querySelector('nav-bar')?.setActiveLink('participants');
  }

  _clearView() {
    // Aktuelle View aufräumen (Event-Listener entfernen etc.)
    if (this.currentView && typeof this.currentView.destroy === 'function') {
      this.currentView.destroy();
    }
    this.appRoot.innerHTML = '';
    this.currentView = null;
  }


  openCreateEventModal() {
    ModalService.showEventForm(this.model, null, (formData) => {
      this.model.createEvent(formData);
      // View aktualisieren
      if (this.currentView && typeof this.currentView.refresh === 'function') {
        this.currentView.refresh(this.currentFilters);
      }
    });
  }


  openEditEventModal(eventId) {
    const event = this.model.getEventById(eventId);
    if (!event) return;
    
    ModalService.showEventForm(this.model, event, (formData) => {
      this.model.updateEvent(eventId, formData);
      if (this.currentView instanceof EventDetailView) {
        this.showEventDetail(eventId);
      } else if (this.currentView && typeof this.currentView.refresh === 'function') {
        this.currentView.refresh(this.currentFilters);
      }
    });
  }


  confirmDeleteEvent(eventId, eventTitle) {
    ModalService.showConfirm(
      `Event „${eventTitle}" wirklich löschen?`,
      'Diese Aktion kann nicht rückgängig gemacht werden.',
      () => {
        this.model.deleteEvent(eventId);
        this.showEventList();
      }
    );
  }


  createTag(name) {
    if (!name || name.trim() === '') {
      return { success: false, message: 'Bitte einen Tag-Namen eingeben.' };
    }
    const tag = this.model.createTag(name.trim());
    if (!tag) {
      return { success: false, message: `Tag „${name}" existiert bereits.` };
    }
    return { success: true, tag };
  }


  confirmDeleteTag(tagId, tagName) {
    const check = this.model.canDeleteTag(tagId);
    if (!check.canDelete) {
      ModalService.showAlert('Tag kann nicht gelöscht werden', check.message);
      return;
    }

    ModalService.showConfirm(
      `Tag „${tagName}" wirklich löschen?`,
      'Der Tag wird dauerhaft entfernt.',
      () => {
        this.model.deleteTag(tagId);
        if (this.currentView && typeof this.currentView.refresh === 'function') {
          this.currentView.refresh();
        }
      }
    );
  }

  updateTag(tagId, newName) {
    return this.model.updateTag(tagId, newName);
  }


  applyFilters(filters) {
    this.currentFilters = { ...this.currentFilters, ...filters };
    if (this.currentView && typeof this.currentView.refresh === 'function') {
      this.currentView.refresh(this.currentFilters);
    }
  }

  createParticipant(data) {
    return this.model.createParticipant(data);
  }


  updateParticipant(id, updates) {
    return this.model.updateParticipant(id, updates);
  }

  confirmDeleteParticipant(id, name) {
    ModalService.showConfirm(
      `Teilnehmer „${name}" wirklich löschen?`,
      'Der Teilnehmer wird aus allen Events entfernt.',
      () => {
        this.model.deleteParticipant(id);
        if (this.currentView && typeof this.currentView.refresh === 'function') {
          this.currentView.refresh();
        }
      }
    );
  }


  addParticipantToEvent(eventId, participantId) {
    return this.model.addParticipantToEvent(eventId, participantId);
  }

  removeParticipantFromEvent(eventId, participantId) {
    return this.model.removeParticipantFromEvent(eventId, participantId);
  }
}
