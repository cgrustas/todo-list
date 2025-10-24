import Task from '../models/Task.js';
import Project from '../models/Project.js';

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
     * @returns {Project|null} The project switched to, or null if not found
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
     * Create a top-level task in the current project.
     * @param {Object} taskData - Task properties
     * @param {string} taskData.title - Task title (required)
     * @param {string} [taskData.description] - Task description
     * @param {Date|string|null} [taskData.dueDate] - Due date
     * @param {string|null} [taskData.priority] - Priority level
     * @returns {Task} The created task
     * @throws {Error} If no current project or invalid data
     */
    createTask(taskData) {
        if (!this.#currentProject) {
            throw new Error('AppController.createTask: no current project selected');
        }

        if (!taskData || typeof taskData !== 'object') {
            throw new Error('AppController.createTask: taskData must be an object');
        }

        if (!taskData.title || taskData.title.trim() === '') {
            throw new Error('AppController.createTask: title is required and cannot be empty');
        }

        const task = new Task(
            taskData.title,
            taskData.description || '',
            taskData.dueDate || null,
            taskData.priority || null
        );

        this.#currentProject.addTask(task);
        return task;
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

export default AppController;