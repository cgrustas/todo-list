import './css/reset.css';
import './css/styles.css';
import AppController from './controllers/AppController.js';
import ScreenController from './views/ScreenController.js';
// import './testAppController.js'; // Commented out when testing controller
// import './testScreenController.js'; // Comment out when testing screen

// Create the core application controller
const appController = new AppController();

// Pass it to the view/controller responsible for rendering
const screenController = new ScreenController(appController);

// Render the initial screen
screenController.updateScreen();