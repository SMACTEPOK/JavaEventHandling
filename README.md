Laboratory Work No. 8: Event Handling & Event Delegation
Course: Web Programming and Web Design
University: Kherson National Technical University
Faculty: Information Technologies and Design
Department: Software and Technologies
Group: 2PR1
Author: O.O. Korniienko
Instructor: O.S. Komisarov
Year: 2026

Project Description
This laboratory work focuses on Event Handling and Event Delegation through the development of a fully functional Task Manager web application. The project demonstrates deep understanding of:

Event Bubbling & Capturing – Three phases of event propagation

Event Delegation – Single handler for dynamic elements

Custom Events (CustomEvent) – Component communication without direct dependencies

Keyboard Events – Global shortcuts (Ctrl+N, Ctrl+F, Delete, Escape)

Dropdown Menu – Proper closing when clicking outside

Notification System – Queue-based messages with 4 types (success, error, warning, info)

Inline Editing – Task text editing with button locking

Real-time Filtering & Search – Filter by status (all, active, completed) + search

Persistent Storage – All tasks saved to localStorage

Key Features
Feature	Description
Add Tasks	Create new tasks with max 100 characters + character counter
Delete Tasks	Remove individual tasks via delete button or dropdown menu
Toggle Status	Mark tasks as completed/uncompleted with checkbox
Inline Editing	Click Edit button or use keyboard (Enter to save, Escape to cancel)
Task Selection	Single click selects a task (visual highlight, supports Delete key)
Filtering	All / Active / Completed – active filter button is highlighted
Search	Real-time search across task titles
Dropdown Menu	Priority selection + delete option, closes on outside click or Escape
Keyboard Shortcuts	Ctrl+N (focus new task), Ctrl+F (focus search), Delete (delete selected), Escape (close dropdown/cancel edit)
Notifications	Queue-based system with auto-dismiss (3 sec) and manual close
Clear Completed	Remove all completed tasks at once
Reset Examples	Restore 12 example tasks
Statistics	Total / Active / Completed counts updating in real time
localStorage	Automatic save/load, no data loss on page refresh
Technologies Used
HTML5 – Semantic markup with ARIA attributes

CSS3 – Flexbox, Grid, animations (slideIn, fadeOut), responsive design

JavaScript (ES6+) – Event handling, delegation, CustomEvent, closures

FontAwesome (via Unicode/emoji) – Visual icons

localStorage API – Persistent data storage

Project Structure

lab8_task_manager/
├── index.html          # Main HTML structure
├── style.css           # Styles, animations, responsive design
├── app.js              # Application logic (事件处理, delegation, CustomEvent)
└── README.md           # Documentation

How to Run
Clone the repository or download all three files into the same folder.

Open index.html in any modern web browser (Chrome, Firefox, Edge, Safari).

No web server is required – the application runs entirely client-side.

Note: The application uses localStorage, so your tasks persist even after closing the browser.

Usage Examples
Adding a Task
Type a task name in the input field (max 100 characters)

Press Enter or click + Add button

Character counter shows remaining characters in real time

Filtering Tasks
Click All – shows every task

Click Active – shows only incomplete tasks

Click Completed – shows only completed tasks

Searching Tasks
Type in the search field – the list updates instantly with matching tasks

Editing a Task
Click Edit button → text becomes editable input field

Press Enter to save, Escape to cancel, or click outside

Deleting a Task
Click Del button → task is removed (with confirmation notification)

OR select a task (click on it) and press Delete key

OR click ... button → select "Видалити задачу" from dropdown

Keyboard Shortcuts
Shortcut	Action
Ctrl+N	Focus on "New Task" input field
Ctrl+F	Focus on search input field
Delete	Delete the currently selected task
Escape	Close dropdown or cancel inline editing
Notifications
After any action (add, delete, edit, toggle, clear), a notification appears in the bottom-right corner

Notifications auto-dismiss after 3 seconds or can be closed manually with ✕ button

4 types: success (green), error (red), warning (orange), info (blue)

Clearing Completed Tasks
Click Clear Completed → all completed tasks are removed (with confirmation notification)

Resetting Examples
Click Reset Examples → restores the default 12 example tasks

Event Handling Concepts Demonstrated
Event Bubbling & Capturing
Events in the DOM travel through three phases:

Capturing Phase – from document down to the target element

Target Phase – the event reaches the target element

Bubbling Phase – from the target element back up to document

By default, event handlers execute during the bubbling phase. The third parameter of addEventListener determines the phase: false (default) = bubbling, true = capturing.

