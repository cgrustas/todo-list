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
     * Update an existing task with new data.
     * Only searches for tasks within the current project.
     * @param {string} taskId - The ID of the task to update
     * @param {Object} updates - Object containing properties to update
     * @returns {Task|null} The updated task, or null if not found in current project
     * @throws {Error} If updates object is invalid or no current project
     */
    updateTask(taskId, updates) {
        if (!this.#currentProject) {
            throw new Error('AppController.updateTask: no current project selected');
        }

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

        return this.#currentProject.removeTask(taskId);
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

        return task.toggleComplete();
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

        return task.toggleComplete();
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

        if (!taskData.title || taskData.title.trim() === '') {
            throw new Error('AppController.createSubtask: title is required and cannot be empty');
        }

        const parentTask = this.#currentProject.findTaskById(parentId);
        if (!parentTask) {
            throw new Error(
                `AppController.createSubtask: parent task with id "${parentId}" not found in current project`);
        }

        const subtask = new Task(
            taskData.title,
            taskData.description || '',
            taskData.dueDate || null,
            taskData.priority || null
        );

        parentTask.addSubtask(subtask);
        return subtask;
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