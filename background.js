// 算法艺术背景生成
const canvas = document.createElement('canvas');
canvas.width = 1200;
canvas.height = 800;
document.body.appendChild(canvas);

const ctx = canvas.getContext('2d');

// 生成随机色彩
function getRandomColor() {
    const colors = [
        '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
        '#ffeead', '#feca57', '#ff9ff3', '#54a0ff',
        '#5f27cd', '#00d2d3', '#ff9f43', '#ee5a24'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// 绘制背景
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f5f7fa');
    gradient.addColorStop(1, '#c3cfe2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 绘制装饰元素
function drawDecorations() {
    // 绘制彩色圆点
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 15 + 5;
        ctx.fillStyle = getRandomColor();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制彩色线条
    for (let i = 0; i < 20; i++) {
        const x1 = Math.random() * canvas.width;
        const y1 = Math.random() * canvas.height;
        const x2 = Math.random() * canvas.width;
        const y2 = Math.random() * canvas.height;
        ctx.strokeStyle = getRandomColor();
        ctx.lineWidth = Math.random() * 3 + 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

// 绘制主图案
function drawMainPattern() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 200;
    
    // 绘制放射状线条
    for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        const startX = centerX;
        const startY = centerY;
        const endX = centerX + Math.cos(angle) * (radius + 50);
        const endY = centerY + Math.sin(angle) * (radius + 50);
        
        ctx.strokeStyle = getRandomColor();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }
    
    // 绘制中心圆圈
    ctx.fillStyle = '#667eea';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制中心文字
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('抽奖', centerX, centerY);
}

// 执行绘制
drawBackground();
drawDecorations();
drawMainPattern();

// 将 canvas 转换为图片并设置为背景
const dataURL = canvas.toDataURL('image/png');
document.body.style.backgroundImage = `url(${dataURL})`;
document.body.style.backgroundSize = 'cover';
document.body.style.backgroundPosition = 'center';

// 移除 canvas
document.body.removeChild(canvas);