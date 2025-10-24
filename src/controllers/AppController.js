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
        this.#currentProject = this.createProject('Inbox');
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

    /**
     * Create a new project and add it to the projects list.
     * @param {string} name - The project name
     * @returns {Project} The created project
     * @throws {Error} If name is empty or duplicate
     */
    createProject(name) {
        if (!name || name.trim() === '') {
            throw new Error(
                'AppController.createProject: name cannot be empty or whitespace-only');
        }
        const project = new Project(name);
        this.#projects.push(project);
        return project;
    }

    /**
     * Switch to a different project.
     * @param {string} projectId - The ID of the project to switch to
     * @returns {boolean} True if switch successful, false if project not found
     */
    switchProject(projectId) {
        const project = this.#findProjectById(projectId);
        if (project) {
            this.#currentProject = project;
            return true;
        }
        return false;
    }

    /**
     * Remove a project from project array (cannot remove Inbox).
     * @param {string} projectId - The ID of the project to delete
     * @returns {Project|null} The removed project, or null if not found
     */
    removeProject(projectId) {
        const project = this.#findProjectById(projectId);
        if (project && project.name === 'Inbox') return false;

        const index = this.#projects.indexOf(project);
        if (index !== -1) {
            const [removedProject] = this.#projects.splice(index, 1);
            return removedProject;
        }
        return null;
    }

    /**
     * Find a project by its ID.
     * @private
     * @param {string} projectId - The project ID to find
     * @returns {Project|undefined} The found project or undefined
     */
    #findProjectById(projectId) {
        return this.#projects.find(p => p.id === projectId);
    }
}