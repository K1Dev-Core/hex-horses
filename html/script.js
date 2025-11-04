let selectedHorse = null;
let horses = [];
let horseInfoConfig = {
    showGender: true,
    showModel: true,
    showAge: true,
    showInjured: true
};

const mockHorses = [
    { id: 1, name: "ม้าดำ", gender: "ผู้", model: "A_C_Horse_Arabian_Black", age: 5, isInjured: false, selected: true, hasSaddlebags: true },
    { id: 2, name: "ม้าขาว", gender: "เมีย", model: "A_C_Horse_Arabian_White", age: 3, isInjured: true, selected: false, hasSaddlebags: true },
    { id: 3, name: "ม้าสีน้ำตาล", gender: "ผู้", model: "A_C_Horse_Mustang_TigerStriped", age: 7, isInjured: false, selected: false, hasSaddlebags: false },
    { id: 4, name: "ม้าสีเทา", gender: "เมีย", model: "A_C_Horse_AmericanPaint_Greyovero", age: 4, isInjured: false, selected: false, hasSaddlebags: true },
    { id: 5, name: "ม้าสีแดง", gender: "ผู้", model: "A_C_Horse_Thoroughbred_BloodBay", age: 6, isInjured: true, selected: false, hasSaddlebags: true },
    { id: 6, name: "ม้าสีน้ำเงิน", gender: "เมีย", model: "A_C_Horse_AmericanPaint_BlueRoan", age: 2, isInjured: false, selected: false, hasSaddlebags: false },
    { id: 7, name: "ม้าสีน้ำเงิน", gender: "เมีย", model: "A_C_Horse_AmericanPaint_BlueRoan", age: 2, isInjured: false, selected: false, hasSaddlebags: false },
    { id: 8, name: "ม้าสีน้ำเงิน", gender: "เมีย", model: "A_C_Horse_AmericanPaint_BlueRoan", age: 2, isInjured: false, selected: false, hasSaddlebags: false },
    { id: 9, name: "ม้าสีน้ำเงิน", gender: "เมีย", model: "A_C_Horse_AmericanPaint_BlueRoan", age: 2, isInjured: false, selected: false, hasSaddlebags: false },
    { id: 10, name: "ม้าสีน้ำเงิน", gender: "เมีย", model: "A_C_Horse_AmericanPaint_BlueRoan", age: 2, isInjured: false, selected: false, hasSaddlebags: false },
];

function initHorseSystem() {

    const favoriteData = JSON.parse(localStorage.getItem('horseFavorites') || '{}');
    horses = mockHorses.map(horse => ({
        ...horse,
        favorite: favoriteData[horse.id] || false
    }));
    renderHorseList();
    setupEventListeners();
}

function renderHorseList() {
    const horseList = document.getElementById('horseList');
    horseList.innerHTML = '';
    
  
    const sortedHorses = [...horses].sort((a, b) => {
        const aFavorite = a.favorite ? 1 : 0;
        const bFavorite = b.favorite ? 1 : 0;
        return bFavorite - aFavorite;
    });
    
    sortedHorses.forEach((horse) => {
        const index = horses.findIndex(h => h.id === horse.id);
        const horseItem = document.createElement('div');
        horseItem.className = 'location-item';
        horseItem.dataset.index = index;
        
        horseItem.innerHTML = `
            <div class="location-icon">
                <img src="./images/animal_horse.png" alt="Horse Icon" class="location-icon-img">
            </div>
            <div class="location-info">
                <div class="location-name">${horse.name}${horse.selected ? ' <span class="selected-badge">เลือกอยู่</span>' : ''}</div>
                <div class="location-description">ไอดี: ${horse.id}</div>
            </div>
            <div class="location-star" data-horse-id="${horse.id}">
                <span class="star-icon ${horse.favorite ? 'starred' : ''}">★</span>
            </div>
        `;
        
        horseItem.addEventListener('click', (e) => {
         
            if (e.target.closest('.location-star')) {
                e.stopPropagation();
                toggleStar(horse.id);
                return;
            }
            selectHorse(index);
        });
        
        horseList.appendChild(horseItem);
    });
}

