require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (q) => new Promise((res) => rl.question(q, res));

/////// =========== CRUD using Prisma ===========///===

async function addStudent() {
  const name = await question("Enter Name: ");
  const ageInput = await question("Enter Age: ");
  const rollno = await question("Enter Roll No: ");

  const age = parseInt(ageInput);
  try {
    const student = await prisma.student.create({
      data: { name, age, rollno }
    });
    console.log("Student added successfully!");
    console.table([student]);
  } catch (err) {
    console.log("Error adding student:", err.message);
  }
}

async function viewStudents() {
  const students = await prisma.student.findMany({
    orderBy: { id: 'asc' }
  });
  if (students.length === 0) {
    console.log("No students found!");
    return;
  }
  console.table(students);
}

async function updateStudent() {
  const rollno = await question("Enter Roll No to update: ");
  const existing = await prisma.student.findUnique({ where: { rollno } });

  if (!existing) {
    console.log("Student not found!");
    return;
  }

  const newname = await question("Enter New Name (leave empty to keep): ");
  const newageInput = await question("Enter New Age (leave empty to keep): ");

  const data = {};
  if (newname) data.name = newname;
  if (newageInput) data.age = parseInt(newageInput);

  try {
    const updated = await prisma.student.update({
      where: { rollno },
      data
    });
    console.log("Student updated successfully!");
    console.table([updated]);
  } catch (err) {
    console.log("Error updating student:", err.message);
  }
}

async function deleteStudent() {
  const rollno = await question("Enter Roll No to delete: ");
  try {
    await prisma.student.delete({ where: { rollno } });
    console.log("Student deleted successfully!");
  } catch (err) {
    console.log("Student not found or error:", err.message);
  }
}

async function searchStudent() {
  const rollno = await question("Enter Roll No to search: ");
  const s = await prisma.student.findUnique({ where: { rollno } });
  console.log(s ? s : "Student not found!");
}

////// =========== Menu  /// ===========

async function menu() {
  console.log(`
Student Record System
==============================
1. Add Student
2. View Students
3. Update Student
4. Delete Student
5. Search Student
6. Exit
`);

  const choice = await question("Choose an option: ");

  switch (choice) {
    case "1": await addStudent(); break;
    case "2": await viewStudents(); break;
    case "3": await updateStudent(); break;
    case "4": await deleteStudent(); break;
    case "5": await searchStudent(); break;
    case "6":
      console.log("Exiting...");
      rl.close();
      await prisma.$disconnect();
      return;
    default: console.log("Invalid choice! Try again.");
  }

  await menu();
}

menu();

process.on('SIGINT', async () => {
  rl.close();
  await prisma.$disconnect();
  process.exit();
});


