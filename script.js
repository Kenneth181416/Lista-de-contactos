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

// Base URL para la API
const API_URL = '/api/contacts';

// Inicializar la app
async function init() {
    await fetchContacts();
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

// Fetch (Obtener) contactos de la API
async function fetchContacts() {
    toggleSpinner(true);
    try {
        const response = await fetch(API_URL);
        if (response.ok) {
            contacts = await response.json();
            renderContacts();
        } else {
            console.error('Error al obtener contactos');
        }
    } catch (error) {
        console.error('Error en la petición:', error);
    } finally {
        toggleSpinner(false);
    }
}

// Agregar o Actualizar contacto (Create / Update)
contactForm.addEventListener('submit', async function(e) {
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

    const editId = editIdInput.value;

    const newContact = {
        name: nameInput.value.trim(),
        lastname: lastnameInput.value.trim(),
        phone: phoneInput.value.trim(),
        city: cityInput.value.trim(),
        address: addressInput.value.trim(),
        gender: selectedGender.value
    };

    toggleSpinner(true);
    submitBtn.disabled = true;

    try {
        if (editId) {
            // Actualizar (PUT)
            const response = await fetch(`${API_URL}/${editId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newContact)
            });
            if (response.ok) {
                editIdInput.value = '';
                submitBtn.textContent = 'ADD';
            }
        } else {
            // Crear (POST)
            newContact.id = generateId(); // Asignar un ID en el cliente
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newContact)
            });
        }
        
        // Volver a obtener la lista actualizada de la base de datos
        await fetchContacts();
        contactForm.reset();
        
    } catch (error) {
        console.error('Error al guardar:', error);
        alert('Hubo un error al guardar el contacto.');
    } finally {
        toggleSpinner(false);
        submitBtn.disabled = false;
    }
});

async function deleteContact(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
        toggleSpinner(true);
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await fetchContacts();
            } else {
                alert('Error al eliminar el contacto.');
            }
        } catch (error) {
            console.error('Error al eliminar:', error);
        } finally {
            toggleSpinner(false);
        }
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

init();