function selectHorse(index) {
    document.querySelectorAll('.location-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    const selectedItem = document.querySelector(`[data-index="${index}"]`);
    selectedItem.classList.add('selected');
    
    selectedHorse = horses[index];
    updateSelectedHorseInfo();
    showSelectedHorse();

    fetch(`https://${GetParentResourceName()}/horseSystem:sfx`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({})
    });
}

function updateSelectedHorseInfo() {
    if (!selectedHorse) return;
    
    document.getElementById('selectedHorseName').textContent = selectedHorse.name;
    document.getElementById('selectedHorseId').textContent = `ไอดี: ${selectedHorse.id}`;
    
    const genderElement = document.getElementById('selectedHorseGender');
    if (horseInfoConfig.showGender) {
        genderElement.textContent = `เพศ: ${selectedHorse.gender || '-'}`;
        genderElement.style.display = 'block';
    } else {
        genderElement.style.display = 'none';
    }
    
    const modelElement = document.getElementById('selectedHorseModel');
    if (horseInfoConfig.showModel) {
        modelElement.textContent = `โมเดล: ${selectedHorse.model || '-'}`;
        modelElement.style.display = 'block';
    } else {
        modelElement.style.display = 'none';
    }
    
    const ageElement = document.getElementById('selectedHorseAge');
    if (horseInfoConfig.showAge) {
        ageElement.textContent = `อายุ: ${selectedHorse.age || '-'} ปี`;
        ageElement.style.display = 'block';
    } else {
        ageElement.style.display = 'none';
    }
    
    const injuredElement = document.getElementById('selectedHorseInjured');
    if (horseInfoConfig.showInjured && selectedHorse.isInjured) {
        injuredElement.style.display = 'block';
    } else {
        injuredElement.style.display = 'none';
    }
    
    const openStorageBtn = document.getElementById('openStorageBtn');
    if (selectedHorse.isInjured) {
        openStorageBtn.disabled = true;
        openStorageBtn.textContent = 'ม้าบาดเจ็บ';
    } else if (!selectedHorse.hasSaddlebags) {
        openStorageBtn.disabled = true;
        openStorageBtn.textContent = 'ไม่มีคลัง';
    } else {
        openStorageBtn.disabled = false;
        openStorageBtn.textContent = 'เปิดคลัง';
    }
    
    const editNameIcon = document.getElementById('editNameIcon');
    editNameIcon.style.display = 'inline-block';
}

function showSelectedHorse() {
    const selectedHorseDiv = document.getElementById('selectedHorse');
    selectedHorseDiv.style.display = 'flex';
}

function hideSelectedHorse() {
    selectedHorse = null;
}

function setupEventListeners() {
    const openStorageBtn = document.getElementById('openStorageBtn');
    openStorageBtn.addEventListener('click', handleOpenStorage);
    
    const editNameIcon = document.getElementById('editNameIcon');
    editNameIcon.addEventListener('click', showEditNameModal);
    
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    cancelEditBtn.addEventListener('click', hideEditNameModal);
    
    const saveEditBtn = document.getElementById('saveEditBtn');
    saveEditBtn.addEventListener('click', handleSaveHorseName);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (document.getElementById('editNameModal').style.display === 'flex') {
                hideEditNameModal();
            } else {
                closeHorseMenu();
            }
        }
    });
}

