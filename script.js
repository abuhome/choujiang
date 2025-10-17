let participants = [];
let prizes = [];
let winners = [];
let isRolling = false;
let rollingInterval = null;
let currentView = 'admin';

function updateParticipantList() {
    const listElement = document.getElementById('participantList');
    const countElement = document.getElementById('participantCount');
    const remainingElement = document.getElementById('remainingCount');
    
    countElement.textContent = participants.length;
    if (remainingElement) {
        remainingElement.textContent = participants.length;
    }
    
    if (participants.length === 0) {
        listElement.innerHTML = '<div class="empty-message">暂无参与者</div>';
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

function importParticipants() {
    document.getElementById('fileInput').click();
}

function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const lines = text.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
        
        let addedCount = 0;
        lines.forEach(name => {
            if (!participants.includes(name)) {
                participants.push(name);
                addedCount++;
            }
        });
        
        updateParticipantList();
        saveToLocalStorage();
        alert(`成功导入 ${addedCount} 个参与者！`);
    };
    reader.readAsText(file);
    event.target.value = '';
}

function exportParticipants() {
    if (participants.length === 0) {
        alert('暂无参与者可导出！');
        return;
    }
    
    const csvContent = participants.join('\n');
    downloadCSV(csvContent, '参与者名单.csv');
}

function addPrize() {
    const nameInput = document.getElementById('prizeName');
    const quantityInput = document.getElementById('prizeQuantity');
    const probabilityInput = document.getElementById('prizeProbability');
    
    const name = nameInput.value.trim();
    const quantity = parseInt(quantityInput.value);
    const probability = parseFloat(probabilityInput.value);
    
    if (!name) {
        alert('请输入奖品名称！');
        return;
    }
    
    if (isNaN(quantity) || quantity < 1) {
        alert('数量必须大于0！');
        return;
    }
    
    if (isNaN(probability) || probability < 0 || probability > 100) {
        alert('概率必须在0-100之间！');
        return;
    }
    
    prizes.push({
        id: Date.now(),
        name: name,
        quantity: quantity,
        originalQuantity: quantity,
        probability: probability
    });
    
    nameInput.value = '';
    quantityInput.value = '1';
    probabilityInput.value = '10';
    
    updatePrizeList();
    saveToLocalStorage();
}

function updatePrizeList() {
    const listElement = document.getElementById('prizeList');
    const totalProbabilityElement = document.getElementById('totalProbability');
    
    const totalProbability = prizes.reduce((sum, prize) => sum + prize.probability, 0);
    totalProbabilityElement.textContent = totalProbability.toFixed(2);
    
    if (prizes.length === 0) {
        listElement.innerHTML = '<div class="empty-message">暂无奖品</div>';
        return;
    }
    
    listElement.innerHTML = prizes.map(prize => `
        <div class="prize-item">
            <div class="prize-info-row">
                <strong>${prize.name}</strong>
                <span class="prize-quantity">剩余: ${prize.quantity}/${prize.originalQuantity}</span>
            </div>
            <div class="prize-details">
                <span>概率: ${prize.probability}%</span>
                <button onclick="removePrize(${prize.id})" class="delete-prize-btn">删除</button>
            </div>
        </div>
    `).join('');
}

function removePrize(prizeId) {
    if (confirm('确定要删除此奖品吗？')) {
        prizes = prizes.filter(p => p.id !== prizeId);
        updatePrizeList();
        saveToLocalStorage();
    }
}

function startLottery() {
    if (participants.length === 0) {
        alert('请先添加参与者！');
        return;
    }
    
    if (prizes.length === 0) {
        alert('请先设置奖品！');
        return;
    }
    
    const availablePrizes = prizes.filter(p => p.quantity > 0);
    if (availablePrizes.length === 0) {
        alert('所有奖品已抽完！');
        return;
    }
    
    isRolling = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
    
    const display = document.getElementById('lotteryDisplay');
    display.classList.add('rolling');
    
    const showAnimation = document.getElementById('showAnimation')?.checked !== false;
    
    if (showAnimation) {
        rollingInterval = setInterval(() => {
            const randomName = participants[Math.floor(Math.random() * participants.length)];
            const randomPrize = availablePrizes[Math.floor(Math.random() * availablePrizes.length)];
            document.getElementById('rollingName').textContent = randomName;
            document.getElementById('rollingPrize').textContent = randomPrize.name;
        }, 50);
    }
}

