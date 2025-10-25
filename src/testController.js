// import AppController from './controllers/AppController.js';
// import Project from './models/Project.js';
// import Storage from './utils/Storage.js';
// import Task from './models/Task.js';

// // ===========================================
// // PROJECT OPERATIONS TESTS
// // ===========================================
// {
//     console.log('=== TESTING PROJECT OPERATIONS ===\n');

//     // Test AppController initial state
//     const app = new AppController();
//     console.log('1. Created AppController');
//     console.log('   Current project:', app.currentProject?.name);
//     console.log('   Total projects:', app.getProjects().length);

//     // Test createProject()
//     console.log('\n2. Creating new projects...');
//     const workProject = app.createProject('Work');
//     const personalProject = app.createProject('Personal');
//     console.log('   Created:', workProject.name);
//     console.log('   Created:', personalProject.name);
//     console.log('   Total projects now:', app.getProjects().length);

//     // Test getProjects()
//     console.log('\n3. All projects:');
//     app.getProjects().forEach(p => {
//         console.log('   -', p.name, '(id:', p.id + ')');
//     });

//     // Test switchProjects()
//     console.log('\n4. Switching to Work project...');
//     app.switchProject(workProject.id);
//     console.log('   Current project now:', app.currentProject.name);

//     // Test valid deleteProject()
//     console.log('\n5. Deleting Personal project...');
//     app.removeProject(personalProject.id);
//     console.log('   Projects remaining:', app.getProjects().length);
//     console.log('   Project names:', app.getProjects().map(p => p.name).join(', '));

//     // Test invalid deleteProject()
//     console.log('\n6. Trying to delete Inbox...');
//     const inbox = app.getProjects().find(p => p.name === 'Inbox');
//     const result = app.removeProject(inbox.id);
//     console.log('   Delete result:', result);
//     console.log('   Inbox still exists?', app.getProjects().some(p => p.name === 'Inbox'));

//     console.log('\n=== PROJECT OPERATIONS COMPLETE ===\n');
// }

// // ===========================================
// // TASK OPERATIONS TESTS
// // ===========================================
// {
//     console.log('=== TESTING TASK OPERATIONS ===\n');

//     // Fresh app instance for task tests
//     const app = new AppController();
//     const workProject = app.createProject('Work');
//     app.switchProject(workProject.id);
//     console.log('Setup: Created Work project and switched to it\n');

//     // Test createTask()
//     console.log('7. Creating tasks in Work project...');
//     const task1 = app.createTask({
//         title: 'Review quarterly report',
//         description: 'Q4 2024 financials',
//         priority: 'urgent-important'
//     });
//     console.log('   Created task:', task1.title);
//     console.log('   Task ID:', task1.id);
//     console.log('   Priority:', task1.priority);

//     const task2 = app.createTask({
//         title: 'Team meeting',
//         dueDate: new Date('2025-11-01'),
//         priority: 'not-urgent-important'
//     });
//     console.log('   Created task:', task2.title);
//     console.log('   Due date:', task2.dueDate);

//     const task3 = app.createTask({
//         title: 'Order supplies'
//     });
//     console.log('   Created task:', task3.title);
//     console.log('   Tasks in Work project:', app.currentProject.getTopLevelTasks().length);

//     // Test updateTask()
//     console.log('\n8. Updating task...');
//     console.log('   Original title:', task1.title);
//     console.log('   Original description:', task1.description);
//     app.updateTask(task1.id, {
//         title: 'Review Q4 report ASAP',
//         description: 'Updated: Need by Monday',
//         priority: 'urgent-important'
//     });
//     console.log('   Updated title:', task1.title);
//     console.log('   Updated description:', task1.description);

//     // Test toggleTaskComplete()
//     console.log('\n9. Toggling task completion...');
//     console.log('   Task2 complete status before:', task2.isComplete);
//     const newStatus = app.toggleTaskComplete(task2.id);
//     console.log('   Task2 complete status after:', task2.isComplete);
//     console.log('   Returned status:', newStatus);
//     app.toggleTaskComplete(task2.id);
//     console.log('   Toggled back:', task2.isComplete);

//     // Test deleteTask()
//     console.log('\n10. Deleting task...');
//     console.log('   Tasks before delete:', app.currentProject.getTopLevelTasks().length);
//     console.log('   Task titles:', app.currentProject.getTopLevelTasks().map(t => t.title).join(', '));
//     const deleted = app.deleteTask(task3.id);
//     console.log('   Deleted task:', deleted?.title);
//     console.log('   Tasks after delete:', app.currentProject.getTopLevelTasks().length);
//     console.log('   Remaining titles:', app.currentProject.getTopLevelTasks().map(t => t.title).join(', '));