function handleOpenStorage() {
    if (!selectedHorse) return;
    
    if (selectedHorse.isInjured || !selectedHorse.hasSaddlebags) {
        return;
    }
    
    const openStorageBtn = document.getElementById('openStorageBtn');
    openStorageBtn.disabled = true;
    openStorageBtn.textContent = 'กำลังเปิดคลัง...';
    
    try {
        fetch(`https://${GetParentResourceName()}/horseSystem:openStorage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                horse: selectedHorse
            })
        }).then(resp => {
            if (resp.ok) {
                return resp.json();
            } else {
                throw new Error('Network response was not ok');
            }
        }).then(resp => {
            openStorageBtn.disabled = false;
            if (selectedHorse.isInjured) {
                openStorageBtn.textContent = 'ม้าบาดเจ็บ';
            } else if (!selectedHorse.hasSaddlebags) {
                openStorageBtn.textContent = 'ไม่มีคลัง';
            } else {
                openStorageBtn.textContent = 'เปิดคลัง';
            }
        }).catch(error => {
            console.error('Open storage error:', error);
            openStorageBtn.disabled = false;
            openStorageBtn.textContent = 'เปิดคลัง';
        });
    } catch (error) {
        console.error('Open storage error:', error);
        openStorageBtn.disabled = false;
        openStorageBtn.textContent = 'เปิดคลัง';
    }
}

function closeHorseMenu() {
    const container = document.querySelector('.teleport-container');
    container.classList.add('closing');
    
    try {
        fetch(`https://${GetParentResourceName()}/horseSystem:closeMenu`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({})
        }).then(resp => {
            if (resp.ok) {
                return resp.json();
            } else {
                throw new Error('Network response was not ok');
            }
        }).then(resp => {
            document.querySelector('.bg').style.display = 'none';
            container.classList.remove('closing');
            hideSelectedHorse();
        }).catch(error => {
            console.error('Close menu error:', error);
            document.querySelector('.bg').style.display = 'none';
            container.classList.remove('closing');
            hideSelectedHorse();
        });
    } catch (error) {
        console.error('Close menu error:', error);
        document.querySelector('.bg').style.display = 'none';
        container.classList.remove('closing');
        hideSelectedHorse();
    }
}

function openHorseMenu() {
    const bg = document.querySelector('.bg');
    bg.style.display = 'block';
    
    selectedHorse = null;
    document.querySelectorAll('.location-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    const selectedHorseDiv = document.getElementById('selectedHorse');
    selectedHorseDiv.style.display = 'none';
    
    const editNameIcon = document.getElementById('editNameIcon');
    editNameIcon.style.display = 'none';
}

function updateHorses(horsesData) {
    if (horsesData && Array.isArray(horsesData)) {
   
        const favoriteData = JSON.parse(localStorage.getItem('horseFavorites') || '{}');
        
        horses = horsesData.map(horse => {
            return {
                ...horse,
                favorite: favoriteData[horse.id] || false
            };
        });
        renderHorseList();
    }
    
    selectedHorse = null;
    document.querySelectorAll('.location-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    const selectedHorseDiv = document.getElementById('selectedHorse');
    selectedHorseDiv.style.display = 'none';
    
    const editNameIcon = document.getElementById('editNameIcon');
    editNameIcon.style.display = 'none';
}

function toggleStar(horseId) {
    const horse = horses.find(h => h.id === horseId);
    if (!horse) return;
    
    // Toggle favorite status
    horse.favorite = !horse.favorite;
    
    // บันทึกใน localStorage
    const favoriteData = JSON.parse(localStorage.getItem('horseFavorites') || '{}');
    if (horse.favorite) {
        favoriteData[horseId] = true;
    } else {
        delete favoriteData[horseId];
    }
    localStorage.setItem('horseFavorites', JSON.stringify(favoriteData));
    
    // อัปเดต UI
    renderHorseList();
    
    // เลือกม้าที่ถูกกดดาวไว้ (ถ้ายังไม่ได้เลือก)
    if (horse.favorite && selectedHorse && selectedHorse.id !== horseId) {
        const index = horses.findIndex(h => h.id === horseId);
        if (index !== -1) {
            selectHorse(index);
        }
    }
}

let changeNamePrice = 50;

function showEditNameModal() {
    if (!selectedHorse) return;
    
    const modal = document.getElementById('editNameModal');
    const input = document.getElementById('editHorseNameInput');
    const priceElement = document.getElementById('changeNamePrice');
    input.value = selectedHorse.name;
    priceElement.textContent = `ค่าบริการ: $${changeNamePrice}`;
    modal.style.display = 'flex';
    input.focus();
    
    input.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[^a-zA-Z0-9\s]/g, '');
    });
    
    input.addEventListener('keypress', function(e) {
        const char = String.fromCharCode(e.which);
        if (!/[a-zA-Z0-9\s]/.test(char)) {
            e.preventDefault();
        }
    });
}

