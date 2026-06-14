/**
 * 1. CONTROL DE VISIBILIDAD DE CONTRASEÑAS
 * Alterna dinámicamente el tipo de input y cambia el icono SVG correspondiente.
 */
function togglePassword(inputId) {
    const inputField = document.getElementById(inputId);
    const eyeIcon = document.querySelector(`button[onclick="togglePassword('${inputId}')"] img`);
    
    if (!inputField || !eyeIcon) return;
    
    if (inputField.type === "password") {
        inputField.type = "text";
        eyeIcon.src = "../assets/eye-closed-svgrepo-com.svg";
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || !window.location.pathname.includes('/pages/')) {
            eyeIcon.src = "assets/eye-closed-svgrepo-com.svg";
        }
        eyeIcon.alt = "Ocultar contraseña";
    } else {
        inputField.type = "password";
        eyeIcon.src = "../assets/eye-svgrepo-com.svg";
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || !window.location.pathname.includes('/pages/')) {
            eyeIcon.src = "assets/eye-svgrepo-com.svg";
        }
        eyeIcon.alt = "Mostrar contraseña";
    }
}

/**
 * 2. MANEJO DE FORMULARIOS DE AUTENTICACIÓN
 */
document.addEventListener('DOMContentLoaded', () => {
    
    // --- LÓGICA DE LA PANTALLA DE INICIAR SESIÓN (index.html) ---
    const loginForm = document.getElementById('login-page-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;

            const listaUsuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

            const usuarioValido = listaUsuarios.find(u => 
                u.username.toLowerCase() === username.toLowerCase() && u.password === password
            );

            if (usuarioValido) {
                localStorage.setItem('sesion', JSON.stringify(usuarioValido));
                alert(`¡Bienvenido de nuevo, ${usuarioValido.username}!`);
                window.location.assign('pages/dashboard.html');
            } else {
                alert('❌ Nombre de usuario o contraseña incorrectos.');
            }
        });
    }

    // --- LÓGICA DE LA PANTALLA DE REGISTRO (registro.html) ---
    const registerForm = document.getElementById('register-page-form');
    if (registerForm) {
        const avatarUrlInput = document.getElementById('reg-avatar-url');
        const avatarFileInput = document.getElementById('reg-avatar-file');
        const avatarPreview = document.getElementById('reg-avatar-preview');
        let base64AvatarData = "";

        if (avatarFileInput && avatarUrlInput && avatarPreview) {
            avatarFileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        base64AvatarData = event.target.result;
                        avatarPreview.src = base64AvatarData;
                        avatarUrlInput.value = ""; 
                    };
                    reader.readAsDataURL(file);
                }
            });

            avatarUrlInput.addEventListener('input', () => {
                if (avatarUrlInput.value.trim() !== "") {
                    avatarPreview.src = avatarUrlInput.value.trim();
                    base64AvatarData = ""; 
                    avatarFileInput.value = "";
                }
            });
        }

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = document.getElementById('reg-username').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            let finalAvatar = avatarUrlInput.value.trim() || base64AvatarData || "https://picsum.photos/100";

            if (password !== confirmPassword) {
                alert('⚠️ Las contraseñas ingresadas no coinciden.');
                return;
            }

            let listaUsuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

            const usuarioDuplicado = listaUsuarios.some(u => u.username.toLowerCase() === username.toLowerCase());
            if (usuarioDuplicado) {
                alert('❌ Este nombre de usuario ya está registrado en el sistema ucab.');
                return;
            }

            const nuevoUsuario = {
                username: username,
                password: password,
                avatar: finalAvatar,
                role: "Estudiante"
            };

            listaUsuarios.push(nuevoUsuario);
            localStorage.setItem('usuarios', JSON.stringify(listaUsuarios));

            localStorage.setItem('sesion', JSON.stringify(nuevoUsuario));
            alert(`🎉 ¡Registro exitoso! Bienvenido, ${username}.`);
            
            window.location.assign('dashboard.html');
        });
    }

    // --- LÓGICA DE LA PANTALLA DE RECUPERAR CONTRASEÑA (recuperar.html) ---
    const recoveryForm = document.getElementById('recovery-page-form');
    if (recoveryForm) {
        recoveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const username = document.getElementById('rec-username').value.trim();
            const newPassword = document.getElementById('rec-password').value;
            const confirmPassword = document.getElementById('rec-confirm-password').value;

            if (!username || !newPassword || !confirmPassword) {
                alert('⚠️ Por favor rellene todos los campos.');
                return;
            }

            if (newPassword !== confirmPassword) {
                alert('⚠️ Las contraseñas ingresadas no coinciden.');
                return;
            }

            let listaUsuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
            const usuarioIndex = listaUsuarios.findIndex(u => u.username.toLowerCase() === username.toLowerCase());

            if (usuarioIndex === -1) {
                alert('❌ El nombre de usuario no se encuentra registrado en el sistema.');
                return;
            }

            listaUsuarios[usuarioIndex].password = newPassword;
            localStorage.setItem('usuarios', JSON.stringify(listaUsuarios));

            alert('🎉 ¡Contraseña cambiada exitosamente!');
            
            const esCarpetaPages = window.location.pathname.includes('/pages/');
            if (esCarpetaPages) {
                window.location.assign('../index.html');
            } else {
                window.location.assign('index.html');
            }
        });
    }
});