import AppController from './controllers/AppController.js';
import Project from './models/Project.js';
import Storage from './utils/Storage.js';

// ===========================================
// PROJECT OPERATIONS TESTS
// ===========================================
{
    console.log('=== TESTING PROJECT OPERATIONS ===\n');

    // Test AppController initial state
    const app = new AppController();
    console.log('1. Created AppController');
    console.log('   Current project:', app.currentProject?.name);
    console.log('   Total projects:', app.getProjects().length);

    // Test createProject()
    console.log('\n2. Creating new projects...');
    const workProject = app.createProject('Work');
    const personalProject = app.createProject('Personal');
    console.log('   Created:', workProject.name);
    console.log('   Created:', personalProject.name);
    console.log('   Total projects now:', app.getProjects().length);

    // Test getProjects()
    console.log('\n3. All projects:');
    app.getProjects().forEach(p => {
        console.log('   -', p.name, '(id:', p.id + ')');
    });

    // Test switchProjects()
    console.log('\n4. Switching to Work project...');
    app.switchProject(workProject.id);
    console.log('   Current project now:', app.currentProject.name);

    // Test valid deleteProject()
    console.log('\n5. Deleting Personal project...');
    app.removeProject(personalProject.id);
    console.log('   Projects remaining:', app.getProjects().length);
    console.log('   Project names:', app.getProjects().map(p => p.name).join(', '));

    // Test invalid deleteProject()
    console.log('\n6. Trying to delete Inbox...');
    const inbox = app.getProjects().find(p => p.name === 'Inbox');
    const result = app.removeProject(inbox.id);
    console.log('   Delete result:', result);
    console.log('   Inbox still exists?', app.getProjects().some(p => p.name === 'Inbox'));

    console.log('\n=== PROJECT OPERATIONS COMPLETE ===\n');
}

// ===========================================
// TASK OPERATIONS TESTS
// ===========================================
{
    console.log('=== TESTING TASK OPERATIONS ===\n');

    // Fresh app instance for task tests
    const app = new AppController();
    const workProject = app.createProject('Work');
    app.switchProject(workProject.id);
    console.log('Setup: Created Work project and switched to it\n');

    // Test createTask()
    console.log('7. Creating tasks in Work project...');
    const task1 = app.createTask({
        title: 'Review quarterly report',
        description: 'Q4 2024 financials',
        priority: 'urgent-important'
    });
    console.log('   Created task:', task1.title);
    console.log('   Task ID:', task1.id);
    console.log('   Priority:', task1.priority);

    const task2 = app.createTask({
        title: 'Team meeting',
        dueDate: new Date('2025-11-01'),
        priority: 'not-urgent-important'
    });
    console.log('   Created task:', task2.title);
    console.log('   Due date:', task2.dueDate);

    const task3 = app.createTask({
        title: 'Order supplies'
    });
    console.log('   Created task:', task3.title);
    console.log('   Tasks in Work project:', app.currentProject.getTopLevelTasks().length);

    // Test updateTask()
    console.log('\n8. Updating task...');
    console.log('   Original title:', task1.title);
    console.log('   Original description:', task1.description);
    app.updateTask(task1.id, {
        title: 'Review Q4 report ASAP',
        description: 'Updated: Need by Monday',
        priority: 'urgent-important'
    });
    console.log('   Updated title:', task1.title);
    console.log('   Updated description:', task1.description);

    // Test toggleTaskComplete()
    console.log('\n9. Toggling task completion...');
    console.log('   Task2 complete status before:', task2.isComplete);
    const newStatus = app.toggleTaskComplete(task2.id);
    console.log('   Task2 complete status after:', task2.isComplete);
    console.log('   Returned status:', newStatus);
    app.toggleTaskComplete(task2.id);
    console.log('   Toggled back:', task2.isComplete);

    // Test deleteTask()
    console.log('\n10. Deleting task...');
    console.log('   Tasks before delete:', app.currentProject.getTopLevelTasks().length);
    console.log('   Task titles:', app.currentProject.getTopLevelTasks().map(t => t.title).join(', '));
    const deleted = app.deleteTask(task3.id);
    console.log('   Deleted task:', deleted?.title);
    console.log('   Tasks after delete:', app.currentProject.getTopLevelTasks().length);
    console.log('   Remaining titles:', app.currentProject.getTopLevelTasks().map(t => t.title).join(', '));

    // Test error handling
    console.log('\n11. Testing error cases...');
    console.log('   Trying to update non-existent task...');
    try {
        app.updateTask('fake-id', { title: 'Should fail' });
        console.log('   ERROR: Should have thrown!');
    } catch (error) {
        console.log('   Caught error (expected):', error.message);
    }

    console.log('   Trying to create task without title...');
    try {
        app.createTask({ description: 'No title here' });
        console.log('   ERROR: Should have thrown!');
    } catch (error) {
        console.log('   Caught error (expected):', error.message);
    }

    console.log('   Trying to toggle non-existent task...');
    try {
        app.toggleTaskComplete('another-fake-id');
        console.log('   ERROR: Should have thrown!');
    } catch (error) {
        console.log('   Caught error (expected):', error.message);
    }

    // Test tasks in different projects
    console.log('\n12. Testing tasks stay with their projects...');
    console.log('   Current project:', app.currentProject.name);
    console.log('   Tasks in Work:', app.currentProject.getTopLevelTasks().length);

    const inbox = app.getProjects().find(p => p.name === 'Inbox');
    app.switchProject(inbox.id);
    console.log('   Switched to:', app.currentProject.name);
    console.log('   Tasks in Inbox:', app.currentProject.getTopLevelTasks().length);

    const inboxTask = app.createTask({
        title: 'Random thought',
        description: 'Process this later'
    });
    console.log('   Created in Inbox:', inboxTask.title);
    console.log('   Tasks in Inbox now:', app.currentProject.getTopLevelTasks().length);

    app.switchProject(workProject.id);
    console.log('   Back to Work project');
    console.log('   Tasks in Work (should be unchanged):', app.currentProject.getTopLevelTasks().length);

    console.log('\n=== TASK OPERATIONS COMPLETE ===');
    console.log('Final state:');
    app.getProjects().forEach(p => {
        console.log(`   ${p.name}: ${p.getTopLevelTasks().length} tasks`);
    });
}

// ===========================================
// STORAGE OPERATIONS TESTS
// ===========================================
{
    console.log('=== TESTING STORAGE OPERATIONS ===\n');
    
    // Test saveProjects()
    console.log('1. Testing saveProjects()...');
    const storage = new Storage();
    const testProject = new Project('Test Project');
    const testProject2 = new Project('Another Project');
    
    const result = storage.saveProjects([testProject, testProject2]);
    console.log('   Save result:', result);
    console.log('   Check DevTools > Application > Local Storage');
    console.log('   Key should be: todoAppProjects');
    console.log('   Value should contain both projects as JSON');
    
    console.log('\n=== STORAGE OPERATIONS COMPLETE ===\n');
}