function hideEditNameModal() {
    const modal = document.getElementById('editNameModal');
    modal.style.display = 'none';
    const input = document.getElementById('editHorseNameInput');
    input.value = '';
}

function handleSaveHorseName() {
    if (!selectedHorse) return;
    
    const input = document.getElementById('editHorseNameInput');
    let newName = input.value.trim();
    
    newName = newName.replace(/[^a-zA-Z0-9\s]/g, '');
    
    if (!newName) {
        return;
    }
    
    if (!/^[a-zA-Z0-9\s]+$/.test(newName)) {
        return;
    }
    
    const saveBtn = document.getElementById('saveEditBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'กำลังบันทึก...';
    
    try {
        fetch(`https://${GetParentResourceName()}/horseSystem:updateName`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                horseId: selectedHorse.id,
                newName: newName
            })
        }).then(resp => {
            if (resp.ok) {
                return resp.json();
            } else {
                throw new Error('Network response was not ok');
            }
        }).then(resp => {
            selectedHorse.name = newName;
            const horseIndex = horses.findIndex(h => h.id === selectedHorse.id);
            if (horseIndex !== -1) {
                horses[horseIndex].name = newName;
            }
            renderHorseList();
            updateSelectedHorseInfo();
            hideEditNameModal();
            saveBtn.disabled = false;
            saveBtn.textContent = 'บันทึก';
            
            fetch(`https://${GetParentResourceName()}/horseSystem:updateHorses`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({})
            });
        }).catch(error => {
            console.error('Update name error:', error);
            saveBtn.disabled = false;
            saveBtn.textContent = 'บันทึก';
        });
    } catch (error) {
        console.error('Update name error:', error);
        saveBtn.disabled = false;
        saveBtn.textContent = 'บันทึก';
    }
}

window.addEventListener('message', function(event) {
    const data = event.data;
    
    if (data.type === 'openHorseMenu') {
        if (data.price) {
            changeNamePrice = data.price;
        }
        if (data.horseInfo) {
            horseInfoConfig = data.horseInfo;
        }
        openHorseMenu();
        updateHorses(data.horses || mockHorses);
    } else if (data.type === 'closeHorseMenu') {
        closeHorseMenu();
    } else if (data.type === 'showTextUI') {
        showTextUI(data.data);
    } else if (data.type === 'hideTextUI') {
        hideTextUI();
    } else if (data.type === 'showNotification') {
        showNotification(data.data.message, data.data.type);
    }
});

function showTextUI(data) {
    const container = document.getElementById('text3dContainer');
    const box = document.getElementById('text3dBox');
    const key = document.getElementById('text3dKey');
    const action = document.getElementById('text3dAction');
    
    if (data.key) {
        key.textContent = data.key;
    }
    if (data.text) {
        const textWithoutKey = data.text.replace(`[${data.key}]`, '').trim();
        action.textContent = textWithoutKey || data.text;
    }
    
    box.classList.remove('hiding');
    container.style.display = 'block';
}

function hideTextUI() {
    const container = document.getElementById('text3dContainer');
    const box = document.getElementById('text3dBox');
    
    box.classList.add('hiding');
    setTimeout(() => {
        container.style.display = 'none';
        box.classList.remove('hiding');
    }, 200);
}

document.addEventListener('DOMContentLoaded', () => {
    initHorseSystem();
});

function GetParentResourceName() {
    return window.location.hostname;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type || 'info'}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}
