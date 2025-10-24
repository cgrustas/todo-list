import Task from './Task.js';

/**
 * Represents a project that contains a list of tasks.
 * Tasks can have their own infinitely-nested subtasks.
 */
class Project {
    #id;
    #name;
    #tasks = [];

    /**
     * Create a new project.
     * @param {string} name - The project name
     * @param {string} [id=crypto.randomUUID()] - Project ID
     */
    constructor(name, id = crypto.randomUUID()) {
        this.name = name;
        this.#id = id;
    }

    /** @returns {string} */
    get id() {
        return this.#id;
    }

    /**
     * Set the project name. Name is trimmed of whitespace.
     * @param {string} newName - The new project name (cannot be empty or whitespace-only)
     * @throws {Error} If name is empty or only contains whitespace
     */
    set name(newName) {
        if (!newName || newName.trim() === '') {
            throw new Error('Project.name setter: name cannot be empty or whitespace-only');
        }
        this.#name = newName.trim();
    }

    /**
     * Get the project name
     * @returns {string} The project name
     */
    get name() {
        return this.#name;
    }

    /**
     * Add a top-level task to this project.
     * @param {Task} task - The task to add
     * @throws {Error} If task is null or undefined
     * @returns {void} 
     */
    addTask(task) {
        if (!task) {
            throw new Error('Project.addTask: task parameter is required and cannot be null or undefined');
        }

        this.#tasks.push(task);
    }


    /**
     * Find the parent task of a given task in the project tree.
     * @param {string} taskId - The ID of the task whose parent to find
     * @returns {Task|null} The parent task, or null if task is top-level or not found
     */
    findParentTask(taskId) {
        for (const task of this.#tasks) {
            const parent = task.findParentOfTask(taskId);
            if (parent) return parent;
        }
        return null;
    }

    /**
     * Remove a task from anywhere in this project's tree.
     * @param {string} taskId - The ID of the task to remove
     * @returns {Task|null} The removed task if found, null otherwise
     */
    removeTask(taskId) {
        // Check if it's a top-level task
        const topLevelIndex = this.#tasks.findIndex(t => t.id === taskId);
        if (topLevelIndex !== -1) {
            const [removedTask] = this.#tasks.splice(topLevelIndex, 1);
            return removedTask;
        }

        // Not top-level, try to find the parent
        const parent = this.findParentTask(taskId);
        if (parent) {
            return parent.removeSubtaskById(taskId);
        }
        return null;
    }

    /**
     * Get all top-level tasks in this project.
     * @returns {Task[]} Shallow copy of tasks array
     */
    getTopLevelTasks() {
        return [...this.#tasks];
    }

    /**
     * Find a task by ID anywhere in the project tree.
     * @param {string} taskId - The task ID to find
     * @returns {Task|null} The task with matching ID, or null if not found
     */
    findTaskById(taskId) {
        for (const task of this.#tasks) {
            const result = task.findSubtaskById(taskId);
            if (result) return result;
        }
        return null;
    }

    /**
     * Convert project to JSON-serializable object.
     * @returns {Object} Object with id, name, and tasks array
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            tasks: this.#tasks.map(task => task.toJSON())
        };
    }

    /**
     * Create a Project from JSON data.
     * @param {Object} json - Object with project properties
     * @returns {Project|null} Reconstructed project with all tasks, or null if json is falsy
     */
    static fromJSON(json) {
        if (!json) return null;

        const project = new Project(json.name, json.id);

        if (json.tasks) {
            json.tasks.forEach(taskData => {
                project.addTask(Task.fromJSON(taskData));
            });
        }

        return project;
    }
}

export default Project;