function stopLottery() {
    if (!isRolling) return;
    
    clearInterval(rollingInterval);
    isRolling = false;
    
    const preventDuplicates = document.getElementById('preventDuplicates')?.checked !== false;
    const removeWinner = document.getElementById('removeWinner')?.checked !== false;
    
    const availablePrizes = prizes.filter(p => p.quantity > 0);
    
    let eligibleParticipants = [...participants];
    if (preventDuplicates) {
        const winnerNames = winners.map(w => w.name);
        eligibleParticipants = participants.filter(p => !winnerNames.includes(p));
    }
    
    if (eligibleParticipants.length === 0) {
        alert('所有参与者都已中奖！');
        document.getElementById('lotteryDisplay').classList.remove('rolling');
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        return;
    }
    
    const selectedPrize = selectPrizeByProbability(availablePrizes);
    
    let winnerName;
    if (selectedPrize) {
        const randomIndex = Math.floor(Math.random() * eligibleParticipants.length);
        winnerName = eligibleParticipants[randomIndex];
        
        selectedPrize.quantity--;
        
        document.getElementById('rollingName').textContent = winnerName;
        document.getElementById('rollingPrize').textContent = selectedPrize.name;
        
        addWinner(winnerName, selectedPrize.name);
        
        if (removeWinner) {
            const participantIndex = participants.indexOf(winnerName);
            if (participantIndex !== -1) {
                participants.splice(participantIndex, 1);
            }
        }
        
        createConfetti();
        showCurrentResult(winnerName, selectedPrize.name);
    } else {
        document.getElementById('rollingName').textContent = '未中奖';
        document.getElementById('rollingPrize').textContent = '谢谢参与';
    }
    
    document.getElementById('lotteryDisplay').classList.remove('rolling');
    document.getElementById('startBtn').disabled = false;
    document.getElementById('stopBtn').disabled = true;
    
    updateParticipantList();
    updatePrizeList();
    saveToLocalStorage();
}

function selectPrizeByProbability(availablePrizes) {
    const totalProbability = availablePrizes.reduce((sum, prize) => sum + prize.probability, 0);
    const random = Math.random() * 100;
    
    if (random > totalProbability) {
        return null;
    }
    
    let cumulative = 0;
    for (const prize of availablePrizes) {
        cumulative += prize.probability;
        if (random <= cumulative) {
            return prize;
        }
    }
    
    return null;
}

function showCurrentResult(name, prize) {
    const resultDiv = document.getElementById('currentResult');
    const winnerDiv = document.getElementById('currentWinner');
    
    if (resultDiv && winnerDiv) {
        winnerDiv.innerHTML = `
            <div class="result-name">${name}</div>
            <div class="result-prize">获得：${prize}</div>
        `;
        resultDiv.style.display = 'block';
        
        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 5000);
    }
}

function addWinner(name, prize) {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN');
    
    winners.unshift({
        name: name,
        prize: prize,
        time: timeString,
        number: winners.length + 1
    });
    
    updateWinnersList();
    saveToLocalStorage();
}

function updateWinnersList() {
    const listElement = document.getElementById('winnersList');
    const displayList = document.getElementById('winnersDisplayList');
    
    const content = winners.length === 0 
        ? '<div class="empty-message">暂无中奖记录</div>'
        : winners.map(winner => `
            <div class="winner-item">
                <div class="winner-number">第 ${winner.number} 位中奖者</div>
                <div class="winner-name">🎊 ${winner.name} 🎊</div>
                <div class="winner-prize">奖品：${winner.prize}</div>
                <div class="winner-time">${winner.time}</div>
            </div>
        `).join('');
    
    if (listElement) listElement.innerHTML = content;
    if (displayList) displayList.innerHTML = content;
}

