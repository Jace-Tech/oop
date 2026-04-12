const crypto = require('crypto');


// ================== CLASSES =======================
class LearnableDB {
  static users = [];

  static addUser(user) {
    this.users.push(user);
  }

  static getUsersCount(type = null) {
    if (type) {
      return this.users.filter((user) => user.constructor.type === type).length;
    }
    return this.users.length;
  }

  static assignMentorToStudent(mentorId, studentsIds = []) {
    const mentor = this.getUserById(mentorId);
    if (!mentor) {
      throw new Error('Mentor not found');
    }
    for (const studentId of studentsIds) {
      const student = this.getUserById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }
      student.assignMentor(mentorId);
      mentor.addStudent(studentId);
    }
  }

  static getUserById(id) {
    return this.users.find((user) => user.id === id);
  }

  static getAllUsers() {
    return this.users;
  }

  static removeUser(user) {
    this.users = this.users.filter((u) => u.id !== user.id);
  }
}



class User {
  static id;
  static name;
  static email;
  static createdAt;
  static batch;

  constructor(name, email, batch) {
    this.id = crypto.randomUUID();
    this.name = name;
    this.email = email;
    this.batch = batch;
    this.createdAt = new Date();
  }

  getUserInfo() {
    throw new Error('Method "getUserInfo" must be implemented.');
  }
}



class Student extends User {
  static type = 'Student';
  static learningPath;
  #mentorId;

  constructor(name, email, batch, learningPath) {
    super(name, email, batch);
    this.learningPath = learningPath;
    this.#mentorId = null;
  }

  getUserInfo() {
    return { ...this, type: Student.type }
  }

  assignMentor(mentorId) {
    if (this.hasMentor) {
      throw new Error('Student already has a mentor');
    }
    this.#mentorId = mentorId;
  }

  getMentor() {
    return LearnableDB.users.find(
      (user) => user instanceof Mentor && user.getStudents().some((s) => s.id === this.id)
    );
  }

  get hasMentor() {
    return this.#mentorId !== null;
  }
}



class Mentor extends User {
  static type = 'Mentor';
  #studentsIds = new Set(); // PRIVATE
  #skills = [];

  constructor(name, email, batch) {
    super(name, email, batch);
  }

  getUserInfo() {
    return { ...this, type: Mentor.type }
  }

  addStudent(studentId) {
    this.#studentsIds.add(studentId);
  }

  getStudents() {
    return [...this.#studentsIds].map((id) => LearnableDB.getUserById(id));
  }

  addSkills(skills) {
    this.#skills.push(...skills);
  }

  get skills() {
    return [...this.#skills];
  }
}


// ================== USAGE =======================

// CREATE STUDENTS
const batch2025 = [
  new Student('Soromtochukwu Ugwu', 'soromtochukwu@learnble.com', '2025', 'backend-development'),
  new Student('Busayo Adekanye', 'busayo@learnble.com', '2025', 'backend-development'),

  new Student('Ogbuzuru Emmanuel', 'ogbuzuru@learnble.com', '2025', 'backend-development'),
  new Student('Sixtus Omeje', 'sixtus@learnble.com', '2025', 'backend-development'),

  new Student('Joseph Abanobi', 'joseph@learnble.com', '2025', 'backend-development'),
  new Student('Arinze Oragbakosi', 'arinze@learnble.com', '2025', 'backend-development'),
];

for (const student of batch2025) {
  LearnableDB.addUser(student);
}

const users = LearnableDB.getAllUsers();
console.table(users);
console.log('Total users:', LearnableDB.getUsersCount());

const first = users[0];
console.log(first.getUserInfo());


// CREATE MENTORS
const mentors = [
  new Mentor('Aduonye Jaja', 'aduonye@learnble.com', '2025'),
  new Mentor('Ejiofor Obieze', 'kenobieze@learnble.com', '2025'),
  new Mentor('Kachi Afudoh', 'afudohkachi@learnble.com', '2025'),
];

for (const mentor of mentors) {
  LearnableDB.addUser(mentor);
}

console.table(LearnableDB.getUsersCount('Student'));
console.table(LearnableDB.getUsersCount('Mentor'));
console.log('Total users:', LearnableDB.getUsersCount());

// ASSIGN STUDENTS TO MENTORS
const studentPairs = [
  [batch2025[0].id, batch2025[1].id],
  [batch2025[2].id, batch2025[3].id],
  [batch2025[4].id, batch2025[5].id],
];

for (let i = 0; i < mentors.length; i++) {
  const mentor = mentors[i];
  const pair = studentPairs[i] || [];
  LearnableDB.assignMentorToStudent(mentor.id, pair);
}

const mentor = LearnableDB.getUserById(mentors[0].id);
console.log('MENTOR:', mentor);

// ─── Mentor.getStudents() ────────────────────────────────────────────────────
console.table(mentor.getStudents());
console.log(`${mentor.name} has ${mentor.getStudents().length} students`);


// ─── Mentor.skills (getter) ──────────────────────────────────────────────────
// Retrieve the skills of a mentor using the getter
mentor.addSkills(['Node.js', 'JavaScript', 'TypeScript']);
console.log(`${mentor.name} has skills: ${mentor.skills.join(', ') || 'None'}`);


// ─── LearnableDB.getUserById() ───────────────────────────────────────────────
// Look up a specific user directly by their ID
const foundStudent = LearnableDB.getUserById(batch2025[2].id);
console.log('\n[getUserById] Found student:', foundStudent.getUserInfo());


// ─── Student.hasMentor (getter) ───────────────────────────────────────────────
// Check whether a student has been assigned a mentor
console.log('\n[hasMentor]');
for (const student of batch2025) {
  console.log(`${student.name} has a mentor: ${student.hasMentor}`);
}


// ─── Student.getMentor() ─────────────────────────────────────────────────────
// Retrieve the mentor object assigned to a student
const studentWithMentor = batch2025[0];
const assignedMentor = studentWithMentor.getMentor();
console.log(`\n[getMentor] ${studentWithMentor.name}'s mentor is: ${assignedMentor?.name ?? 'None'}`);


// ─── User.getUserInfo() on a Mentor ──────────────────────────────────────────
// getUserInfo() is defined on the base User class – show it works for mentors too
const mentorInfo = mentors[1].getUserInfo();
console.log('\n[getUserInfo on Mentor]', mentorInfo);


// ─── LearnableDB.removeUser() ────────────────────────────────────────────────
// Remove a user from the database
console.log('\n[removeUser] Total users before removal:', LearnableDB.getUsersCount());
LearnableDB.removeUser(batch2025[5]); // remove the last student
console.log('[removeUser] Total users after removal:', LearnableDB.getUsersCount());
console.log('[removeUser] Remaining students:', LearnableDB.getUsersCount('Student'));