
import './components/NavBarComponent.js';

import { AppModel }      from './models/AppModel.js';
import { AppController } from './controllers/AppController.js';


async function startApp() {
  // 1. Model erstellen
  const model = new AppModel();

  await model.init();

  const controller = new AppController(model);

  controller.init();

  console.log('✅ EventBuddy gestartet!');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
