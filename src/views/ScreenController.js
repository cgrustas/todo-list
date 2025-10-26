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
        this.renderProjects();
        this.renderTasks();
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

    /**
     * Render the task list for the current project.
     * Displays all tasks including nested subtasks in the current project.
     */
    renderTasks() {
        // Clear the tasks container
        this.#tasksContainer.textContent = '';

        // Get current project from AppController
        const currentProject = this.#appController.currentProject;

        // Create the task list container element
        const taskList = document.createElement('ul');
        taskList.className = 'task-list';

        // Render each top-level task and its subtasks
        const tasks = currentProject.getTopLevelTasks();
        tasks.forEach(task => {
            const taskElement = this.#createTaskElement(task);
            taskList.appendChild(taskElement);
        });

        // Append the list to the container
        this.#tasksContainer.appendChild(taskList);
    }

    /**
     * Create a task element with all its subtasks recursively.
     * @param {Task} task - The task to create an element for
     * @returns {HTMLElement} The created task list item element
     */
    #createTaskElement(task) {
        // Create the list item for this task
        const listItem = document.createElement('li');
        
        // Create the task content container
        const taskArticle = document.createElement('article');
        taskArticle.className = 'task-item';
        taskArticle.dataset.taskId = task.id;
        taskArticle.dataset.isComplete = task.isComplete;
        taskArticle.dataset.hasSubtasks = task.hasSubtasks();
        
        // Add priority data attribute if task has a priority
        if (task.priority) {
            taskArticle.dataset.priority = task.priority;
        }
        
        taskArticle.textContent = task.title;
        
        listItem.appendChild(taskArticle);

        // If task has subtasks, recursively create elements for them
        if (task.hasSubtasks()) {
            const subtaskList = document.createElement('ul');
            subtaskList.className = 'subtask-list';
            
            task.getSubtasks().forEach(subtask => {
                const subtaskElement = this.#createTaskElement(subtask);
                subtaskList.appendChild(subtaskElement);
            });
            
            listItem.appendChild(subtaskList);
        }

        return listItem;
    }
}

export default ScreenController;