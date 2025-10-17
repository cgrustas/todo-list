import Priority from './Priority.js';

/**
 * Represents a Task/todo item that can have nested subtasks.
 * Supports infinite nesting for hierarchical task organization.
 */
class Task {
    #title;
    #description;
    #dueDate;
    #priority;
    #isComplete = false;
    #subtasks = [];
    #parent = null;

    /**
     * Create a new Task
     * @param {string} title - The Task title (required)
     * @param {string} description - The Task description
     * @param {Date|null} dueDate - When the Task is due
     * @param {string} priority - Priority level from Priority enum
     */
    constructor(title, description = '', dueDate = null, priority = null) {
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
    }

    /** @param {string} newTitle */
    set title(newTitle) {
        if (!newTitle || newTitle.trim() === '') {
            throw new Error('Task title cannot be empty');
        }
        this.#title = newTitle.trim();
    }

    /** @returns {string} */
    get title() {
        return this.#title;
    }

    /** @param {string} newDescription */
    set description(newDescription) {
        this.#description = newDescription || '';
    }

    /** @returns {string} */
    get description() {
        return this.#description;
    }

    /** @param {Date|null} newDueDate */
    set dueDate(newDueDate) {
        this.#dueDate = newDueDate instanceof Date ? newDueDate : null;
    }

    /** @returns {Date|null} */
    get dueDate() {
        return this.#dueDate;
    }

    /** @param {string} newPriority */
    set priority(newPriority) {
        if (newPriority === null) {
            this.#priority = null;
            return;
        }
        if (!Priority.isValid(newPriority)) {
            throw new Error(`Priority must be one of: ${Priority.values().join(', ')}`);
        }
        this.#priority = newPriority;
    }

    /** @returns {string} */
    get priority() {
        return this.#priority;
    }

    /** @param {boolean} status */
    set isComplete(status) {
        this.#isComplete = Boolean(status);
    }

    /** @returns {boolean} */
    get isComplete() {
        return this.#isComplete;
    }

    /**
     * Toggle completion status.
     * @returns {boolean} The new completion status
     */
    toggleComplete() {
        this.#isComplete = !this.#isComplete;
        return this.#isComplete;
    }

    /**
     * Add a subtask to this Task and set this Task as its parent.
     * @param {Task} subtask - The subtask to add
     * @returns {void}
     */
    addSubtask(subtask) {
        if (!subtask) {
            throw new Error('Subtask cannot be null or undefined');
        }
        subtask.#parent = this;
        this.#subtasks.push(subtask);
    }

    /**
     * Remove a specific subtask from this Task.
     * @param {Task} subtask - The subtask to remove
     * @returns {Task|null} The removed subtask, or null if not found
     */
    removeSubtask(subtask) {
        const index = this.#subtasks.indexOf(subtask);
        if (index !== -1) {
            const [removedTask] = this.#subtasks.splice(index, 1);
            return removedTask;
        }
        return null;
    }

    /**
     * Remove all subtasks recursively.
     * Ensures complete cleanup of nested subtasks.
     * @returns {void}
     */
    removeSubtasks() {
        for (const subtask of this.#subtasks) {
            subtask.remove();
        }
        this.#subtasks = [];
    }

    /**
     * Remove this task from its parent (if it has one).
     * @returns {boolean} True if removed, false if no parent
     */
    removeFromParent() {
        if (!this.#parent) return false;
        const success = this.#parent.removeSubtask(this) !== null;
        if (success) this.#parent = null;
        return success;
    }

    /**
     * Remove this task completely.
     * - If it has a parent, remove it from the parent's subtask list.
     * - If it's a top-level task, caller (Project) should handle removal.
     * - Recursively removes all subtasks.
     * @returns {void}
     */
    remove() {
        this.removeSubtasks();
        this.removeFromParent();
    }

    /**
     * Get all subtasks.
     * Returns a copy to prevent external modification.
     * @returns {Task[]} Array of subtasks
     */
    getSubtasks() {
        return [...this.#subtasks];
    }

    /**
     * Check if this Task has subtasks.
     * @returns {boolean} True if has subtasks
     */
    hasSubtasks() {
        return this.#subtasks.length > 0;
    }

    /**
     * Convert Task to JSON for localStorage.
     * Ordered consistently with constructor parameters.
     * @returns {Object} JSON representation of the Task
     */
    toJSON() {
        return {
            title: this.title,
            description: this.description,
            dueDate: this.#dueDate ? this.#dueDate.toISOString() : null,
            priority: this.priority,
            isComplete: this.isComplete,
            subtasks: this.#subtasks.map(subtask => subtask.toJSON())
        };
    }

    /**
     * Create a Task instance from JSON data.
     * @param {Object} json - The JSON data
     * @returns {Task|null} The reconstructed Task or null
     */
    static fromJSON(json) {
        if (!json) return null;

        const task = new Task(
            json.title,
            json.description,
            json.dueDate ? new Date(json.dueDate) : null,
            json.priority
        );

        // Restore base properties
        task.isComplete = Boolean(json.isComplete);

        // Recursively restore subtasks
        if (Array.isArray(json.subtasks)) {
            json.subtasks.forEach(subtaskData => {
                const subtask = Task.fromJSON(subtaskData);
                if (subtask) task.addSubtask(subtask); // rebuilds parent links
            });
        }

        return task;
    }
}

export default Task;
