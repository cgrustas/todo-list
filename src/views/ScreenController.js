/**
 * Handles all DOM manipulation and user interface updates for the todo list.
 * Receives state from AppController and translates it to visual representation.
 */
class ScreenController {
    #appController;
    #projectsContainer;
    #tasksContainer;
    #projectHeader;

    /**
     * Create a new ScreenController.
     * @param {AppController} appController - The app controller instance
     * @throws {Error} If appController is not provided
     */
    constructor(appController) {
        if (!appController) {
            throw new Error('ScreenController constructor: appController is required');
        }

        // Store AppController reference
        this.#appController = appController;

        // Cache DOM elements
        this.#projectsContainer = document.querySelector('.projects-container');
        this.#tasksContainer = document.querySelector('.tasks-container');
        this.#projectHeader = document.querySelector('.project-header');

        // Validate DOM elements exist
        if (!this.#projectsContainer) {
            throw new Error('ScreenController: Could not find .projects-container element');
        }
        if (!this.#tasksContainer) {
            throw new Error('ScreenController: Could not find .tasks-container element');
        }
        if (!this.#projectHeader) {
            throw new Error('ScreenController: Could not find .project-header element');
        }
    }

    /**
     * Update the entire screen to reflect current application state.
     * This method orchestrates all rendering methods for a complete UI refresh.
     */
    updateScreen() {
        // TODO: Call rendering methods here
    }

    /**
     * Render the project list in the sidebar.
     * Displays all projects with the current project highlighted.
     */
    renderProjects() {
        // Clear the projects container
        this.#projectsContainer.textContent = '';

        // Get all projects from AppController
        const projects = this.#appController.getProjects();
        const currentProject = this.#appController.currentProject;

        // Create the project list container
        const projectList = document.createElement('ul');
        projectList.className = 'project-list';

        // Loop through projects and create list items
        projects.forEach(project => {
            const listItem = document.createElement('li');
            listItem.className = 'project-item';
            listItem.dataset.projectId = project.id;
            
            // Add active class if this is the current project
            if (currentProject && project.id === currentProject.id) {
                listItem.classList.add('active');
            }

            // Add project name
            listItem.textContent = project.name;

            projectList.appendChild(listItem);
        });

        // Append the list to the container
        this.#projectsContainer.appendChild(projectList);
    }
}

export default ScreenController;