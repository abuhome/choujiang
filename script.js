let participants = [];
let winners = [];
let isRolling = false;
let rollingInterval = null;

function updateParticipantList() {
    const listElement = document.getElementById('participantList');
    const countElement = document.getElementById('participantCount');
    
    countElement.textContent = participants.length;
    
    if (participants.length === 0) {
        listElement.innerHTML = '<div style="text-align: center; color: #999; padding: 20px;">暂无参与者</div>';
        return;
    }
    
    listElement.innerHTML = participants.map((name, index) => `
        <div class="participant-item">
            <span>${name}</span>
            <button onclick="removeParticipant(${index})">删除</button>
        </div>
    `).join('');
}

function addParticipant() {
    const input = document.getElementById('participantName');
    const name = input.value.trim();
    
    if (!name) {
        alert('请输入参与者姓名！');
        return;
    }
    
    if (participants.includes(name)) {
        alert('该参与者已存在！');
        return;
    }
    
    participants.push(name);
    input.value = '';
    updateParticipantList();
    saveToLocalStorage();
}

function bulkAddParticipants() {
    const textarea = document.getElementById('bulkParticipants');
    const names = textarea.value.split('\n')
        .map(name => name.trim())
        .filter(name => name.length > 0);
    
    if (names.length === 0) {
        alert('请输入参与者姓名！');
        return;
    }
    
    let addedCount = 0;
    names.forEach(name => {
        if (!participants.includes(name)) {
            participants.push(name);
            addedCount++;
        }
    });
    
    textarea.value = '';
    updateParticipantList();
    saveToLocalStorage();
    alert(`成功添加 ${addedCount} 个参与者！`);
}

function removeParticipant(index) {
    if (confirm(`确定要删除 "${participants[index]}" 吗？`)) {
        participants.splice(index, 1);
        updateParticipantList();
        saveToLocalStorage();
    }
}

function clearAllParticipants() {
    if (participants.length === 0) {
        alert('参与者列表已为空！');
        return;
    }
    
    if (confirm('确定要清空所有参与者吗？')) {
        participants = [];
        updateParticipantList();
        saveToLocalStorage();
    }
}

function startLottery() {
    if (participants.length === 0) {
        alert('请先添加参与者！');
        return;
    }
    
    const winnerCount = parseInt(document.getElementById('winnerCount').value);
    
    if (winnerCount > participants.length) {
        alert(`参与者人数不足！当前只有 ${participants.length} 人。`);
        return;
    }
    
    isRolling = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
    
    const display = document.getElementById('lotteryDisplay');
    display.classList.add('rolling');
    
    rollingInterval = setInterval(() => {
        const randomName = participants[Math.floor(Math.random() * participants.length)];
        document.getElementById('rollingName').textContent = randomName;
    }, 50);
}

function stopLottery() {
    if (!isRolling) return;
    
    clearInterval(rollingInterval);
    isRolling = false;
    
    const winnerCount = parseInt(document.getElementById('winnerCount').value);
    const removeWinner = document.getElementById('removeWinner').checked;
    
    const selectedWinners = [];
    const tempParticipants = [...participants];
    
    for (let i = 0; i < winnerCount; i++) {
        if (tempParticipants.length === 0) break;
        
        const randomIndex = Math.floor(Math.random() * tempParticipants.length);
        const winner = tempParticipants[randomIndex];
        selectedWinners.push(winner);
        tempParticipants.splice(randomIndex, 1);
    }
    
    const lastWinner = selectedWinners[selectedWinners.length - 1];
    document.getElementById('rollingName').textContent = selectedWinners.join('、');
    
    document.getElementById('lotteryDisplay').classList.remove('rolling');
    document.getElementById('startBtn').disabled = false;
    document.getElementById('stopBtn').disabled = true;
    
    selectedWinners.forEach((winner, index) => {
        setTimeout(() => {
            addWinner(winner);
            
            if (removeWinner) {
                const winnerIndex = participants.indexOf(winner);
                if (winnerIndex !== -1) {
                    participants.splice(winnerIndex, 1);
                }
            }
        }, index * 100);
    });
    
    if (removeWinner) {
        updateParticipantList();
        saveToLocalStorage();
    }
    
    createConfetti();
}

function addWinner(name) {
    const now = new Date();
    const timeString = now.toLocaleTimeString('zh-CN');
    
    winners.unshift({
        name: name,
        time: timeString,
        number: winners.length + 1
    });
    
    updateWinnersList();
    saveToLocalStorage();
}

function updateWinnersList() {
    const listElement = document.getElementById('winnersList');
    
    if (winners.length === 0) {
        listElement.innerHTML = '<div style="text-align: center; color: #999; padding: 20px;">暂无中奖记录</div>';
        return;
    }
    
    listElement.innerHTML = winners.map(winner => `
        <div class="winner-item">
            <div class="winner-number">第 ${winner.number} 位中奖者</div>
            <div class="winner-name">🎊 ${winner.name} 🎊</div>
            <div class="winner-time">${winner.time}</div>
        </div>
    `).join('');
}

function clearWinners() {
    if (winners.length === 0) {
        alert('中奖记录已为空！');
        return;
    }
    
    if (confirm('确定要清空所有中奖记录吗？')) {
        winners = [];
        updateWinnersList();
        saveToLocalStorage();
    }
}

function createConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 0.5 + 's';
            
            container.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }, i * 30);
    }
}

function saveToLocalStorage() {
    localStorage.setItem('lotteryParticipants', JSON.stringify(participants));
    localStorage.setItem('lotteryWinners', JSON.stringify(winners));
}

function loadFromLocalStorage() {
    const savedParticipants = localStorage.getItem('lotteryParticipants');
    const savedWinners = localStorage.getItem('lotteryWinners');
    
    if (savedParticipants) {
        participants = JSON.parse(savedParticipants);
    }
    
    if (savedWinners) {
        winners = JSON.parse(savedWinners);
    }
    
    updateParticipantList();
    updateWinnersList();
}

document.getElementById('participantName').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addParticipant();
    }
});

window.addEventListener('load', loadFromLocalStorage);