function clearWinners() {
    if (winners.length === 0) {
        alert('中奖记录已为空！');
        return;
    }
    
    if (confirm('确定要清空所有中奖记录吗？')) {
        winners = [];
        prizes.forEach(prize => {
            prize.quantity = prize.originalQuantity;
        });
        updateWinnersList();
        updatePrizeList();
        saveToLocalStorage();
    }
}

function exportWinners() {
    if (winners.length === 0) {
        alert('暂无中奖记录可导出！');
        return;
    }
    
    const csvContent = '序号,姓名,奖品,时间\n' + 
        winners.map(w => `${w.number},${w.name},${w.prize},${w.time}`).join('\n');
    
    downloadCSV(csvContent, '中奖记录.csv');
}

function downloadCSV(content, filename) {
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function toggleView() {
    const adminView = document.getElementById('adminView');
    const drawView = document.getElementById('drawView');
    const toggleBtn = document.getElementById('viewToggleBtn');
    
    if (currentView === 'admin') {
        adminView.style.display = 'none';
        drawView.style.display = 'block';
        toggleBtn.innerHTML = '<span id="viewToggleIcon">⚙️</span> 返回管理后台';
        currentView = 'draw';
    } else {
        adminView.style.display = 'block';
        drawView.style.display = 'none';
        toggleBtn.innerHTML = '<span id="viewToggleIcon">👁️</span> 切换到抽奖页面';
        currentView = 'admin';
    }
    
    updateParticipantList();
    updateWinnersList();
}

function shareDrawLink() {
    const modal = document.getElementById('shareModal');
    const linkInput = document.getElementById('shareLink');
    
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'draw');
    const shareUrl = url.toString();
    
    linkInput.value = shareUrl;
    modal.style.display = 'block';
    
    generateQRCode(shareUrl);
}

function closeShareModal() {
    document.getElementById('shareModal').style.display = 'none';
}

function copyShareLink() {
    const linkInput = document.getElementById('shareLink');
    linkInput.select();
    document.execCommand('copy');
    alert('链接已复制到剪贴板！');
}

function generateQRCode(text) {
    const qrcodeDiv = document.getElementById('qrcode');
    qrcodeDiv.innerHTML = '';
    
    const size = 200;
    const qrcode = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
    
    const img = document.createElement('img');
    img.src = qrcode;
    img.alt = 'QR Code';
    qrcodeDiv.appendChild(img);
}

function createConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e'];
    
    for (let i = 0; i < 80; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 0.5 + 's';
            confetti.style.width = (Math.random() * 10 + 5) + 'px';
            confetti.style.height = (Math.random() * 10 + 5) + 'px';
            
            container.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 4000);
        }, i * 20);
    }
}

function saveToLocalStorage() {
    localStorage.setItem('lotteryParticipants', JSON.stringify(participants));
    localStorage.setItem('lotteryPrizes', JSON.stringify(prizes));
    localStorage.setItem('lotteryWinners', JSON.stringify(winners));
}

function loadFromLocalStorage() {
    const savedParticipants = localStorage.getItem('lotteryParticipants');
    const savedPrizes = localStorage.getItem('lotteryPrizes');
    const savedWinners = localStorage.getItem('lotteryWinners');
    
    if (savedParticipants) {
        participants = JSON.parse(savedParticipants);
    }
    
    if (savedPrizes) {
        prizes = JSON.parse(savedPrizes);
    }
    
    if (savedWinners) {
        winners = JSON.parse(savedWinners);
    }
    
    updateParticipantList();
    updatePrizeList();
    updateWinnersList();
}

function checkURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const view = urlParams.get('view');
    
    if (view === 'draw') {
        toggleView();
    }
}

document.getElementById('participantName')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addParticipant();
    }
});

window.onclick = function(event) {
    const modal = document.getElementById('shareModal');
    if (event.target === modal) {
        closeShareModal();
    }
};

window.addEventListener('load', function() {
    loadFromLocalStorage();
    checkURLParams();
});