Event Delegation
Instead of attaching individual handlers to each dynamic button (Edit, Delete, More), a single handler is attached to the parent container (#taskList). When a click occurs, the handler checks event.target to determine which action was taken.

Advantages:

Memory efficient (one handler vs many)

Automatically works with dynamically added elements

Centralized logic for easier maintenance

event.target vs event.currentTarget
Property	Description
event.target	The deepest element where the event actually occurred (button, icon, span)
event.currentTarget	The element to which the handler is attached (the container)
element.closest()
This method finds the nearest ancestor (including the element itself) matching a CSS selector. Essential for delegation because the user might click on an inner element (icon, span) while we need the parent task card.

const taskItem = e.target.closest('.task-item');  // Gets the parent task card
const deleteBtn = e.target.closest('.delete-btn'); // Checks if click was on delete button

CustomEvent (Publish-Subscribe Pattern)
Custom events enable loose coupling between components. The tasks component publishes events, and the notifications/stats components subscribe to them.

// Publisher (when tasks change)
document.dispatchEvent(new CustomEvent('tasks:changed', {
    detail: { action: 'added', task: newTask },
    bubbles: true
}));

// Subscriber (notification manager)
document.addEventListener('tasks:changed', (e) => {
    const { action, task } = e.detail;
    showNotification('success', `Added: ${task.text}`);
});

Closing Dropdown on Outside Click
A global click listener on document checks if the click occurred outside the dropdown and its trigger button. The setTimeout(..., 0) trick ensures the click that opened the dropdown doesn't immediately close it.

Inline Editing with Button Locking
While editing is active:

All action buttons (Edit, Delete, ...) are disabled (disabled attribute)

The global click handler checks if (activeEditInput) return;

Editing completes on Enter (save) or Escape (cancel)

Keyboard Event Handling
The keydown event listener checks:

e.ctrlKey + e.key === 'n' → focus on new task input

e.ctrlKey + e.key === 'f' → focus on search input

e.key === 'Delete' → delete selected task

e.key === 'Escape' → close dropdown or cancel edit

e.preventDefault() prevents default browser actions (e.g., Ctrl+N opening a new window).

Notification Queue System
New messages are pushed to notifQueue

processQueue() displays messages sequentially

Each notification auto-closes after 3 seconds or manual close

Supports 4 types with different border colors and icons

Screenshots
Initial State
12 example tasks displayed. Statistics: Total 12, Active 5, Completed 7.

Active Filter
Clicking Active shows only incomplete tasks. Active filter button is highlighted in blue.

Search in Real Time
Typing in search field instantly filters the task list without page reload.

Open Dropdown
Clicking ... button opens a dropdown menu with priority selection and delete option.

Notification
After adding a new task, a success notification appears in the bottom-right corner and auto-dismisses after 3 seconds.

Inline Editing
Click Edit button → text converts to input field. Task buttons are locked until editing completes.

Answer to Control Questions
1. What are the three phases an event passes through during DOM processing, and what is their execution order?
Every DOM event (click, keydown, etc.) passes through three sequential phases:

Capturing Phase – Starts at document root and travels down the DOM tree to the target element. Handlers registered with {capture: true} execute here.

Target Phase – The event reaches the exact element where the user action occurred. Handlers attached directly to the target execute.

Bubbling Phase – Travels back up from the target element to document. Handlers registered without capture (default) execute here.

Order: Capture → Target → Bubble

2. What is the difference between event.target and event.currentTarget?
Property	Description	Changes during bubbling?
event.target	The deepest element that received the event (the actual clicked element)	No – always the original target
event.currentTarget	The element the handler is attached to (the one we called addEventListener on)	Yes – changes as the event bubbles
Example: If a handler is attached to #taskList and the user clicks a Delete button inside a task card, event.target points to the Delete button, while event.currentTarget points to #taskList.

3. What happens when event.stopPropagation() is called, and how is it different from event.preventDefault()?
Method	Purpose	Effect
stopPropagation()	Stops event propagation through the DOM tree	Prevents parent/child handlers from executing
preventDefault()	Prevents the browser's default behavior	Form submission, link navigation, context menu, etc.
Key difference: stopPropagation() affects event flow; preventDefault() affects default browser behavior. They can be used together.

4. What advantages does event delegation provide over attaching individual handlers to each element?
Memory efficiency – One handler instead of N handlers (1000 tasks → 1 handler vs 3000 handlers)

Dynamic content support – Automatically works with elements added after page load

Simplified code – Centralized logic is easier to maintain and debug

Reduced risk of memory leaks – No need to manually remove handlers when elements are deleted

5. How does element.closest() help implement event delegation?
element.closest() searches up the DOM tree from the current element and returns the nearest ancestor matching a CSS selector. This is essential because:

event.target might be a deep inner element (icon inside a button, text span)

We need the task card or button regardless of what exactly was clicked

const taskItem = e.target.closest('.task-item');    // Always gets the task card
const isDelete = e.target.closest('.delete-btn');   // Checks if click was on delete button

6. How do you implement closing a dropdown when clicking outside?
Algorithm:

Create and show dropdown when trigger button is clicked

Use setTimeout(..., 0) to add a global click listener on document

In the global handler, check if event.target is inside the dropdown or trigger button

If NOT inside → close the dropdown and remove the global listener

Why setTimeout(..., 0)? Without it, the click that opened the dropdown would immediately close it.

7. What keyboard modifier properties are available on the event object?
Property	Key	Windows/Linux	macOS
ctrlKey	Control	Ctrl	Control
shiftKey	Shift	Shift	Shift
altKey	Alt/Option	Alt	Option
metaKey	Windows/Command	Windows	Command
Usage: if (e.ctrlKey && e.key === 'n') focusNewTask();

8. Why is event.preventDefault() needed when handling keyboard combinations?
Without preventDefault(), the browser would execute its default action alongside (or instead of) your custom logic:

Shortcut	Default Browser Action
Ctrl+N	Open new browser window
Ctrl+F	Open find/search bar
Ctrl+S	Save HTML page
Delete	Delete file (in file inputs)
Calling preventDefault() tells the browser: "Don't execute your default behavior – let me handle it."

9. What parameters does the CustomEvent constructor accept?
javascript
new CustomEvent(eventType, options);
Parameter	Required	Description
eventType	Yes	String name of the event (e.g., "tasks:changed")
options	No	Optional configuration object
Options object properties:

Property	Type	Default	Description
detail	any	null	Custom data passed with the event
bubbles	boolean	false	Whether the event bubbles up the DOM
cancelable	boolean	false	Whether preventDefault() can be called
10. Why is setTimeout with zero delay necessary when implementing dropdown close on outside click?
The setTimeout(..., 0) trick is needed because:

User clicks trigger button → click event starts bubbling

We create and show the dropdown synchronously

If we add the global click listener immediately, it will be triggered by the same click that opened the dropdown

That click target is the trigger button (not inside the dropdown) → dropdown would close instantly

Solution: setTimeout(..., 0) schedules the addition of the global listener after the current click event finishes processing.

11. How can you programmatically trigger an event on an element, and will registered handlers execute?

// Create event
const event = new Event('click', { bubbles: true });

// Dispatch on element
element.dispatchEvent(event);

Yes – registered handlers will execute as if the user triggered them naturally.

Limitations:

Programmatic events have event.isTrusted === false (real user events have true)

Some browser APIs ignore programmatic events for security reasons

12. How do you organize communication between independent components without creating direct dependencies?
Use the Publish-Subscribe pattern via CustomEvent on document:

Publisher (sends events):

document.dispatchEvent(new CustomEvent('tasks:changed', {
    detail: { action: 'added', task: newTask }
}));

Subscriber (listens for events):

document.addEventListener('tasks:changed', (e) => {
    console.log('Action:', e.detail.action);
    showNotification(e.detail.action, e.detail.task);
});

Benefits:

Components don't need references to each other

New subscribers can be added without modifying publishers

Easier testing (components can be tested in isolation)

Prevents circular dependencies

Conclusion
During this laboratory work, I developed a complete Task Manager application that became a practical platform for mastering fundamental event handling principles in JavaScript.

Key achievements:

Event Delegation – Single handler on parent container processes clicks on all dynamic buttons (Edit, Delete, More, checkbox, task selection)

CustomEvent Communication – Implemented publish-subscribe pattern: tasks:changed event notifies notification manager and stats panel without direct dependencies

Keyboard Navigation – Added shortcuts (Ctrl+N, Ctrl+F, Delete, Escape) with preventDefault() to override browser defaults

Dropdown Component – Proper closing on outside click using setTimeout(..., 0) trick and global document listener

Notification Queue System – Messages are queued and displayed sequentially with 4 types, auto-dismiss, and manual close

Inline Editing – Dynamic replacement of text with input field; task buttons are locked during editing; Enter saves, Escape cancels

Real-time Filtering & Search – Status filters (all/active/completed) and text search with instant UI updates

Persistent Storage – localStorage saves all tasks automatically; data survives page refresh

Challenges overcome:

Coordinating drag selection (click on task) vs button clicks (Edit, Delete, More) using e.target.closest() and stopPropagation

Preventing dropdown from closing immediately after opening (setTimeout trick)

Locking all task buttons during inline editing (disabled attribute + global flag)

Managing global keyboard shortcuts without interfering with input fields

Creating a queued notification system with smooth animations (slideIn, fadeOut)

The skills gained form the foundation for modern front-end frameworks (React, Vue, Angular), where similar concepts – component communication, state management, event handling – are implemented at a higher abstraction level.

References
MDN Web Docs. Introduction to events.

MDN Web Docs. Event bubbling and capture.

MDN Web Docs. Event delegation.

MDN Web Docs. Element.closest().

MDN Web Docs. KeyboardEvent.

MDN Web Docs. CustomEvent.

WHATWG. DOM Standard: Events.

JavaScript.info. Bubbling and capturing.

JavaScript.info. Event delegation.

Flanagan D. JavaScript: The Definitive Guide. 7th ed.

Author
O.O. Korniienko
Student of group 2PR1
Kherson National Technical University

License
This project was created for educational purposes. Free use and modification are allowed.

