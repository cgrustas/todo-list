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
     * @param {string} id - Project ID (auto-generated if not provided)
     * @param {string} name - The project name (required, cannot be empty)
     */
    constructor(id = crypto.randomUUID(), name) {
        this.#id = id;
        this.name = name;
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
     * Remove a top-level task from this project.
     * @param {Task} task - The task to remove
     * @returns {Task|null} The removed task if found, null otherwise
     */
    removeTask(task) {
        const index = this.#tasks.indexOf(task);

        if (index !== -1) {
            const [removedTask] = this.#tasks.splice(index, 1);
            removedTask.remove();
            return removedTask;
        }

        return null;
    }

    /**
     * Get all top-level tasks in this project.
     * @returns {Task[]} Shallow copy of tasks array
     */
    getTasks() {
        return [...this.#tasks];
    }

    /**
     * Find a task by ID anywhere in the project tree.
     * @param {string} taskId - The task ID to find
     * @returns {Task|null} The task with matching ID, or null if not found
     */
    findTask(taskId) {
        /**
         * Recursively search a task and all its descendants for a matching ID.
         * @param {Task} task - The root task of the subtree to search
         * @returns {Task|null} The matching task if found, null otherwise
         */
        const findInSubtree = (task) => {
            if (task.id === taskId) return task;
            
            for (const subtask of task.getSubtasks()) {
                const result = findInSubtree(subtask);
                if (result) return result;
            }
            return null;
        };
        
        // Search all top-level tasks and their subtrees
        for (const task of this.#tasks) {
            const result = findInSubtree(task);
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

        const project = new Project(json.id, json.name);

        if (json.tasks) {
            json.tasks.forEach(taskData => {
                project.addTask(Task.fromJSON(taskData));
            });
        }

        return project;
    }
}

export default Project;