//     // Test error handling
//     console.log('\n11. Testing error cases...');
//     console.log('   Trying to update non-existent task...');
//     try {
//         app.updateTask('fake-id', { title: 'Should fail' });
//         console.log('   ERROR: Should have thrown!');
//     } catch (error) {
//         console.log('   Caught error (expected):', error.message);
//     }

//     console.log('   Trying to create task without title...');
//     try {
//         app.createTask({ description: 'No title here' });
//         console.log('   ERROR: Should have thrown!');
//     } catch (error) {
//         console.log('   Caught error (expected):', error.message);
//     }

//     console.log('   Trying to toggle non-existent task...');
//     try {
//         app.toggleTaskComplete('another-fake-id');
//         console.log('   ERROR: Should have thrown!');
//     } catch (error) {
//         console.log('   Caught error (expected):', error.message);
//     }

//     // Test tasks in different projects
//     console.log('\n12. Testing tasks stay with their projects...');
//     console.log('   Current project:', app.currentProject.name);
//     console.log('   Tasks in Work:', app.currentProject.getTopLevelTasks().length);

//     const inbox = app.getProjects().find(p => p.name === 'Inbox');
//     app.switchProject(inbox.id);
//     console.log('   Switched to:', app.currentProject.name);
//     console.log('   Tasks in Inbox:', app.currentProject.getTopLevelTasks().length);

//     const inboxTask = app.createTask({
//         title: 'Random thought',
//         description: 'Process this later'
//     });
//     console.log('   Created in Inbox:', inboxTask.title);
//     console.log('   Tasks in Inbox now:', app.currentProject.getTopLevelTasks().length);

//     app.switchProject(workProject.id);
//     console.log('   Back to Work project');
//     console.log('   Tasks in Work (should be unchanged):', app.currentProject.getTopLevelTasks().length);

//     console.log('\n=== TASK OPERATIONS COMPLETE ===');
//     console.log('Final state:');
//     app.getProjects().forEach(p => {
//         console.log(`   ${p.name}: ${p.getTopLevelTasks().length} tasks`);
//     });
// }

// // ===========================================
// // STORAGE OPERATIONS TESTS
// // ===========================================
// {
//     console.log('=== TESTING STORAGE OPERATIONS ===\n');

//     // Test saveProjects()
//     console.log('1. Testing saveProjects()...');
//     const storage = new Storage();
//     const testProject = new Project('Test Project');
//     const testProject2 = new Project('Another Project');

//     const result = storage.saveProjects([testProject, testProject2]);
//     console.log('   Save result:', result);
//     console.log('   Check DevTools > Application > Local Storage');
//     console.log('   Key should be: todoAppProjects');
//     console.log('   Value should contain both projects as JSON');

//     // Test loadProjects() - empty localStorage
//     console.log('\n2. Testing loadProjects() with no existing data...');
//     localStorage.removeItem('todoAppProjects');
//     const emptyLoad = storage.loadProjects();
//     console.log('   Result is array?', Array.isArray(emptyLoad));
//     console.log('   Array length:', emptyLoad.length);
//     console.log('   Should be empty array:', emptyLoad);

//     // Test loadProjects() - valid data exists
//     console.log('\n3. Testing loadProjects() with valid data...');
//     // First save some projects
//     const project1 = new Project('Saved Project 1');
//     const project2 = new Project('Saved Project 2');
//     // Add a task to verify complete reconstruction
//     project1.addTask(new Task('Sample Task', 'With description'));

//     storage.saveProjects([project1, project2]);
//     console.log('   Saved 2 projects to localStorage');

//     // Now load them back
//     const loadedProjects = storage.loadProjects();
//     console.log('   Loaded projects count:', loadedProjects.length);
//     console.log('   First project name:', loadedProjects[0]?.name);
//     console.log('   Second project name:', loadedProjects[1]?.name);
//     console.log('   Are they Project instances?', loadedProjects[0] instanceof Project);
//     console.log('   First project tasks:', loadedProjects[0]?.getTopLevelTasks().length);
//     console.log('   Task title:', loadedProjects[0]?.getTopLevelTasks()[0]?.title);

//     // Test loadProjects() - corrupted JSON
//     console.log('\n4. Testing loadProjects() with corrupted JSON...');
//     localStorage.setItem('todoAppProjects', 'this is not valid JSON {]');
//     const corruptedLoad = storage.loadProjects();
//     console.log('   Result is array?', Array.isArray(corruptedLoad));
//     console.log('   Array length:', corruptedLoad.length);
//     console.log('   Should be empty array:', corruptedLoad);

