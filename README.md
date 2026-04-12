# Learnable Management System

This system allows admins to properly manage Learnable students and mentors. It can be used to register students and mentors into a central database, assign mentors to students, and retrieve user information by type or ID.

![LearnableDB UML Class Diagram](./LearnableDB%20UML%20Class%20Diagram.png)

## Classes

### `LearnableDB`

A static class that serves as the central in-memory database for all users.

- `users` — static array holding all registered users
- `addUser(user)` — adds a user to the database
- `getUsersCount(type?)` — returns the total count of users, or filtered by type (`"Student"` or `"Mentor"`)
- `assignMentorToStudent(mentorId, studentsIds)` — assigns a mentor to one or more students
- `getUserById(id)` — retrieves a user by their UUID
- `getAllUsers()` — returns all registered users
- `removeUser(user)` — removes a user from the database

---

### `User`

Base class for all users in the system.

**Attributes:** `id`, `name`, `email`, `batch`, `createdAt`

- `getUserInfo()` — returns a spread of the user's properties along with their type (must be implemented by subclasses)

---

### `Student` extends `User`

Represents a learnable student.

- **type:** `"Student"` (static)
- **Attributes:** `learningPath`, `#mentorId` (private)
- `assignMentor(mentorId)` — assigns a mentor to the student (throws if already assigned)
- `getMentor()` — retrieves the student's mentor from the database
- `hasMentor` _(getter)_ — returns `true` if the student has been assigned a mentor
- `getUserInfo()` — returns the student's info including their type

---

### `Mentor` extends `User`

Represents a learnable mentor.

- **type:** `"Mentor"` (static)
- **Attributes:** `#studentsIds` (private Set)
- `addStudent(studentId)` — adds a student ID to the mentor's set
- `getStudents()` — returns an array of student objects assigned to this mentor
- `addSkills(skills)` — adds an array of skills to the mentor
- `skills` _(getter)_ — returns the mentor's skills
- `getUserInfo()` — returns the mentor's info including their type

## Usage

```js
// Create and register students
const student = new Student(
  "John Doe",
  "john@learnble.com",
  "2025",
  "backend-development",
);
LearnableDB.addUser(student);

// Create and register mentors
const mentor = new Mentor("Jane Smith", "jane@learnble.com", "2025");
LearnableDB.addUser(mentor);

// Assign students to a mentor
LearnableDB.assignMentorToStudent(mentor.id, [student.id]);

// Add skills to mentor
mentor.addSkills(["Node.js", "JavaScript"]);
console.log(mentor.skills);
```
