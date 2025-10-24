import Task from './Task.js';
import Project from './Project.js';

/**
 * Central controller for the todo list that manages all application logic.
 * Creates initial application state, and updates projects and tasks based on user input.
 */
class AppController {
    #projects = [];
    #currentProject = null;

    /**
     * Initialize the app controller with a default Inbox project.
     * Loads saved state from localStorage if available.
     */
    constructor() {
        const inbox = new Project(crypto.randomUUID(), 'Inbox');
        this.#projects.push(inbox);
        this.#currentProject = inbox;
    }

    /**
     * Get all projects.
     * @returns {Project[]} Shallow copy of all projects
     */
    getProjects() {
        return [...this.#projects];
    }

    /**
     * Get the currently active project.
     * @returns {Project|null} The current project
     */
    get currentProject() {
        return this.#currentProject;
    }
}