//     // Test loadProjects() - invalid data format (not array)
//     console.log('\n5. Testing loadProjects() with invalid data format...');
//     localStorage.setItem('todoAppProjects', JSON.stringify({ notAnArray: true }));
//     const invalidFormatLoad = storage.loadProjects();
//     console.log('   Result is array?', Array.isArray(invalidFormatLoad));
//     console.log('   Array length:', invalidFormatLoad.length);
//     console.log('   Should be empty array:', invalidFormatLoad);

//     // Test loadProjects() - partially invalid data
//     console.log('\n6. Testing loadProjects() with partially invalid project data...');
//     const validProjectData = { id: 'valid-id', name: 'Valid Project', tasks: [] };
//     const invalidProjectData = { id: 'bad-id' }; // Missing required 'name' property
//     localStorage.setItem('todoAppProjects', JSON.stringify([validProjectData, invalidProjectData]));
//     const partialLoad = storage.loadProjects();
//     console.log('   Projects loaded:', partialLoad.length);
//     console.log('   Should have filtered out invalid project');
//     console.log('   Valid project name:', partialLoad[0]?.name);

//     // Test clearProjects()
//     console.log('\n7. Testing clearProjects()...');
//     // First ensure we have data in localStorage
//     const clearTestProject = new Project('Project to Clear');
//     storage.saveProjects([clearTestProject]);
//     console.log('   Saved a project to localStorage');
//     console.log('   localStorage has data?', localStorage.getItem('todoAppProjects') !== null);

//     // Now clear it
//     const clearResult = storage.clearProjects();
//     console.log('   Clear result:', clearResult);
//     console.log('   localStorage data after clear:', localStorage.getItem('todoAppProjects'));
//     console.log('   Should be null:', localStorage.getItem('todoAppProjects') === null);

//     // Verify loadProjects returns empty array after clear
//     const afterClearLoad = storage.loadProjects();
//     console.log('   Projects after clear:', afterClearLoad.length);
//     console.log('   Should be empty array:', afterClearLoad);

//     console.log('\n=== STORAGE OPERATIONS COMPLETE ===\n');
// }

// // ===========================================
// // STORAGE PERSISTENCE TESTS
// // ===========================================
// {
//     console.log('=== TESTING STORAGE PERSISTENCE ===\n');

//     // Clean slate for testing
//     const storage = new Storage();
//     storage.clearProjects();

//     // Test 1: Data persists across refresh
//     console.log('1. Testing data persistence across refresh...');

//     // Create initial data
//     const app1 = new AppController();
//     console.log('   Initial state:');
//     console.log('   - Projects:', app1.getProjects().map(p => p.name));

//     // Add projects
//     const workProject = app1.createProject('Work');
//     const personalProject = app1.createProject('Personal');
//     console.log('   Added projects:', app1.getProjects().map(p => p.name));

//     // Add tasks to Work project
//     app1.switchProject(workProject.id);
//     const task1 = app1.createTask({
//         title: 'Quarterly review',
//         description: 'Prepare Q1 report',
//         priority: 'urgent-important'
//     });
//     const task2 = app1.createTask({
//         title: 'Team meeting',
//         dueDate: new Date('2025-11-01')
//     });
//     console.log('   Added tasks to Work:', app1.currentProject.getTopLevelTasks().map(t => t.title));

//     // Add subtask
//     const subtask = app1.createSubtask(task1.id, {
//         title: 'Gather data',
//         priority: 'urgent-important'
//     });
//     console.log('   Added subtask to first task');

//     // Add tasks to Personal project
//     app1.switchProject(personalProject.id);
//     app1.createTask({
//         title: 'Grocery shopping',
//         description: 'Weekend supplies'
//     });
//     console.log('   Added task to Personal');

//     // Mark a task complete
//     app1.toggleTaskComplete(app1.currentProject.getTopLevelTasks()[0].id);
//     console.log('   Marked Personal task as complete');

//     console.log('\n   Simulating page refresh...\n');

//     // Load in new instance (simulates page refresh)
//     const app2 = new AppController();
//     console.log('   After refresh:');
//     console.log('   - Projects:', app2.getProjects().map(p => p.name));
//     console.log('   - Current project:', app2.currentProject.name);

