import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAnalytics
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-analytics.js";

import {
    getFirestore,
    setDoc,
    updateDoc,
    doc,
    getDoc, 
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js" 

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAdw2Ip_6r9LVTOnCdcBzHu0YcQQfbBYy8",
    authDomain: "weather-app-project-4f30c.firebaseapp.com",
    projectId: "weather-app-project-4f30c",
    storageBucket: "weather-app-project-4f30c.firebasestorage.app",
    messagingSenderId: "891215169428",
    appId: "1:89121516GE9428:web:1d8d31dd9426afc63c7181",
    measurementId: "G-W99T4QH4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function showMessage(message, divId) {
    var messageDiv = document.getElementById(divId);
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;
    setTimeout(function() {
        messageDiv.style.opacity = 0;
    }, 5000)
}

const forgotPassword = document.getElementById("forgot-password-word");

if (forgotPassword) {
    forgotPassword.addEventListener("click", async () => {
        const email = document.getElementById("email-field").value.trim().toLowerCase();

        if (!email) {
            showMessage("Please try again later.", "signInMessage");
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email); 
            showMessage("Password reset email sent. Check your inbox. (It may appear in Spam/Trash)", "signInMessage");
        } catch (error) {
            if (error.code === "auth/user-not-found") {
                showMessage("No account found with this email.", "signInMessage");
            } else {
                showMessage("Unable to send reset email.", "signInMessage");
                console.log(error);
            }
        }
    });
}

const googleProvider = new GoogleAuthProvider(); 

googleProvider.setCustomParameters({
    prompt: "select_account"
});

const googleSignIn = document.getElementById("google-logo");

if (googleSignIn) {
    googleSignIn.addEventListener("click", async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            let firstName = "N/A";
            let lastName = "N/A";

            if (user.displayName) {
                const name = user.displayName.split(" ");
                firstName = name[0];

                if (name[1]) { 
                    lastName = name[1];
                }
            }
            
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                await setDoc(docRef, {
                    firstName: firstName,
                    email: user.email.toLowerCase(),
                    provider: "google",
                });
                
                window.location.href = "index-main-page.html";
            } else {
                await updateDoc(docRef, {
                    provider: "google"
                });
            }

            localStorage.setItem("loggedInUserId", user.uid);
            checkUserInfo(user);
        } catch (error) {
        }
    });
}