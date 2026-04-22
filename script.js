// DOM Elements
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const lastnameInput = document.getElementById('lastname');
const phoneInput = document.getElementById('phone');
const cityInput = document.getElementById('city');
const addressInput = document.getElementById('address');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const contactsList = document.getElementById('contactsList');
const spinner = document.getElementById('spinner');

// Estado
let contacts = [];

// Inicializar la app
function init() {
    const storedContacts = localStorage.getItem('contacts');
    if (storedContacts) {
        contacts = JSON.parse(storedContacts);
    }
    renderContacts();
}

// Generar ID único
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// Mostrar/Ocultar Spinner
function toggleSpinner(show) {
    spinner.style.display = show ? 'flex' : 'none';
}

// Renderizar la lista de contactos
function renderContacts() {
    contactsList.innerHTML = '';
    
    contacts.forEach(contact => {
        const div = document.createElement('div');
        div.className = 'contact-card';
        
        // Imagen basada en género (se asume que existen female.png y male.png)
        const genderImg = contact.gender === 'female' 
            ? 'female.png' 
            : 'male.png';

        div.innerHTML = `
            <div class="contact-info">
                <img src="${genderImg}" alt="${contact.gender}" width="30" class="gender-icon-img">
                <span>${contact.name} ${contact.lastname} - ${contact.city}</span>
            </div>
            <div class="contact-actions">
                <i class="fa-solid fa-file-pen" onclick="editContact('${contact.id}')" title="Edit"></i>
                <i class="fa-solid fa-trash-can" onclick="deleteContact('${contact.id}')" title="Delete"></i>
            </div>
        `;
        
        contactsList.appendChild(div);
    });
}

// Agregar o Actualizar contacto (Create / Update)
contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!nameInput.value.trim() || !lastnameInput.value.trim() || !phoneInput.value.trim() || 
        !cityInput.value.trim() || !addressInput.value.trim()) {
        alert('Por favor completa todos los campos de texto correctamente.');
        return;
    }

    const selectedGender = document.querySelector('input[name="gender"]:checked');
    if (!selectedGender) {
        alert('Por favor selecciona un género.');
        return;
    }

    const newContact = {
        name: nameInput.value.trim(),
        lastname: lastnameInput.value.trim(),
        phone: phoneInput.value.trim(),
        city: cityInput.value.trim(),
        address: addressInput.value.trim(),
        gender: selectedGender.value
    };

    const editId = editIdInput.value;

    toggleSpinner(true);
    submitBtn.disabled = true;

    setTimeout(() => {
        if (editId) {
            const index = contacts.findIndex(c => c.id === editId);
            if (index !== -1) {
                contacts[index] = { ...newContact, id: editId };
            }
            editIdInput.value = '';
            submitBtn.textContent = 'ADD';
        } else {
            newContact.id = generateId();
            contacts.push(newContact);
        }

        saveToLocalStorage();
        renderContacts();
        contactForm.reset();
        
        toggleSpinner(false);
        submitBtn.disabled = false;
    }, 1200);
});

function deleteContact(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
        toggleSpinner(true);
        setTimeout(() => {
            contacts = contacts.filter(c => c.id !== id);
            saveToLocalStorage();
            renderContacts();
            toggleSpinner(false);
        }, 800);
    }
}

function editContact(id) {
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        nameInput.value = contact.name;
        lastnameInput.value = contact.lastname;
        phoneInput.value = contact.phone;
        cityInput.value = contact.city;
        addressInput.value = contact.address;
        
        const genderRadio = document.querySelector(`input[name="gender"][value="${contact.gender}"]`);
        if (genderRadio) genderRadio.checked = true;

        editIdInput.value = contact.id;
        submitBtn.textContent = 'UPDATE';
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function saveToLocalStorage() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

init();