//     // Verify Work project data
//     const loadedWork = app2.getProjects().find(p => p.name === 'Work');
//     app2.switchProject(loadedWork.id);
//     const workTasks = app2.currentProject.getTopLevelTasks();
//     console.log('   - Work tasks:', workTasks.map(t => t.title));
//     console.log('   - First task has subtasks?', workTasks[0].hasSubtasks());
//     console.log('   - Subtask title:', workTasks[0].getSubtasks()[0]?.title);

//     // Verify Personal project data
//     const loadedPersonal = app2.getProjects().find(p => p.name === 'Personal');
//     app2.switchProject(loadedPersonal.id);
//     const personalTasks = app2.currentProject.getTopLevelTasks();
//     console.log('   - Personal tasks:', personalTasks.map(t => t.title));
//     console.log('   - Task completion status:', personalTasks[0].isComplete);

//     console.log('\n   ✓ Data persisted correctly across refresh');

//     // Test 2: Inbox recreates if all projects deleted
//     console.log('\n2. Testing Inbox recreation when all projects deleted...');

//     // Start fresh
//     storage.clearProjects();
//     const app3 = new AppController();
//     console.log('   Starting with:', app3.getProjects().map(p => p.name));

//     // Add some projects
//     const tempProject1 = app3.createProject('Temporary 1');
//     const tempProject2 = app3.createProject('Temporary 2');
//     console.log('   Added projects:', app3.getProjects().map(p => p.name));

//     // Try to delete Inbox (should fail)
//     const inbox = app3.getProjects().find(p => p.name === 'Inbox');
//     const inboxDeleteResult = app3.removeProject(inbox.id);
//     console.log('   Tried to delete Inbox, result:', inboxDeleteResult);
//     console.log('   Projects after Inbox delete attempt:', app3.getProjects().map(p => p.name));

//     // Delete the temporary projects
//     app3.removeProject(tempProject1.id);
//     app3.removeProject(tempProject2.id);
//     console.log('   After deleting temp projects:', app3.getProjects().map(p => p.name));
//     console.log('   Inbox still exists?', app3.getProjects().some(p => p.name === 'Inbox'));

//     // Verify persistence
//     const app4 = new AppController();
//     console.log('   After reload:', app4.getProjects().map(p => p.name));
//     console.log('   Current project:', app4.currentProject?.name);

//     console.log('\n   ✓ Inbox cannot be deleted and persists correctly');

//     // Test 3: Recovery from corrupted localStorage
//     console.log('\n3. Testing recovery from corrupted localStorage...');

//     // Test various corruption scenarios
//     console.log('   Testing invalid JSON...');
//     localStorage.setItem('todoAppProjects', 'this is not valid JSON {]');
//     const app5 = new AppController();
//     console.log('   - Projects after invalid JSON:', app5.getProjects().map(p => p.name));
//     console.log('   - Has Inbox?', app5.getProjects().some(p => p.name === 'Inbox'));
//     console.log('   - Recovered: ✓');

//     console.log('\n   Testing non-array data...');
//     localStorage.setItem('todoAppProjects', JSON.stringify({ notAnArray: true }));
//     const app6 = new AppController();
//     console.log('   - Projects after non-array:', app6.getProjects().map(p => p.name));
//     console.log('   - Has Inbox?', app6.getProjects().some(p => p.name === 'Inbox'));
//     console.log('   - Recovered: ✓');

//     console.log('\n   Testing partially corrupt project data...');
//     const validProject = {
//         id: 'valid-id',
//         name: 'Valid Project',
//         tasks: []
//     };
//     const corruptProject = {
//         id: 'bad-id',
//         // Missing required 'name' field
//         tasks: null
//     };
//     localStorage.setItem('todoAppProjects', JSON.stringify([validProject, corruptProject]));
//     const app7 = new AppController();
//     console.log('   - Projects loaded:', app7.getProjects().map(p => p.name));
//     console.log('   - Loaded valid project?', app7.getProjects().some(p => p.name === 'Valid Project'));
//     console.log('   - Skipped corrupt project: ✓');

//     console.log('\n   Testing empty localStorage...');
//     localStorage.removeItem('todoAppProjects');
//     const app8 = new AppController();
//     console.log('   - Projects with no localStorage:', app8.getProjects().map(p => p.name));
//     console.log('   - Created Inbox?', app8.getProjects().some(p => p.name === 'Inbox'));
//     console.log('   - Handled gracefully: ✓');

//     console.log('\n   ✓ All corruption scenarios handled - Inbox always created');

//     // Final cleanup
//     storage.clearProjects();
//     console.log('\n4. Final cleanup complete');

//     console.log('\n=== STORAGE PERSISTENCE TESTS COMPLETE ===\n');
// }