=>Prompt for gemini

create a task manager web application with using postsql/mongodb as database the application should allow the user to create,view,edit,delete and a marker that is task completed or pending it should have 3 fields title, description ,priority(low/medium/high) ,status and creation date of the task 

go for an alternative for mongodb

is there any site for which can help me see the database so i dont need to dow the postsql?

=>changes
ok so make it so that after addition of the tasks it is sorted by their priority high to low 

ok done now add a filter for completed task and pending tasks

=>after review

in form tasks make it so that blank is not accepted i mean that if there is nothing written then error will be shown but if i hit spacebar it will think that something is there so no error is shown , so i want this to be fixed and make a proper file structre 

styles is remaining and add filters for priority and have the order of showing the tasks as last created and when the task is completed add the time when it was completed to the table as well

make it so that when completed the task cannot be edited 

ok so now lets change the ui

lets add deadline date and time for a task and change ui  its better then last time but still can be improved 

the due_date is not updated in the table 

why is connected shown ?

i tried to make some changes in the url but it did not show disconnected 

Database connection error: error: (ECIRCUITBREAKER) too many authentication failures, new connections are temporarily blocked
    at C:\Users\Welcome\OneDrive\Desktop\task\task-manager\node_modules\pg-pool\index.js:45:11
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async initDB (C:\Users\Welcome\OneDrive\Desktop\task\task-manager\src\config\db.js:35:5) {
  length: 112,
  severity: 'FATAL',
  code: 'XX000',
  detail: undefined,
  hint: undefined,
  position: undefined,
  internalPosition: undefined,
  internalQuery: undefined,
  where: undefined,
  schema: undefined,
  table: undefined,
  column: undefined,
  dataType: undefined,
  constraint: undefined,
  file: undefined,
  line: undefined,
  routine: undefined
}
