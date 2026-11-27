/* Old Harbour High School
   
   Sabrina Edwards #
   Aaron Elliston #
   Monecia Hamilton #2409578
   Josan Small #2501992

   Ms. Sirsha Badhika Friday 12-2pm
*/

// Get the login form.
const loginForm = document.getElementById("login-form");

// Check if the login form exists.
if (loginForm !== null) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Get the entered information.
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const loginStatus = document.getElementById("login-status");

        // Block empty submissions explicitly.
        if (!username || !password) {
            if (loginStatus) {
                loginStatus.textContent = "Please enter both a username and password.";
            }
            return;
        }

        // Get stored accounts.
        const users = typeof getUsers === "function" ? getUsers() : [];

        let validUser = null;

        // Check username and password against non-empty accounts.
        for (let i = 0; i < users.length; i++) {

            if (users[i].username &&
                users[i].password &&
                username === users[i].username &&
                password === users[i].password) {

                validUser = users[i];
                break;
            }
        }

        // Handle invalid credentials.
        if (!validUser) {
            if (loginStatus) {
                loginStatus.textContent = "Invalid username or password.";
            }
            return;
        }

        // Save active session and route to the portal dashboard.
        sessionStorage.setItem("loggedInUser", validUser.username);
        sessionStorage.setItem("userRole", validUser.role);

        if (loginStatus) {
            loginStatus.textContent = "Login successful. Redirecting...";
        }

        window.location.href = "administrative.html";
    });
}


// Show Finance nav links only when logged in as admin.
function applyNavRoleAccess() {

    const loggedInUser = sessionStorage.getItem("loggedInUser");
    const userRole = sessionStorage.getItem("userRole");
    const canViewFinance = Boolean(loggedInUser) && userRole === "admin";

    const financeLinks = document.querySelectorAll(
        '#finance-nav-link, [data-role="admin"], a[href*="finance.html"]'
    );

    financeLinks.forEach(function(link) {
        link.style.display = canViewFinance ? "" : "none";
    });
}


// Check if a user has permission for a single exact role.
function checkAccess(requiredRole) {

    const loggedInUser = sessionStorage.getItem("loggedInUser");
    const userRole = sessionStorage.getItem("userRole");

    // Redirect users who are not logged in.
    if (!loggedInUser) {

        window.location.replace("login.html");
        return false;
    }

    // Redirect users with the wrong role.
    if (userRole !== requiredRole) {

        alert("You do not have permission to access this page.");

        window.location.replace("login.html");
        return false;
    }

    return true;
}


// Check access for multiple allowed roles (e.g. ["admin", "teacher"]) and return session user.
function requireRole(allowedRoles) {

    const roles = Array.isArray(allowedRoles) ? allowedRoles : ["admin", "teacher"];
    const loggedInUser = sessionStorage.getItem("loggedInUser");
    const userRole = sessionStorage.getItem("userRole");

    if (!loggedInUser || !roles.includes(userRole)) {
        window.location.replace("login.html");
        return null;
    }

    return {
        username: loggedInUser,
        role: userRole
    };
}


// Log out the current user.
function logout() {

    sessionStorage.removeItem("loggedInUser");
    sessionStorage.removeItem("userRole");

    window.location.replace("login.html");
}


document.addEventListener("DOMContentLoaded", function() {
    applyNavRoleAccess();
});