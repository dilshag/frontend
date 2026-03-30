const BASE_URL = "http://localhost:8080";

async function addUser() {
    const name = document.getElementById("userName").value;
    const email = document.getElementById("userEmail").value;
    const role = document.getElementById("userRole").value;

    const response = await fetch(`${BASE_URL}/api/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, email, role })
    });

    const data = await response.json();
    showToast("User saved: " + data.name);
    //alert("User saved: " + data.name);
}

async function loadUsers() {
    const response = await fetch(`${BASE_URL}/api/users`);
    const users = await response.json();

    const userList = document.getElementById("userList");
    userList.innerHTML = "";

    users.forEach(user => {
        const li = document.createElement("li");
        li.textContent = user.name + " - " + user.email;
        userList.appendChild(li);
    });
}

async function addNotice() {
    const title = document.getElementById("noticeTitle").value;
    const content = document.getElementById("noticeContent").value;

    const response = await fetch(`${BASE_URL}/api/notices`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ title, content })
    });

    const data = await response.json();
    showToast("User saved: " + data.name);
    //alert("Notice saved: " + data.title);
}

async function loadNotices() {
    const response = await fetch(`${BASE_URL}/api/notices`);
    const notices = await response.json();

    const noticeList = document.getElementById("noticeList");
    noticeList.innerHTML = "";

    notices.forEach(notice => {
        const li = document.createElement("li");
        li.textContent = notice.title + " - " + notice.content;
        noticeList.appendChild(li);
    });
}

async function uploadFile() {
    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];

    if (!file) {
        showToast("Select a file first");
        //alert("Select a file first");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${BASE_URL}/api/files/upload`, {
        method: "POST",
        body: formData
    });

    const message = await response.text();
    document.getElementById("uploadMessage").textContent = message;
}

async function loadFiles() {
    const response = await fetch(`${BASE_URL}/api/files`);
    const files = await response.json();

    const fileList = document.getElementById("fileList");
    fileList.innerHTML = "";

    files.forEach(file => {
        const li = document.createElement("li");
        li.textContent = file;
        fileList.appendChild(li);
    });
}