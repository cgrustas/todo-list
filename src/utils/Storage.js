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

    /**
     * Load projects from localStorage.
     * @returns {Project[]} Array of Project instances, empty array if none found or error
     */
    loadProjects() {
        try {
            const rawData = localStorage.getItem(this.#storageKey);
            if (!rawData) return [];

            const projectsData = JSON.parse(rawData);
            if (!Array.isArray(projectsData)) {
                console.error('Storage.loadProjects: Invalid data format in localStorage');
                return [];
            }

            const validProjects = [];
            for (const projectData of projectsData) {
                try {
                    const project = Project.fromJSON(projectData);
                    if (project !== null) {
                        validProjects.push(project);
                    }
                } catch (projectError) {
                    console.error('Storage.loadProjects: Skipping invalid project', projectError);
                }
            }
            return validProjects;
        } catch (e) {
            console.error('Storage.loadProjects: Failed to load projects', e);
            return [];
        }
    }

    /**
     * Clear all projects from localStorage.
     * @returns {boolean} True if clear successful, false otherwise
     */
    clearProjects() {
        try {
            localStorage.removeItem(this.#storageKey);
            return true;
        } catch (e) {
            console.error('Storage.clearProjects: Failed to clear projects', e);
            return false;
        }
    }
}

export default Storage;