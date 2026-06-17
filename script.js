const STUDENTS_KEY = "students";
const SESSION_KEY = "student_session";

let currentPage = "signup";
let currentStudent = null;

function getStudents() {
  return JSON.parse(localStorage.getItem(STUDENTS_KEY)) || [];
}

function saveStudents(students) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

function saveSession(student) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(student));
}

function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function setPage(page) {
  currentPage = page;
  render();
}

function setStudent(student) {
  currentStudent = student;
}

function render() {
  const app = document.getElementById("app");

  if (currentPage === "signup") {
    app.innerHTML = `
      <h1>Student Signup</h1>
      <form id="signupForm">
        <input type="text" id="name" placeholder="Enter Name" required />
        <input type="text" id="roll" placeholder="Enter Roll Number" required />
        <input type="text" id="course" placeholder="Enter Course" required />
        <input type="email" id="email" placeholder="Enter Email" required />

        <div class="password-box">
          <input type="password" id="password" placeholder="Enter Password" required />
          <span id="toggleSignupPassword">Show</span>
        </div>

        <input type="password" id="confirmPassword" placeholder="Confirm Password" required />
        <button type="submit">Signup</button>
      </form>
      <p>
        Already have account?
        <span class="link" id="goLogin">Login</span>
      </p>
    `;

    document.getElementById("goLogin").addEventListener("click", () => {
      setPage("login");
    });

    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const togglePassword = document.getElementById("toggleSignupPassword");

    togglePassword.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      confirmPasswordInput.type = isHidden ? "text" : "password";
      togglePassword.textContent = isHidden ? "Hide" : "Show";
    });

    document.getElementById("signupForm").addEventListener("submit", function (e) {
      e.preventDefault();

      const name = document.getElementById("name").value.trim();
      const roll = document.getElementById("roll").value.trim();
      const course = document.getElementById("course").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();
      const confirmPassword = document.getElementById("confirmPassword").value.trim();

      if (!name || !roll || !course || !email || !password || !confirmPassword) {
        alert("All fields are required");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        alert("Enter valid email");
        return;
      }

      if (password.length < 6) {
        alert("Password must be at least 6 characters");
        return;
      }

      if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      const students = getStudents();

      const emailExists = students.find((student) => student.email === email);
      if (emailExists) {
        alert("Email already registered");
        return;
      }

      const rollExists = students.find((student) => student.roll === roll);
      if (rollExists) {
        alert("Roll number already exists");
        return;
      }

      const newStudent = {
        id: Date.now(),
        name: name,
        roll: roll,
        course: course,
        email: email,
        password: password
      };

      students.push(newStudent);
      saveStudents(students);

      alert("Signup Successful");
      setPage("login");
    });
  }

  else if (currentPage === "login") {
    app.innerHTML = `
      <h1>Student Login</h1>
      <form id="loginForm">
        <input type="email" id="loginEmail" placeholder="Enter Email" required />

        <div class="password-box">
          <input type="password" id="loginPassword" placeholder="Enter Password" required />
          <span id="toggleLoginPassword">Show</span>
        </div>

        <button type="submit">Login</button>
      </form>
      <p>
        Don't have account?
        <span class="link" id="goSignup">Signup</span>
      </p>
    `;

    document.getElementById("goSignup").addEventListener("click", () => {
      setPage("signup");
    });

    const loginPassword = document.getElementById("loginPassword");
    const toggleLoginPassword = document.getElementById("toggleLoginPassword");

    toggleLoginPassword.addEventListener("click", () => {
      const isHidden = loginPassword.type === "password";
      loginPassword.type = isHidden ? "text" : "password";
      toggleLoginPassword.textContent = isHidden ? "Hide" : "Show";
    });

    document.getElementById("loginForm").addEventListener("submit", function (e) {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value.trim();

      const students = getStudents();

      const foundStudent = students.find(
        (student) => student.email === email && student.password === password
      );

      if (!foundStudent) {
        alert("Invalid Email or Password");
        return;
      }

      saveSession(foundStudent);
      setStudent(foundStudent);
      alert("Login Successful");
      setPage("dashboard");
    });
  }

  else if (currentPage === "dashboard") {
    if (!currentStudent) {
      app.innerHTML = `<p>No student data found.</p>`;
      return;
    }

    const allStudents = getStudents();

    app.innerHTML = `
      <h1>Student Dashboard</h1>

      <div class="count-box">
        Total Students Count: ${allStudents.length}
      </div>

      <h2>Welcome ${currentStudent.name}</h2>

      <div class="dashboard-info">
        <p><strong>Roll No:</strong> ${currentStudent.roll}</p>
        <p><strong>Course:</strong> ${currentStudent.course}</p>
        <p><strong>Email:</strong> ${currentStudent.email}</p>
      </div>

      <button id="logoutBtn">Logout</button>
    `;

    document.getElementById("logoutBtn").addEventListener("click", logout);
  }
}

function logout() {
  clearSession();
  setStudent(null);
  setPage("login");
}

(function init() {
  const session = getSession();
  if (session) {
    currentStudent = session;
    currentPage = "dashboard";
  } else {
    currentPage = "signup";
  }
  render();
})();
