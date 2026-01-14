// Import các instance đã khởi tạo từ file cdn của bạn
import { auth, db, storage } from "./firebase-cdn.js";

// Import các hàm logic từ Firebase SDK 12.7.0
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-storage.js";

/* ================= REGISTER ================= */
async function register() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const additionalInfo = {
    fullname: document.getElementById("fullname").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    career: document.getElementById("career").value,
    description: document.getElementById("description").value,
  };

  try {
    // 1. Tạo user trong Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // 2. Lưu thông tin bổ sung vào Firestore collection "users"
    await setDoc(doc(db, "users", user.uid), {
      ...additionalInfo,
      email: email,
      photoUrl: "", // Sẽ cập nhật sau khi upload ảnh ở trang profile
    });

    alert("Đăng ký thành công!");
    window.location.href = "index.html";
  } catch (error) {
    alert("Lỗi đăng ký: " + error.message);
  }
}

/* ================= LOGIN ================= */
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    // Đăng nhập bằng Firebase Auth
    await signInWithEmailAndPassword(auth, email, password);
    alert("Đăng nhập thành công!");
    window.location.href = "home.html"; // Chuyển hướng tới trang Profile
  } catch (error) {
    alert("Tài khoản hoặc mật khẩu không chính xác!");
  }
}

/* ================= AUTH GUARD ================= */
onAuthStateChanged(auth, (user) => {
  const isAuthPage =
    location.pathname.includes("index") ||
    location.pathname.includes("signin") ||
    location.pathname === "/";
  if (!user && !isAuthPage) {
    window.location.href = "index.html";
  }
});

/* ================= LOAD PROFILE ================= */
async function loadProfile() {
  // Đợi Auth kiểm tra trạng thái user
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          // Đổ dữ liệu vào các input
          document.getElementById("fullname").value = data.fullname || "";
          document.getElementById("phone").value = data.phone || "";
          document.getElementById("address").value = data.address || "";
          document.getElementById("career").value = data.career || "";
          document.getElementById("description").value = data.description || "";

          // Nếu có ảnh thì hiển thị lên giao diện
          if (data.photoUrl) {
            const imgElement = document.getElementById("profileImg"); // Thêm ID này vào thẻ <img> của bạn
            if (imgElement) imgElement.src = data.photoUrl;
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải profile:", error);
      }
    }
  });
}

/* ================= UPDATE PROFILE ================= */
async function updateProfile() {
  const user = auth.currentUser;
  if (!user) return;

  const photoFile = document.getElementById("photo").files[0];
  let uploadedPhotoUrl = "";

  try {
    // 1. Upload ảnh lên Firebase Storage nếu có chọn file mới
    if (photoFile) {
      const storageRef = ref(storage, `profiles/${user.uid}/${photoFile.name}`);
      const snapshot = await uploadBytes(storageRef, photoFile);
      uploadedPhotoUrl = await getDownloadURL(snapshot.ref);
    }

    // 2. Cập nhật dữ liệu vào Firestore
    const userDocRef = doc(db, "users", user.uid);
    const updateData = {
      fullname: document.getElementById("fullname").value,
      phone: document.getElementById("phone").value,
      address: document.getElementById("address").value,
      career: document.getElementById("career").value,
      description: document.getElementById("description").value,
    };

    if (uploadedPhotoUrl) {
      updateData.photoUrl = uploadedPhotoUrl;
    }

    await updateDoc(userDocRef, updateData);
    alert("Cập nhật thông tin thành công!");

    if (uploadedPhotoUrl) {
      document.getElementById("profileImg").src = uploadedPhotoUrl;
    }
  } catch (error) {
    alert("Lỗi khi cập nhật: " + error.message);
  }
}

/* ================= LOGOUT ================= */
document.getElementById("logoutBtn")?.addEventListener("click", () => {
  auth.signOut().then(() => (window.location.href = "index.html"));
});

/* ================= EVENT LISTENERS ================= */
document.getElementById("register")?.addEventListener("click", (e) => {
  e.preventDefault();
  register();
});

document.getElementById("login")?.addEventListener("click", (e) => {
  e.preventDefault();
  login();
});

document.getElementById("updateProfile")?.addEventListener("click", (e) => {
  e.preventDefault();
  updateProfile();
});

/* ================= INITIALIZE ================= */
if (location.pathname.includes("home")) {
  loadProfile();
}
