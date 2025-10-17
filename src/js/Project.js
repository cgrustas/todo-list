import Task from './Task.js';

/**
 * Represents a project that contains a list of Tasks
 * Each Task can have its own nested Tasks managed internally
 */
class Project {
    #name;
    #tasks = [];

    /**
     * Create a new project
     * @param {string} name - The project name
     */
    constructor(name) {
        this.name = name;
    }

    /**
     * Set the project name
     * @param {string} newName - The new project name
     */
    set name(newName) {
        if (!newName || newName.trim() === '') {
            throw new Error('Project name cannot be empty');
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
            throw new Error('Task cannot be null or undefined');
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
     * Convert project to JSON for localStorage
     * @returns {Object} JSON representation of the project
     */
    toJSON() {
        return {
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

        const project = new Project(json.name);

        if (json.tasks) {
            json.tasks.forEach(taskData => {
                project.addTask(Task.fromJSON(taskData));
            });
        }

        return project;
    }
}

export default Project;