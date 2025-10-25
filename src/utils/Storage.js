import Project from '../models/Project.js';

/**
 * Handles localStorage operations for the todo list application.
 * Provides methods to save and load projects with proper error handling.
 */
class Storage {
    #storageKey = 'todoAppProjects';

    /**
     * Save projects array to localStorage.
     * @param {Project[]} projects - Array of Project instances to save
     * @returns {boolean} True if save successful, false otherwise
     */
    saveProjects(projects) {
        try {
            const data = projects.map(project => project.toJSON());
            localStorage.setItem(this.#storageKey, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Storage.saveProjects: Failed to save projects', e);
            return false;
        }
    }
}

export default Storage;