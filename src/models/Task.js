import { formatISO, parseISO, toDate, isValid } from 'date-fns';
import { Priority, isValidPriority } from './Priority.js';

/**
 * Represents a Task/todo item that can have nested subtasks.
 * Supports infinite nesting for hierarchical task organization.
 */
class Task {
    #id;
    #title;
    #description;
    #dueDate;
    #priority;
    #isComplete = false;
    #subtasks = [];
    #parent = null;

    /**
     * Create a new Task
     * Create a new Task
     * @param {string} title - The Task title (required)
     * @param {string} [description=''] - The Task description     * @param {Date|null} dueDate - When the Task is due
     * @param {string|null} priority - Priority level from Eisenhower Matrix:
     *   'urgent-important', 'not-urgent-important', 
     *   'urgent-not-important', 'not-urgent-not-important', or null
     * @param {string} id - Task ID (auto-generated if not provided)
     */
    constructor(title, description = '', dueDate = null, priority = null, id = crypto.randomUUID()) {
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.#id = id;
    }

    /** @returns {string} */
    get id() {
        return this.#id;
    }

    /**
     * Set task title. Title is trimmed of whitespace.
     * @param {string} newTitle - The new title (cannot be empty or whitespace-only)
     * @throws {Error} If title is empty or only contains whitespace
     */
    set title(newTitle) {
        if (!newTitle || newTitle.trim() === '') {
            throw new Error('Task.title setter: title cannot be empty or whitespace-only');
        }
        this.#title = newTitle.trim();
    }

    /** @returns {string} */
    get title() {
        return this.#title;
    }

    /**
     * Set task description.
     * @param {string} newDescription - The new description (defaults to empty string if falsy)
     */
    set description(newDescription) {
        this.#description = newDescription || '';
    }

    /** @returns {string} */
    get description() {
        return this.#description;
    }

    /**
     * Set task due date. Invalid dates become null.
     * @param {Date|string|number|null} newDueDate - Date object, ISO string, timestamp, or null
     */
    set dueDate(newDueDate) {
        const date = toDate(newDueDate);
        this.#dueDate = isValid(date) ? date : null;
    }

    /** @returns {Date|null} */
    get dueDate() {
        return this.#dueDate;
    }

    /**
     * Set task priority level from Eisenhower Matrix.
     * @param {string|null} newPriority - 'urgent-important', 'not-urgent-important', 
     *   'urgent-not-important', 'not-urgent-not-important', or null
     * @throws {Error} If priority is not one of the valid values
     */
    set priority(newPriority) {
        if (!isValidPriority(newPriority)) {
            const validValues = Object.values(Priority);
            throw new Error(`Task.priority setter: "${newPriority}" is not a valid priority. Valid values are: ${validValues.join(', ')} or null`);
        }
        this.#priority = newPriority;
    }

    /** @returns {string|null} */
    get priority() {
        return this.#priority;
    }

    /**
     * Set task completion status.
     * @param {boolean} status - Whether the task is complete (coerced to boolean)
     */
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
     * Add a subtask to this task.
     * @param {Task} subtask - The subtask to add (must be a Task instance)
     * @throws {Error} If subtask is null or undefined
     * @returns {void}
     */
    addSubtask(subtask) {
        if (!subtask) {
            throw new Error('Task.addSubtask: subtask parameter is required and cannot be null or undefined');
        }
        subtask.#parent = this;
        this.#subtasks.push(subtask);
    }

    /**
     * Remove a specific subtask from this task.
     * @private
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
     * Remove a direct subtask by its ID.
     * @param {string} subtaskId - The ID of the subtask to remove
     * @returns {Task|null} The removed subtask, or null if not found
     */
    removeSubtaskById(subtaskId) {
        const index = this.#subtasks.findIndex(t => t.id === subtaskId);
        if (index !== -1) {
            const [removedTask] = this.#subtasks.splice(index, 1);
            return removedTask;
        }
        return null;
    }

    /**
     * Remove all subtasks recursively.
     * @private
     * @returns {void}
     */
    #removeSubtasks() {
        for (const subtask of this.#subtasks) {
            subtask.remove();
        }
        this.#subtasks = [];
    }

    /**
     * Remove this task from its parent.
     * @private
     * @returns {boolean} True if removed from parent, false if no parent exists
     */
    #removeFromParent() {
        if (!this.#parent) return false;
        const success = this.#parent.removeSubtask(this) !== null;
        if (success) this.#parent = null;
        return success;
    }

    /**
     * Remove this task completely from its parent and remove all its subtasks.
     * @returns {void}
     */
    remove() {
        this.#removeSubtasks();
        this.#removeFromParent();
    }

    /**
     * Get all direct subtasks (not recursive).
     * @returns {Task[]} Shallow copy of subtasks array
     */
    getSubtasks() {
        return [...this.#subtasks];
    }

    /**
     * Check if this Task has subtasks.
     * @returns {boolean} True if has at least one subtask, false otherwise
     */
    hasSubtasks() {
        return this.#subtasks.length > 0;
    }

    /**
     * Find a task by ID within this task's subtree (including itself).
     * @param {string} taskId - The task ID to find
     * @returns {Task|null} The task with matching ID, or null if not found
     */
    findSubtaskById(taskId) {
        if (this.id === taskId) return this;
        for (const subtask of this.#subtasks) {
            const result = subtask.findSubtaskById(taskId);
            if (result) return result;
        }
        return null;
    }

    /**
     * Find the parent of a task within this task's tree (including this task).
     * @param {string} taskId - The ID of the task whose parent to find
     * @returns {Task|null} The parent task, or null if not found in this subtree
     */
    findParentOfTask(taskId) {
        // Check if this task is the direct parent
        if (this.#subtasks.some(subtask => subtask.id === taskId)) {
            return this;
        }

        // Recursively check each subtask
        for (const subtask of this.#subtasks) {
            const found = subtask.findParentOfTask(taskId);
            if (found) return found;
        }

        return null;
    }

    /**
     * Update multiple task properties at once.
     * @param {Object} updates - Object containing properties to update
     * @param {string} [updates.title] - New title
     * @param {string} [updates.description] - New description  
     * @param {Date|string|null} [updates.dueDate] - New due date
     * @param {string|null} [updates.priority] - New priority
     * @param {boolean} [updates.isComplete] - New completion status
     * @returns {void}
     */
    update(updates) {
        if (updates && typeof updates === 'object') {
            if ('title' in updates) this.title = updates.title;
            if ('description' in updates) this.description = updates.description;
            if ('dueDate' in updates) this.dueDate = updates.dueDate;
            if ('priority' in updates) this.priority = updates.priority;
            if ('isComplete' in updates) this.isComplete = updates.isComplete;
        }
    }

    /**
     * Convert task to JSON-serializable object.
     * @returns {Object} Object with id, title, description, dueDate, priority, isComplete, subtasks
     */
    toJSON() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            dueDate: this.#dueDate ? formatISO(this.#dueDate) : null,
            priority: this.priority,
            isComplete: this.isComplete,
            subtasks: this.#subtasks.map(subtask => subtask.toJSON())
        };
    }

    /**
     * Create a Task from JSON data.
     * @param {Object} json - Object with task properties
     * @returns {Task|null} Reconstructed task with all subtasks, or null if json is falsy
     */
    static fromJSON(json) {
        if (!json) return null;

        const task = new Task(
            json.title,
            json.description,
            json.dueDate ? parseISO(json.dueDate) : null,
            json.priority,
            json.id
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