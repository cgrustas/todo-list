import Task from './Task.js';

/**
 * Represents a project that contains a list of Tasks
 * Each Task can have its own nested Tasks managed internally
 */
class Project {
    #id;
    #name;
    #tasks = [];

    /**
     * Create a new project
     * @param {string} id - Project ID (auto-generated if not provided)
     * @param {string} name - The project name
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
     * Set the project name
     * @param {string} newName - The new project name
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
     * Add a top-level task to this project
     * @param {Task} task - The task to add
     * @returns {void} 
     */
    addTask(task) {
        if (!task) {
            throw new Error(
                'Project.addTask: task parameter is required and cannot be null or undefined');
        }

        this.#tasks.push(task);
    }

    /**
     * Remove a top-level task from this project
     * For nested tasks, Task.remove() is called on the Task directly
     * @param {Task} task - The task to remove
     * @returns {Task|null} The removed task, or null if not found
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
     * Get all tasks in this project
     * Returns a copy to prevent external modification of the private array
     * @returns {Task[]} Array of tasks
     */
    getTasks() {
        return [...this.#tasks];
    }

    /**
     * Find a task by ID anywhere in the project tree
     * @param {string} taskId - The task ID to find
     * @returns {Task|null} The task if found, null otherwise
     */
    findTask(taskId) {
        /**
         * Recursively search a task and all its descendants for a matching ID
         * @param {Task} task - The root task of the subtree to search
         * @returns {Task|null} The matching task if found in this subtree, null otherwise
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
     * Convert project to JSON for localStorage
     * @returns {Object} JSON representation of the project
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            tasks: this.#tasks.map(task => task.toJSON())
        };
    }

    /**
     * Create a Project instance from JSON data
     * @param {Object} json - The JSON data
     * @returns {Project|null} The reconstructed project or null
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