import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Storage from '../utils/Storage.js';

/**
 * Central controller for the todo list that manages all application logic.
 * Creates initial application state, and updates projects and tasks based on user input.
 */
class AppController {
    #projects = [];
    #currentProject = null;
    #storage;

    /**
     * Initialize the app controller with a default Inbox project.
     * Loads saved state from localStorage if available.
     */
    constructor() {
        this.#storage = new Storage();
        
        const loadedSuccessfully = this.#loadFromStorage();
        
        // If no projects were loaded, create the default Inbox
        if (!loadedSuccessfully || this.#projects.length === 0) {
            this.createProject('Inbox');
        }
        
        // Set current project to first project (which will be Inbox if newly created)
        this.#currentProject = this.#projects[0] || null;
    }

    /**
     * Get all projects.
     * @returns {Project[]} Copy of projects array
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
        this.#saveToStorage();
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
            return project;  // Return the project instead of true
        }
        return null;  // Return null instead of false
    }

    /**
     * Remove a project from project array (cannot remove Inbox).
     * If the current project is removed, switches to the first available project.
     * @param {string} projectId - The ID of the project to delete
     * @returns {Project|null} The removed project, or null if not found or if Inbox
     */
    removeProject(projectId) {
        const project = this.#findProjectById(projectId);
        if (project && project.name === 'Inbox') return null;

        const index = this.#projects.indexOf(project);
        if (index !== -1) {
            const [removedProject] = this.#projects.splice(index, 1);
            
            // If we just removed the current project, switch to first available
            if (this.#currentProject === removedProject) {
                this.#currentProject = this.#projects[0] || null;
            }
            
            this.#saveToStorage();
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
     * @throws {Error} If taskData is invalid
     */
    createTask(taskData) {
        if (!taskData || typeof taskData !== 'object') {
            throw new Error('AppController.createTask: taskData must be an object');
        }

        const task = new Task(
            taskData.title,
            taskData.description || '',
            taskData.dueDate || null,
            taskData.priority || null
        );

        this.#currentProject.addTask(task);
        this.#saveToStorage();
        return task;
    }

    /**
     * Update an existing task with new data.
     * Only searches for tasks within the current project.
     * @param {string} taskId - The ID of the task to update
     * @param {Object} updates - Object containing properties to update
     * @returns {Task} The updated task
     * @throws {Error} If taskId missing or updates is invalid
     */
    updateTask(taskId, updates) {
        if (!taskId) {
            throw new Error('AppController.updateTask: taskId is required');
        }

        if (!updates || typeof updates !== 'object') {
            throw new Error('AppController.updateTask: updates must be an object');
        }

        // Find the task in the current project only
        const task = this.#currentProject.findTaskById(taskId);
        if (!task) {
            throw new Error(
                `AppController.updateTask: task with id "${taskId}" not found in current project`);
        }

        task.update(updates);
        this.#saveToStorage();
        return task;
    }

    /**
     * Delete a task from the current project (including nested subtasks).
     * @param {string} taskId - The ID of the task to delete
     * @returns {Task|null} The removed task, or null if not found
     * @throws {Error} If taskId is missing
     */
    deleteTask(taskId) {
        if (!taskId) {
            throw new Error('AppController.deleteTask: taskId is required');
        }

        const removedTask = this.#currentProject.removeTask(taskId);
        if (removedTask) {
            this.#saveToStorage();
        }
        return removedTask;
    }

    /**
     * Toggle the completion status of a task in the current project.
     * @param {string} taskId - The ID of the task to toggle
     * @returns {boolean} The new completion status
     * @throws {Error} If task not found or invalid taskId
     */
    toggleTaskComplete(taskId) {
        if (!taskId) {
            throw new Error('AppController.toggleTaskComplete: taskId is required');
        }

        const task = this.#currentProject.findTaskById(taskId);
        if (!task) {
            throw new Error(
                `AppController.toggleTaskComplete: task with id "${taskId}" not found in current project`);
        }

        const newStatus = task.toggleComplete();
        this.#saveToStorage();
        return newStatus;
    }

    /**
     * Create a subtask and add it to a parent task in the current project.
     * @param {string} parentId - The ID of the parent task
     * @param {Object} taskData - Subtask properties
     * @param {string} taskData.title - Subtask title (required)
     * @param {string} [taskData.description] - Subtask description
     * @param {Date|string|null} [taskData.dueDate] - Due date
     * @param {string|null} [taskData.priority] - Priority level
     * @returns {Task} The created subtask
     * @throws {Error} If parent not found or invalid data
     */
    createSubtask(parentId, taskData) {
        if (!parentId) {
            throw new Error('AppController.createSubtask: parentId is required');
        }

        if (!taskData || typeof taskData !== 'object') {
            throw new Error('AppController.createSubtask: taskData must be an object');
        }

        // Find the parent task in the current project
        const parentTask = this.#currentProject.findTaskById(parentId);
        if (!parentTask) {
            throw new Error(
                `AppController.createSubtask: parent task with id "${parentId}" not found in current project`);
        }

        // Create the new subtask
        const subtask = new Task(
            taskData.title,
            taskData.description || '',
            taskData.dueDate || null,
            taskData.priority || null
        );

        // Add subtask to parent
        parentTask.addSubtask(subtask);
        this.#saveToStorage();

        return subtask;
    }

    /**
     * Load projects from localStorage.
     * @private
     * @returns {boolean} True if projects were successfully loaded, false otherwise
     */
    #loadFromStorage() {
        try {
            const loadedProjects = this.#storage.loadProjects();
            if (Array.isArray(loadedProjects) && loadedProjects.length > 0) {
                this.#projects = loadedProjects;
                return true;
            }
            return false;
        } catch (error) {
            console.error('AppController: Failed to load from storage', error);
            return false;
        }
    }

    /**
     * Save current projects to localStorage.
     * @private
     */
    #saveToStorage() {
        this.#storage.saveProjects(this.#projects);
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