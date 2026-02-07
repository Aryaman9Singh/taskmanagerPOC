let currentUser = null; 

$(document).ready(function () {

    $("#roleSelect").change(function () {
        if ($(this).val() === "developer") {
            $("#devNameContainer").show();
        } else {
            $("#devNameContainer").hide();
        }
    });

    $("#loginBtn").click(function () {
        const role = $("#roleSelect").val();

        if (role === "manager") {
            currentUser = { name: "Aryaman", role: "manager" };
            showManagerBoard();
        } else {
            const devName = $("#devName").val().trim();

            if (!devName) {
                alert("Please enter your name");
                return;
            }

            fetchUsers().done(function (users) {
                if (!users || users.length === 0) {
                    alert("No users found in database. Please ensure users are seeded.");
                    return;
                }

                const dev = users.find(u => 
                    u.name.toLowerCase() === devName.toLowerCase() && u.role === "developer"
                );

                if (!dev) {
                    alert("Developer not found. Available developers: " + 
                        users.filter(u => u.role === "developer").map(u => u.name).join(", ") || "None");
                    return;
                }

                currentUser = dev;
                showDeveloperBoard(dev.name);
            }).fail(function() {
                alert("Failed to connect to backend. Please ensure the API is running.");
            });
        }
    });
});

function showManagerBoard() {
    $("#loginSection").hide();
    $("#managerBoard").show();
    loadBoard(); 
}

function showDeveloperBoard(name) {
    $("#loginSection").hide();
    $("#developerBoard").show();
    $("#welcomeDev").text("Welcome, " + name);
    loadBoard(); 
}
