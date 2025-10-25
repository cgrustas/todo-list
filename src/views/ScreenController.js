/**
 * Handles all DOM manipulation and user interface updates for the todo list.
 * Receives state from AppController and translates it to visual representation.
 */
class ScreenController {
    #appController;
    #projectsContainer;
    #tasksContainer;
    #projectHeader;

    /**
     * Create a new ScreenController.
     * @param {AppController} appController - The app controller instance
     * @throws {Error} If appController is not provided
     */
    constructor(appController) {
        if (!appController) {
            throw new Error('ScreenController constructor: appController is required');
        }

        // Store AppController reference
        this.#appController = appController;

        // Cache DOM elements
        this.#projectsContainer = document.querySelector('.projects-container');
        this.#tasksContainer = document.querySelector('.tasks-container');
        this.#projectHeader = document.querySelector('.project-header');

        // Validate DOM elements exist
        if (!this.#projectsContainer) {
            throw new Error('ScreenController: Could not find .projects-container element');
        }
        if (!this.#tasksContainer) {
            throw new Error('ScreenController: Could not find .tasks-container element');
        }
        if (!this.#projectHeader) {
            throw new Error('ScreenController: Could not find .project-header element');
        }
    }

    /**
     * Update the entire screen to reflect current application state.
     * This method orchestrates all rendering methods for a complete UI refresh.
     */
    updateScreen() {
        // TODO: Call rendering methods here
    }
}

export default ScreenController;