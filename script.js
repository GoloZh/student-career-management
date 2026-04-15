// 全局变量
let tasks = [];
let courses = [];
let examPlans = [];
let currentExamType = 'postgraduate'; // 默认选择考研

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化事件监听器
    initEventListeners();
    
    // 初始化模态框监听器
    initModalListeners();
    
    // 加载保存的头像
    loadSavedAvatar();
    
    // 加载保存的背景风格
    loadSavedBackgroundStyle();
    
    // 加载保存的夜间模式状态
    loadSavedDarkMode();
    
    // 初始化学习时间数据
    initStudyTimeData();
    
    // 加载模拟数据
    loadMockData();
    
    // 初始化图表
    initCharts();
    
    // 初始化备考规划模块
    initExamPlans();
    
    // 初始化智能提醒系统
    initReminderSystem();
    
    // 初始化任务列表
    updateTasksList();
    
    // 初始化个性化任务拆解功能
    initTaskBreakdown();
    
    // 初始化通知
    initNotifications();
    
    // 加载和初始化常用工具
    loadTools();
    updateToolsList();
    
    // 更新仪表盘今日学习时间
    updateDashboardTodayStudyTime();
});

// 初始化事件监听器
function initEventListeners() {
    // 导航菜单点击
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            navigateToSection(section);
        });
    });
    
    // 备考规划标签切换
    const examTabs = document.querySelectorAll('.exam-tabs .tab');
    examTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const examType = this.getAttribute('data-exam');
            
            // 切换标签样式
            examTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // 切换面板显示
            const panels = document.querySelectorAll('.exam-panel');
            panels.forEach(panel => panel.classList.remove('active'));
            document.getElementById(examType).classList.add('active');
        });
    });

    
    // 任务过滤
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // 切换按钮样式
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 过滤任务
            filterTasks(filter);
        });
    });
    
    // 保存设置
    const saveSettingsBtn = document.querySelector('.settings-form .btn-primary');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', function() {
            saveSettings();
        });
    }
    
    // 点击页面其他地方关闭搜索结果
    document.addEventListener('click', function(e) {
        const searchBar = document.querySelector('.search-bar');
        const searchResults = document.getElementById('search-results');
        if (!searchBar.contains(e.target) && !searchResults.contains(e.target)) {
            searchResults.classList.remove('active');
        }
    });
}

// 处理搜索
function handleSearch(event) {
    // 如果是回车键，执行搜索
    if (event && event.key !== 'Enter') {
        return;
    }
    
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.trim().toLowerCase();
    const searchResults = document.getElementById('search-results');
    
    if (!searchTerm) {
        searchResults.classList.remove('active');
        return;
    }
    
    // 搜索任务
    const taskResults = tasks.filter(task => 
        task.title.toLowerCase().includes(searchTerm) || 
        task.description.toLowerCase().includes(searchTerm)
    );
    
    // 搜索课程
    const courseResults = courses.filter(course => 
        course.name.toLowerCase().includes(searchTerm)
    );
    
    // 显示搜索结果
    searchResults.innerHTML = '';
    
    if (taskResults.length === 0 && courseResults.length === 0) {
        searchResults.innerHTML = '<div class="no-results">暂无搜索结果</div>';
    } else {
        // 显示任务结果
        taskResults.forEach(task => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.innerHTML = `
                <div class="search-result-type">任务</div>
                <div class="search-result-title">${task.title}</div>
                <div class="search-result-description">${task.description || '无描述'}</div>
            `;
            resultItem.addEventListener('click', function() {
                navigateToSection('tasks');
                searchResults.classList.remove('active');
                searchInput.value = '';
            });
            searchResults.appendChild(resultItem);
        });
        
        // 显示课程结果
        courseResults.forEach(course => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.innerHTML = `
                <div class="search-result-type">课程</div>
                <div class="search-result-title">${course.name}</div>
                <div class="search-result-description">学分: ${course.credits} | 成绩: ${course.score}</div>
            `;
            resultItem.addEventListener('click', function() {
                navigateToSection('courses');
                searchResults.classList.remove('active');
                searchInput.value = '';
            });
            searchResults.appendChild(resultItem);
        });
    }
    
    searchResults.classList.add('active');
}



// 导航到指定 section
function navigateToSection(sectionId) {
    // 切换导航项样式
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    document.querySelector(`.nav-item[data-section="${sectionId}"]`).classList.add('active');
    
    // 切换 section 显示
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
}

// 智能提醒系统

// 任务表单切换
function switchToTaskForm(formType, taskId) {
    // 隐藏所有表单
    document.querySelectorAll('.task-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // 隐藏任务列表
    document.querySelector('.tasks-list').style.display = 'none';
    document.querySelector('.tasks-filter').style.display = 'none';
    
    // 显示对应的表单
    if (formType === 'add') {
        document.getElementById('add-task-form').classList.add('active');
        // 清空表单
        document.getElementById('task-title').value = '';
        document.getElementById('task-description').value = '';
        document.getElementById('task-due-date').value = '';
        document.getElementById('task-priority').value = 'medium';
    } else if (formType === 'edit' && taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('edit-task-form').classList.add('active');
            // 填充表单数据
            document.getElementById('edit-task-id').value = task.id;
            document.getElementById('edit-task-title').value = task.title;
            document.getElementById('edit-task-description').value = task.description || '';
            document.getElementById('edit-task-due-date').value = task.dueDate;
            document.getElementById('edit-task-priority').value = task.priority;
        }
    }
}

// 切换回任务列表
function switchToTaskList() {
    // 隐藏所有表单
    document.querySelectorAll('.task-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // 显示任务列表
    document.querySelector('.tasks-list').style.display = 'block';
    document.querySelector('.tasks-filter').style.display = 'flex';
}

// 删除任务
function deleteTask(taskId) {
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== taskId);
        updateTasksList();
        updateTaskCompletionChart();
        updateDashboard();
        showNotification('任务删除成功', 'success');
    }
}

// 提交添加任务表单
function submitAddTask(event) {
    event.preventDefault();
    
    const title = document.getElementById('task-title').value.trim();
    if (!title) {
        showNotification('请输入任务标题', 'error');
        return;
    }
    
    const description = document.getElementById('task-description').value.trim();
    const dueDate = document.getElementById('task-due-date').value || formatDate(new Date());
    const priority = document.getElementById('task-priority').value;
    
    const newTask = {
        id: tasks.length + 1,
        title: title,
        description: description,
        dueDate: dueDate,
        priority: priority,
        completed: false
    };
    
    addTask(newTask);
    updateTasksList();
    updateTaskCompletionChart();
    updateDashboard();
    updateTimerOptions();
    showNotification('任务添加成功', 'success');
    
    // 添加提醒
    addReminder(newTask);
    
    // 切换回任务列表
    switchToTaskList();
}

// 提交编辑任务表单
function submitEditTask(event) {
    event.preventDefault();
    
    const taskId = parseInt(document.getElementById('edit-task-id').value);
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const title = document.getElementById('edit-task-title').value.trim();
    if (!title) {
        showNotification('请输入任务标题', 'error');
        return;
    }
    
    const description = document.getElementById('edit-task-description').value.trim();
    const dueDate = document.getElementById('edit-task-due-date').value || formatDate(new Date());
    const priority = document.getElementById('edit-task-priority').value;
    
    task.title = title;
    task.description = description;
    task.dueDate = dueDate;
    task.priority = priority;
    
    updateTasksList();
    updateDashboard();
    showNotification('任务更新成功', 'success');
    
    // 更新提醒
    updateReminder(task);
    
    // 切换回任务列表
    switchToTaskList();
}

// 显示编辑用户名模态框
function showEditUsernameModal() {
    const modal = document.getElementById('edit-username-modal');
    modal.classList.add('active');
    
    // 清空表单
    document.getElementById('new-username').value = '';
}

// 关闭编辑用户名模态框
function closeEditUsernameModal() {
    const modal = document.getElementById('edit-username-modal');
    modal.classList.remove('active');
}

// 提交编辑用户名表单
function submitEditUsernameForm() {
    const newUsername = document.getElementById('new-username').value.trim();
    if (!newUsername) {
        showNotification('请输入用户名', 'error');
        return;
    }
    
    // 更新用户名
    const usernameElement = document.querySelector('.username');
    usernameElement.textContent = newUsername;
    
    showNotification('用户名更新成功', 'success');
    closeEditUsernameModal();
}

// 显示头像选择器
function showAvatarSelector() {
    const modal = document.getElementById('avatar-selector-modal');
    modal.classList.add('active');
    
    // 添加文件上传事件监听（确保只添加一次）
    const avatarUpload = document.getElementById('avatar-upload');
    if (!avatarUpload.dataset.listenerAdded) {
        avatarUpload.addEventListener('change', handleAvatarUpload);
        avatarUpload.dataset.listenerAdded = 'true';
    }
}

// 处理头像上传
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        showNotification('请选择图片文件', 'error');
        return;
    }
    
    // 验证文件大小（限制为2MB）
    if (file.size > 2 * 1024 * 1024) {
        showNotification('图片大小不能超过2MB', 'error');
        return;
    }
    
    // 读取文件
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarElement = document.querySelector('.avatar');
        const iconElement = avatarElement.querySelector('i');
        
        // 移除图标，添加图片
        if (iconElement) {
            iconElement.remove();
        }
        
        // 检查是否已有图片
        let imgElement = avatarElement.querySelector('img');
        if (!imgElement) {
            imgElement = document.createElement('img');
            imgElement.style.width = '100%';
            imgElement.style.height = '100%';
            imgElement.style.objectFit = 'cover';
            imgElement.style.borderRadius = '50%';
            avatarElement.appendChild(imgElement);
        }
        
        imgElement.src = e.target.result;
        
        // 保存到本地存储
        localStorage.setItem('userAvatar', 'custom');
        localStorage.setItem('userAvatarImage', e.target.result);
        
        showNotification('头像上传成功', 'success');
        closeAvatarSelector();
    };
    
    reader.readAsDataURL(file);
}

// 关闭头像选择器
function closeAvatarSelector() {
    const modal = document.getElementById('avatar-selector-modal');
    modal.classList.remove('active');
}

// 选择头像
function selectAvatar(iconName) {
    const avatarElement = document.querySelector('.avatar');
    const iconElement = avatarElement.querySelector('i');
    
    // 更新图标
    iconElement.className = 'fas fa-' + iconName;
    
    // 保存到本地存储
    localStorage.setItem('userAvatar', iconName);
    
    showNotification('头像更新成功', 'success');
    closeAvatarSelector();
}

// 加载保存的头像
function loadSavedAvatar() {
    const savedAvatar = localStorage.getItem('userAvatar');
    const avatarElement = document.querySelector('.avatar');
    
    if (savedAvatar === 'custom') {
        // 加载自定义图片
        const avatarImage = localStorage.getItem('userAvatarImage');
        if (avatarImage) {
            const iconElement = avatarElement.querySelector('i');
            if (iconElement) {
                iconElement.remove();
            }
            
            let imgElement = avatarElement.querySelector('img');
            if (!imgElement) {
                imgElement = document.createElement('img');
                imgElement.style.width = '100%';
                imgElement.style.height = '100%';
                imgElement.style.objectFit = 'cover';
                imgElement.style.borderRadius = '50%';
                avatarElement.appendChild(imgElement);
            }
            
            imgElement.src = avatarImage;
        }
    } else if (savedAvatar) {
        // 加载图标
        const iconElement = avatarElement.querySelector('i');
        if (iconElement) {
            iconElement.className = 'fas fa-' + savedAvatar;
        }
    } else {
        // 设置默认头像
        const iconElement = avatarElement.querySelector('i');
        if (iconElement) {
            iconElement.className = 'fas fa-user';
        }
        // 保存默认头像到本地存储
        localStorage.setItem('userAvatar', 'user');
    }
}

// 背景风格定义 - 更鲜艳的颜色
const backgroundStyles = {
    gradient1: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
    gradient2: 'linear-gradient(135deg, #f368e0 0%, #ff9ff3 100%)',
    gradient3: 'linear-gradient(135deg, #54a0ff 0%, #00d2d3 100%)',
    gradient4: 'linear-gradient(135deg, #00cec9 0%, #81ecec 100%)',
    gradient5: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
    gradient6: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
    gradient7: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
    gradient8: 'linear-gradient(135deg, #d63031 0%, #ff7675 100%)'
};

// 切换背景风格
function changeBackgroundStyle(styleName) {
    const body = document.body;
    body.style.background = backgroundStyles[styleName];
    
    // 更新选中状态
    const styleOptions = document.querySelectorAll('.style-option');
    styleOptions.forEach(option => {
        option.classList.remove('active');
    });
    document.querySelector(`.style-option[data-style="${styleName}"]`).classList.add('active');
    
    // 保存到本地存储
    localStorage.setItem('backgroundStyle', styleName);
    
    showNotification('背景风格已更新', 'success');
}

// 加载保存的背景风格
function loadSavedBackgroundStyle() {
    const savedStyle = localStorage.getItem('backgroundStyle') || 'gradient1';
    changeBackgroundStyle(savedStyle);
}

// 切换夜间模式
function toggleDarkMode() {
    const darkModeToggle = document.getElementById('dark-mode');
    const body = document.body;
    
    if (darkModeToggle.checked) {
        body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'true');
    } else {
        body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'false');
    }
    
    showNotification(darkModeToggle.checked ? '已切换到夜间模式' : '已切换到日间模式', 'success');
}

// 加载保存的夜间模式状态
function loadSavedDarkMode() {
    const savedDarkMode = localStorage.getItem('darkMode');
    const darkModeToggle = document.getElementById('dark-mode');
    
    if (savedDarkMode === 'true') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.checked = true;
        }
    }
}

// 作业数据
let assignments = [];

// 显示课程作业管理
function showCourseAssignments(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    // 显示作业管理模态框
    const modal = document.getElementById('assignments-modal');
    const courseNameElement = document.getElementById('assignment-course-name');
    courseNameElement.textContent = course.name;
    
    // 保存当前课程ID
    document.getElementById('assignment-course-id').value = courseId;
    
    // 更新作业列表
    updateAssignmentsList(courseId);
    
    modal.classList.add('active');
}

// 关闭作业管理模态框
function closeAssignmentsModal() {
    const modal = document.getElementById('assignments-modal');
    modal.classList.remove('active');
}

// 显示添加作业模态框
function showAddAssignmentModal() {
    const modal = document.getElementById('add-assignment-modal');
    modal.classList.add('active');
    
    // 清空表单
    document.getElementById('assignment-title').value = '';
    document.getElementById('assignment-description').value = '';
    document.getElementById('assignment-due-date').value = '';
    document.getElementById('assignment-status').value = 'pending';
}

// 关闭添加作业模态框
function closeAddAssignmentModal() {
    const modal = document.getElementById('add-assignment-modal');
    modal.classList.remove('active');
}

// 提交添加作业表单
function submitAddAssignmentForm() {
    const courseId = parseInt(document.getElementById('assignment-course-id').value);
    const title = document.getElementById('assignment-title').value.trim();
    
    if (!title) {
        showNotification('请输入作业标题', 'error');
        return;
    }
    
    const description = document.getElementById('assignment-description').value.trim();
    const dueDate = document.getElementById('assignment-due-date').value || formatDate(new Date());
    const status = document.getElementById('assignment-status').value;
    
    const newAssignment = {
        id: assignments.length + 1,
        courseId: courseId,
        title: title,
        description: description,
        dueDate: dueDate,
        status: status
    };
    
    assignments.push(newAssignment);
    updateAssignmentsList(courseId);
    showNotification('作业添加成功', 'success');
    closeAddAssignmentModal();
}

// 切换作业完成状态
function toggleAssignmentStatus(assignmentId) {
    const assignment = assignments.find(a => a.id === assignmentId);
    if (assignment) {
        assignment.status = assignment.status === 'pending' ? 'completed' : 'pending';
        updateAssignmentsList(assignment.courseId);
        showNotification('作业状态已更新', 'success');
    }
}

// 删除作业
function deleteAssignment(assignmentId) {
    const assignment = assignments.find(a => a.id === assignmentId);
    if (assignment) {
        assignments = assignments.filter(a => a.id !== assignmentId);
        updateAssignmentsList(assignment.courseId);
        showNotification('作业删除成功', 'success');
    }
}

// 更新作业列表
function updateAssignmentsList(courseId) {
    const assignmentsList = document.getElementById('assignments-list');
    if (!assignmentsList) return;
    
    const courseAssignments = assignments.filter(a => a.courseId === courseId);
    
    if (courseAssignments.length === 0) {
        assignmentsList.innerHTML = '<p style="text-align: center; color: #999; padding: 40px 0;">暂无作业</p>';
        return;
    }
    
    assignmentsList.innerHTML = '';
    
    courseAssignments.forEach(assignment => {
        const assignmentCard = document.createElement('div');
        assignmentCard.className = `assignment-card ${assignment.status === 'completed' ? 'completed' : ''}`;
        
        assignmentCard.innerHTML = `
            <div class="assignment-header">
                <h4 class="assignment-title">${assignment.title}</h4>
                <span class="assignment-status ${assignment.status}">${assignment.status === 'completed' ? '已完成' : '未完成'}</span>
            </div>
            ${assignment.description ? `<p class="assignment-description">${assignment.description}</p>` : ''}
            <div class="assignment-meta">
                <span>截止日期: ${assignment.dueDate}</span>
                <div class="assignment-actions">
                    <button class="btn-sm" onclick="toggleAssignmentStatus(${assignment.id})")">${assignment.status === 'completed' ? '标记为未完成' : '标记为已完成'}</button>
                    <button class="btn-sm btn-danger" onclick="deleteAssignment(${assignment.id})")">删除</button>
                </div>
            </div>
        `;
        
        assignmentsList.appendChild(assignmentCard);
    });
}

// 切换任务完成状态
function toggleTaskCompletion(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        updateTasksList();
        updateTaskCompletionChart();
        updateDashboard();
        
        if (task.completed) {
            showNotification('任务已完成', 'success');
        }
    }
}

// 添加点击模态框外部区域关闭模态框的功能
function initModalListeners() {
    // 为所有模态框添加点击外部关闭功能
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
}

// 更新任务列表
function updateTasksList() {
    const container = document.getElementById('tasks');
    if (!container) return;
    
    const tasksList = container.querySelector('.tasks-list');
    if (!tasksList) return;
    
    tasksList.innerHTML = '';
    
    tasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        
        // 检查是否逾期
        const isOverdue = isTaskOverdue(task.dueDate);
        const overdueClass = isOverdue && !task.completed ? 'overdue' : '';
        
        taskCard.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTaskCompletion(${task.id})">
            <div class="task-content ${overdueClass}">
                <h3>${task.title}</h3>
                <p class="task-description">${task.description || '无'}</p>
                <div class="task-meta">
                    <span class="due-date">截止日期: ${task.dueDate}</span>
                    <span class="${getPriorityClass(task.priority)}">${task.priority === 'high' ? '高优先级' : task.priority === 'medium' ? '中优先级' : '低优先级'}</span>
                    ${isOverdue && !task.completed ? '<span class="overdue-badge">逾期</span>' : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-sm" onclick="switchToTaskForm('edit', ${task.id})">编辑</button>
                <button class="btn-sm btn-danger" onclick="deleteTask(${task.id})">删除</button>
            </div>
        `;
        tasksList.appendChild(taskCard);
    });
}

// 过滤任务
function filterTasks(filter) {
    const taskCards = document.querySelectorAll('.task-card');
    taskCards.forEach(card => {
        const checkbox = card.querySelector('input[type="checkbox"]');
        const isCompleted = checkbox.checked;
        
        if (filter === 'all') {
            card.style.display = 'flex';
        } else if (filter === 'pending' && !isCompleted) {
            card.style.display = 'flex';
        } else if (filter === 'completed' && isCompleted) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// 通知中心
let notifications = [];

// 添加通知
function addNotification(message, type = 'info') {
    const notification = {
        id: notifications.length + 1,
        message: message,
        type: type,
        timestamp: new Date().toLocaleString()
    };
    notifications.unshift(notification);
    
    // 限制通知数量
    if (notifications.length > 20) {
        notifications = notifications.slice(0, 20);
    }
    
    updateNotificationBadge();
}

// 更新通知徽章
function updateNotificationBadge() {
    const badge = document.querySelector('.badge');
    if (badge) {
        badge.textContent = notifications.length;
    }
}

// 显示通知中心
function showNotificationCenter() {
    if (notifications.length === 0) {
        showNotification('暂无通知', 'info');
        return;
    }
    
    let notificationList = '通知中心:\n\n';
    notifications.forEach(notification => {
        notificationList += `[${notification.timestamp}] ${notification.message}\n`;
    });
    
    alert(notificationList);
    
    // 清空通知
    notifications = [];
    updateNotificationBadge();
}

// 常用工具管理
let tools = [];

// 显示添加工具模态框
function showAddToolModal() {
    const modal = document.getElementById('add-tool-modal');
    modal.classList.add('active');
    
    // 清空表单
    document.getElementById('tool-name').value = '';
    document.getElementById('tool-url').value = '';
    document.getElementById('tool-icon').value = 'fa-external-link-alt';
    updateIconPreview('fa-external-link-alt');
    
    // 添加图标选项点击事件
    const iconOptions = document.querySelectorAll('.icon-option');
    iconOptions.forEach(option => {
        option.addEventListener('click', function() {
            const icon = this.getAttribute('data-icon');
            document.getElementById('tool-icon').value = icon;
            updateIconPreview(icon);
            
            // 更新选中状态
            iconOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // 添加输入框变化事件
    document.getElementById('tool-icon').addEventListener('input', function() {
        updateIconPreview(this.value);
        // 移除所有选中状态
        iconOptions.forEach(opt => opt.classList.remove('active'));
    });
}

// 更新图标预览
function updateIconPreview(icon) {
    const iconPreview = document.querySelector('.icon-preview i');
    if (iconPreview) {
        // 移除所有fas和fab类
        iconPreview.className = '';
        // 添加新的图标类
        if (icon.includes('fab')) {
            iconPreview.className = `fab ${icon}`;
        } else {
            iconPreview.className = `fas ${icon}`;
        }
    }
}

// 关闭添加工具模态框
function closeAddToolModal() {
    const modal = document.getElementById('add-tool-modal');
    modal.classList.remove('active');
}

// 提交添加工具表单
function submitAddToolForm() {
    const name = document.getElementById('tool-name').value.trim();
    const url = document.getElementById('tool-url').value.trim();
    const icon = document.getElementById('tool-icon').value.trim() || 'fa-external-link-alt';
    
    if (!name || !url) {
        showNotification('请填写工具名称和网址', 'error');
        return;
    }
    
    const newTool = {
        id: tools.length + 1,
        name: name,
        url: url,
        icon: icon
    };
    
    tools.push(newTool);
    saveTools();
    updateToolsList();
    showNotification('工具添加成功', 'success');
    closeAddToolModal();
}

// 保存工具到本地存储
function saveTools() {
    localStorage.setItem('tools', JSON.stringify(tools));
}

// 加载工具从本地存储
function loadTools() {
    const savedTools = localStorage.getItem('tools');
    if (savedTools) {
        tools = JSON.parse(savedTools);
    } else {
        // 添加默认工具
        tools = [
            { id: 1, name: '百度搜索', url: 'https://www.baidu.com', icon: 'fa-search' },
            { id: 2, name: 'B站学习', url: 'https://www.bilibili.com', icon: 'fa-play' },
            { id: 3, name: 'GitHub', url: 'https://github.com', icon: 'fa-github' }
        ];
        saveTools();
    }
}

// 更新工具列表
function updateToolsList() {
    const toolsList = document.getElementById('tools-list');
    if (!toolsList) return;
    
    toolsList.innerHTML = '';
    
    tools.forEach(tool => {
        const toolItem = document.createElement('div');
        toolItem.className = 'tool-item';
        toolItem.innerHTML = `
            <i class="fas ${tool.icon}"></i>
            <span class="tool-name">${tool.name}</span>
            <button class="delete-tool" onclick="deleteTool(${tool.id})">删除</button>
        `;
        
        // 点击工具打开网址
        toolItem.addEventListener('click', function(e) {
            if (!e.target.classList.contains('delete-tool')) {
                window.open(tool.url, '_blank');
            }
        });
        
        toolsList.appendChild(toolItem);
    });
}

// 删除工具
function deleteTool(toolId) {
    if (confirm('确定要删除这个工具吗？')) {
        tools = tools.filter(tool => tool.id !== toolId);
        saveTools();
        updateToolsList();
        showNotification('工具删除成功', 'success');
    }
}

// 转盘功能

// 显示转盘模态框
function showWheelModal() {
    const modal = document.getElementById('wheel-modal');
    modal.classList.add('active');
    
    // 添加删除选项事件
    const deleteButtons = document.querySelectorAll('#wheel-items .delete-wheel-item');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            deleteWheelItem(this);
        });
    });
    
    // 初始更新转盘标签
    setTimeout(() => {
        updateWheelLabels();
    }, 100); // 延迟执行，确保DOM已经完全渲染
}

// 更新转盘标签
function updateWheelLabels() {
    const labelsContainer = document.getElementById('wheel-labels');
    const wheel = document.getElementById('wheel');
    // 直接获取所有输入框
    const inputs = document.getElementById('wheel-items').getElementsByTagName('input');
    const items = [];
    
    console.log('Found inputs:', inputs.length);
    
    for (let i = 0; i < inputs.length; i++) {
        const value = inputs[i].value.trim();
        console.log('Input value:', value);
        if (value) {
            items.push(value);
        }
    }
    
    console.log('Collected items:', items);
    
    // 清空容器
    labelsContainer.innerHTML = '';
    
    // 重置轮盘滚动位置
    wheel.style.transition = 'none';
    wheel.style.transform = 'translateX(0)';
    void wheel.offsetWidth; // 强制重排
    
    if (items.length === 0) {
        // 添加默认内容，避免全白界面
        const defaultLabel = document.createElement('div');
        defaultLabel.className = 'wheel-label';
        defaultLabel.textContent = '请添加抽奖选项';
        defaultLabel.style.backgroundColor = '#999';
        defaultLabel.style.width = '150px';
        defaultLabel.style.height = '150px';
        defaultLabel.style.display = 'flex';
        defaultLabel.style.alignItems = 'center';
        defaultLabel.style.justifyContent = 'center';
        defaultLabel.style.fontSize = '16px';
        defaultLabel.style.fontWeight = '700';
        defaultLabel.style.color = 'white';
        defaultLabel.style.textShadow = '0 2px 4px rgba(0, 0, 0, 0.5)';
        defaultLabel.style.textAlign = 'center';
        defaultLabel.style.whiteSpace = 'nowrap';
        defaultLabel.style.pointerEvents = 'none';
        
        labelsContainer.appendChild(defaultLabel);
        console.log('Added default label');
        return;
    }
    
    const colors = [
        '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
        '#ffeead', '#feca57', '#ff9ff3', '#54a0ff',
        '#5f27cd', '#00d2d3', '#ff9f43', '#ee5a24'
    ];
    
    // 复制标签多次以创建循环效果
    const repeatCount = 20; // 重复20次，确保有足够的循环
    for (let repeat = 0; repeat < repeatCount; repeat++) {
        items.forEach((item, index) => {
            const label = document.createElement('div');
            label.className = 'wheel-label';
            label.textContent = item;
            label.style.backgroundColor = colors[index % colors.length];
            label.style.minWidth = '150px';
            label.style.height = '100%';
            label.style.display = 'flex';
            label.style.alignItems = 'center';
            label.style.justifyContent = 'center';
            label.style.fontSize = '16px';
            label.style.fontWeight = '700';
            label.style.color = 'white';
            label.style.textShadow = '0 2px 4px rgba(0, 0, 0, 0.5)';
            label.style.textAlign = 'center';
            label.style.whiteSpace = 'nowrap';
            label.style.pointerEvents = 'none';
            label.style.boxSizing = 'border-box';
            label.style.padding = '0 20px';
            
            labelsContainer.appendChild(label);
        });
    }
    
    console.log('Added', items.length * repeatCount, 'labels');
    // 验证容器内容
    console.log('Labels container children:', labelsContainer.children.length);
    
    // 恢复轮盘过渡效果
    wheel.style.transition = 'transform 3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
}

// 删除转盘选项
function deleteWheelItem(button) {
    const wheelItem = button.parentElement;
    wheelItem.remove();
    updateWheelLabels();
}

// 关闭转盘模态框
function closeWheelModal() {
    const modal = document.getElementById('wheel-modal');
    modal.classList.remove('active');
}

// 添加转盘选项
function addWheelItem() {
    const wheelItems = document.getElementById('wheel-items');
    const wheelItem = document.createElement('div');
    wheelItem.className = 'wheel-item';
    wheelItem.innerHTML = `
        <input type="text" placeholder="输入选项内容" oninput="updateWheelLabels()">
        <button class="delete-wheel-item" onclick="deleteWheelItem(this)">×</button>
    `;
    
    wheelItems.appendChild(wheelItem);
    updateWheelLabels();
}

// 旋转转盘
function spinWheel() {
    const wheel = document.getElementById('wheel');
    // 使用与updateWheelLabels函数相同的精确选择器
    const wheelItems = document.querySelectorAll('#wheel-items .wheel-item input');
    const items = [];
    
    // 收集所有选项
    wheelItems.forEach(input => {
        const value = input.value.trim();
        if (value) {
            items.push(value);
        }
    });
    
    if (items.length < 2) {
        showNotification('至少需要2个选项才能抽奖', 'error');
        return;
    }
    
    // 计算滚动距离
    const randomIndex = Math.floor(Math.random() * items.length);
    const itemWidth = 150; // 每个标签的宽度
    const containerWidth = wheel.offsetWidth; // 容器实际宽度
    
    // 计算滚动距离：确保从中间位置开始，加上足够的循环圈数
    // 起始位置（中间的重复组）
    const startPosition = items.length * itemWidth * 8; // 从更中间的位置开始
    // 指针在容器中间，需要减去半个容器宽度和半个标签宽度
    const pointerOffset = (containerWidth / 2) - (itemWidth / 2);
    // 目标位置
    const targetPosition = startPosition + (randomIndex * itemWidth) - pointerOffset;
    // 增加更多的循环圈数，确保有足够的标签
    const totalScrollDistance = targetPosition + (items.length * itemWidth * 8);
    
    // 重置滚动位置，确保每次都有动画效果
    wheel.style.transition = 'none';
    wheel.style.transform = 'translateX(0)';
    
    // 强制重排
    void wheel.offsetWidth;
    
    // 恢复动画效果并滚动，减慢速度到5秒
    wheel.style.transition = 'transform 5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    wheel.style.transform = `translateX(-${totalScrollDistance}px)`;
    
    // 禁用按钮
    const spinBtn = document.querySelector('.spin-btn');
    spinBtn.disabled = true;
    spinBtn.textContent = '抽奖中...';
    
    // 重置结果显示
    document.getElementById('result-value').textContent = '抽奖中...';
    
    // 显示结果
    setTimeout(() => {
        // 直接使用randomIndex作为结果，确保指针指向的标签与结果一致
        const result = items[randomIndex];
        document.getElementById('result-value').textContent = result;
        showNotification(`恭喜你抽到了: ${result}`, 'success');
        
        // 恢复按钮
        spinBtn.disabled = false;
        spinBtn.textContent = '开始抽奖';
    }, 5000);
}

// 初始化通知
function initNotifications() {
    // 添加一些默认通知
    addNotification('欢迎使用学业与职业发展管理系统！', 'info');
    addNotification('您有3个待完成的任务', 'warning');
    addNotification('高等数学作业今天到期', 'warning');
}

// 智能提醒系统
let reminders = [];

// 添加提醒
function addReminder(task) {
    const reminder = {
        id: reminders.length + 1,
        taskId: task.id,
        title: task.title,
        dueDate: task.dueDate,
        priority: task.priority
    };
    reminders.push(reminder);
    
    // 检查是否需要立即提醒
    checkReminders();
}

// 更新提醒
function updateReminder(task) {
    const reminderIndex = reminders.findIndex(r => r.taskId === task.id);
    if (reminderIndex !== -1) {
        reminders[reminderIndex] = {
            ...reminders[reminderIndex],
            title: task.title,
            dueDate: task.dueDate,
            priority: task.priority
        };
    }
}

// 检查提醒
function checkReminders() {
    const today = new Date();
    
    reminders.forEach(reminder => {
        const daysRemaining = getDaysRemaining(reminder.dueDate);
        
        // 今天到期的任务
        if (daysRemaining === 0) {
            showNotification(`任务 "${reminder.title}" 今天到期`, 'warning');
            addNotification(`任务 "${reminder.title}" 今天到期`, 'warning');
            // 尝试发送浏览器通知
            sendBrowserNotification(`任务到期提醒`, `任务 "${reminder.title}" 今天到期`);
        }
        // 明天到期的任务
        else if (daysRemaining === 1) {
            showNotification(`任务 "${reminder.title}" 明天到期`, 'info');
            addNotification(`任务 "${reminder.title}" 明天到期`, 'info');
        }
        // 逾期的任务
        else if (daysRemaining < 0) {
            showNotification(`任务 "${reminder.title}" 已逾期`, 'error');
            addNotification(`任务 "${reminder.title}" 已逾期`, 'error');
            // 尝试发送浏览器通知
            sendBrowserNotification(`任务逾期提醒`, `任务 "${reminder.title}" 已逾期`);
        }
    });
}

// 发送浏览器通知
function sendBrowserNotification(title, message) {
    // 检查浏览器是否支持通知
    if ('Notification' in window) {
        // 请求通知权限
        if (Notification.permission === 'granted') {
            // 发送通知
            new Notification(title, {
                body: message,
                icon: 'https://cdn-icons-png.flaticon.com/512/3291/3291695.png'
            });
        } else if (Notification.permission !== 'denied') {
            // 请求权限
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification(title, {
                        body: message,
                        icon: 'https://cdn-icons-png.flaticon.com/512/3291/3291695.png'
                    });
                }
            });
        }
    }
}

// 初始化智能提醒系统
function initReminderSystem() {
    // 每分钟检查一次提醒，减少性能消耗
    setInterval(checkReminders, 60000);
    
    // 初始检查
    checkReminders();
}

// 保存设置
function saveSettings() {
    // 模拟保存设置
    showNotification('设置保存成功', 'success');
}

// 显示通知
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// 进度追踪功能

// 全局图表对象
let charts = {};

// 初始化图表
function initCharts() {
    // 学习时间统计图表
    const studyTimeCtx = document.getElementById('studyTimeChart');
    if (studyTimeCtx) {
        charts.studyTime = new Chart(studyTimeCtx, {
            type: 'bar',
            data: {
                labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
                datasets: [{
                    label: '学习时间（小时）',
                    data: studyTimeData.weekly,
                    backgroundColor: 'rgba(102, 126, 234, 0.6)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10
                    }
                }
            }
        });
    }
    
    // 任务完成情况图表
    const taskCompletionCtx = document.getElementById('taskCompletionChart');
    if (taskCompletionCtx) {
        charts.taskCompletion = new Chart(taskCompletionCtx, {
            type: 'doughnut',
            data: {
                labels: ['已完成', '待完成'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['rgba(102, 126, 234, 0.6)', 'rgba(200, 200, 200, 0.6)'],
                    borderColor: ['rgba(102, 126, 234, 1)', 'rgba(200, 200, 200, 1)'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
        // 初始化后立即更新为实际任务数据
        updateTaskCompletionChart();
    }
    
    // 备考进度图表
    const examProgressCtx = document.getElementById('examProgressChart');
    if (examProgressCtx) {
        charts.examProgress = new Chart(examProgressCtx, {
            type: 'radar',
            data: {
                labels: [],
                datasets: [{
                    label: '复习进度',
                    data: [],
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 2,
                    pointBackgroundColor: 'rgba(102, 126, 234, 1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
        // 初始化后立即更新为实际备考进度数据
        updateExamProgressChart();
    }
}

// 更新任务完成情况图表
function updateTaskCompletionChart() {
    if (!charts.taskCompletion) return;
    
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = tasks.filter(t => !t.completed).length;
    
    charts.taskCompletion.data.datasets[0].data = [completedTasks, pendingTasks];
    charts.taskCompletion.update();
}

// 更新备考进度图表
function updateExamProgressChart() {
    if (!charts.examProgress) return;
    
    // 获取所有考试类型的所有科目
    let allSubjects = [];
    Object.values(examPlans).forEach(plan => {
        allSubjects = allSubjects.concat(plan);
    });
    
    // 提取科目名称和进度
    const labels = allSubjects.map(s => s.name);
    const data = allSubjects.map(s => s.progress);
    
    charts.examProgress.data.labels = labels;
    charts.examProgress.data.datasets[0].data = data;
    charts.examProgress.update();
}

// 学习计时器
let timerInterval;
let timerSeconds = 0;
let isTimerRunning = false;

// 倒计时
let countdownInterval;
let countdownSeconds = 0;
let isCountdownRunning = false;



// 开始计时器
function startTimer() {
    if (!isTimerRunning) {
        isTimerRunning = true;
        document.getElementById('start-timer').disabled = true;
        document.getElementById('pause-timer').disabled = false;
        document.getElementById('stop-timer').disabled = false;
        
        timerInterval = setInterval(function() {
            timerSeconds++;
            updateTimerDisplay();
        }, 1000);
        
        showNotification('计时器已开始', 'success');
    }
}

// 暂停计时器
function pauseTimer() {
    if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        document.getElementById('start-timer').disabled = false;
        document.getElementById('pause-timer').disabled = true;
        showNotification('计时器已暂停', 'info');
    }
}

// 停止计时器
function stopTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    
    // 计算学习时间（小时）
    const hours = timerSeconds / 3600;
    
    // 记录学习时间
    recordStudyTime(hours);
    
    // 重置计时器
    resetTimer();
}

// 重置计时器
function resetTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timerSeconds = 0;
    updateTimerDisplay();
    
    // 重置按钮状态
    document.getElementById('start-timer').disabled = false;
    document.getElementById('pause-timer').disabled = true;
    document.getElementById('stop-timer').disabled = true;
}

// 更新计时器显示
function updateTimerDisplay() {
    const hours = Math.floor(timerSeconds / 3600);
    const minutes = Math.floor((timerSeconds % 3600) / 60);
    const seconds = timerSeconds % 60;
    
    document.getElementById('timer').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// 学习时间数据存储
let studyTimeData = {
    today: 0, // 今日学习时间（小时）
    weekly: [0, 0, 0, 0, 0, 0, 0] // 周一到周日的学习时间
};

// 初始化学习时间数据
function initStudyTimeData() {
    const savedData = localStorage.getItem('studyTimeData');
    if (savedData) {
        studyTimeData = JSON.parse(savedData);
    } else {
        // 初始化今日学习时间
        const today = new Date().getDay();
        studyTimeData.weekly[today === 0 ? 6 : today - 1] = 0;
        saveStudyTimeData();
    }
}

// 保存学习时间数据
function saveStudyTimeData() {
    localStorage.setItem('studyTimeData', JSON.stringify(studyTimeData));
}

// 记录学习时间
function recordStudyTime(hours) {
    // 记录今日学习时间
    studyTimeData.today += hours;
    
    // 记录到本周数据中
    const today = new Date().getDay();
    studyTimeData.weekly[today === 0 ? 6 : today - 1] += hours;
    
    // 保存数据
    saveStudyTimeData();
    
    showNotification(`已记录学习时间 ${hours.toFixed(2)} 小时`, 'success');
    
    // 更新学习时间图表
    updateStudyTimeChart();
    
    // 更新仪表盘今日学习时间
    updateDashboardTodayStudyTime();
}

// 更新学习时间图表
function updateStudyTimeChart() {
    if (!charts.studyTime) return;
    
    // 使用实际的学习时间数据
    charts.studyTime.data.datasets[0].data = studyTimeData.weekly;
    charts.studyTime.update();
}

// 更新仪表盘今日学习时间
function updateDashboardTodayStudyTime() {
    const todayStudyTimeElement = document.getElementById('today-study-time');
    if (todayStudyTimeElement) {
        todayStudyTimeElement.textContent = studyTimeData.today.toFixed(2) + ' 小时';
    }
}

// 计算学习计划完成率
function calculatePlanCompletion() {
    const totalTasks = tasks.length;
    if (totalTasks === 0) return 0;
    
    const completedTasks = tasks.filter(t => t.completed).length;
    return Math.round((completedTasks / totalTasks) * 100);
}

// 显示学习统计信息
function showStudyStats() {
    const completionRate = calculatePlanCompletion();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    
    let stats = `学习统计:\n\n`;
    stats += `任务总数: ${totalTasks}\n`;
    stats += `已完成: ${completedTasks}\n`;
    stats += `待完成: ${pendingTasks}\n`;
    stats += `完成率: ${completionRate}%\n`;
    
    alert(stats);
}

// 个性化任务拆解功能

// 计划模板
const planTemplates = {
    postgraduate: {
        name: '考研备考计划',
        tasks: [
            { title: '政治基础复习', description: '复习马原、毛中特等基础知识', priority: 'high' },
            { title: '英语单词背诵', description: '每天背诵100个单词', priority: 'high' },
            { title: '英语阅读练习', description: '每天做2篇阅读', priority: 'medium' },
            { title: '专业课第一轮复习', description: '梳理专业课知识点', priority: 'high' },
            { title: '数学基础复习', description: '复习高等数学基础知识', priority: 'high' }
        ]
    },
    civilService: {
        name: '考公备考计划',
        tasks: [
            { title: '行测基础学习', description: '学习行测各模块基础知识', priority: 'high' },
            { title: '申论写作练习', description: '每周写2篇申论', priority: 'medium' },
            { title: '行测真题练习', description: '每周做2套行测真题', priority: 'high' },
            { title: '时政热点学习', description: '每天关注时政新闻', priority: 'medium' },
            { title: '面试准备', description: '练习结构化面试', priority: 'low' }
        ]
    },

};

// 任务拆解界面切换
function switchToTaskBreakdownForm(formType) {
    // 隐藏所有表单
    document.querySelectorAll('.breakdown-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // 隐藏工具卡片
    document.querySelector('.task-breakdown-container').style.display = 'none';
    
    // 显示对应的表单
    if (formType === 'custom') {
        document.getElementById('custom-breakdown-form').classList.add('active');
    } else if (formType === 'template') {
        document.getElementById('template-breakdown-form').classList.add('active');
    } else if (formType === 'recommend') {
        document.getElementById('recommend-breakdown-form').classList.add('active');
        generateRecommendations();
    }
}

// 切换回工具卡片
function switchToTaskBreakdownTools() {
    // 隐藏所有表单
    document.querySelectorAll('.breakdown-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // 显示工具卡片
    document.querySelector('.task-breakdown-container').style.display = 'grid';
}

// 生成子任务输入框
function generateSubtaskInputs() {
    const count = parseInt(document.getElementById('subtask-count').value);
    const container = document.getElementById('subtasks-container');
    
    if (isNaN(count) || count <= 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = '';
    for (let i = 1; i <= count; i++) {
        const subtaskItem = document.createElement('div');
        subtaskItem.className = 'subtask-item';
        subtaskItem.innerHTML = `
            <input type="text" id="subtask-${i}" placeholder="子任务 ${i}" required>
            <button type="button" onclick="removeSubtask(this)">删除</button>
        `;
        container.appendChild(subtaskItem);
    }
}

// 删除子任务
function removeSubtask(button) {
    button.parentElement.remove();
}

// 提交自定义任务拆解
function submitCustomBreakdown(event) {
    event.preventDefault();
    
    const mainTaskName = document.getElementById('main-task-name').value.trim();
    const subtaskCount = parseInt(document.getElementById('subtask-count').value);
    const dueDate = document.getElementById('breakdown-due-date').value || formatDate(new Date());
    
    if (!mainTaskName) {
        showNotification('请输入主任务名称', 'error');
        return;
    }
    
    if (isNaN(subtaskCount) || subtaskCount <= 0) {
        showNotification('请输入有效的子任务数量', 'error');
        return;
    }
    
    const subtasks = [];
    for (let i = 1; i <= subtaskCount; i++) {
        const subtaskInput = document.getElementById(`subtask-${i}`);
        if (subtaskInput) {
            const subtask = subtaskInput.value.trim();
            if (subtask) {
                subtasks.push(subtask);
            }
        }
    }
    
    if (subtasks.length === 0) {
        showNotification('请输入至少一个子任务', 'error');
        return;
    }
    
    // 创建主任务
    const mainTaskObj = {
        id: tasks.length + 1,
        title: mainTaskName,
        description: `包含 ${subtasks.length} 个子任务`,
        dueDate: dueDate,
        priority: 'high',
        completed: false,
        isMainTask: true,
        subtasks: subtasks
    };
    
    addTask(mainTaskObj);
    
    // 创建子任务
    subtasks.forEach((subtask, index) => {
        const subtaskObj = {
            id: tasks.length + 1,
            title: `${mainTaskName} - ${subtask}`,
            description: `子任务 ${index + 1}`,
            dueDate: dueDate,
            priority: 'medium',
            completed: false,
            parentTaskId: mainTaskObj.id
        };
        addTask(subtaskObj);
    });
    
    updateTasksList();
    updateTaskCompletionChart();
    showNotification('任务拆解成功', 'success');
    
    // 重置表单
    document.getElementById('main-task-name').value = '';
    document.getElementById('subtask-count').value = '';
    document.getElementById('subtasks-container').innerHTML = '';
    document.getElementById('breakdown-due-date').value = '';
    
    // 切换回工具卡片
    switchToTaskBreakdownTools();
}

// 模板类型变更处理
function handleTemplateTypeChange() {
    const templateType = document.getElementById('template-type').value;
    const customSection = document.getElementById('custom-template-section');
    
    if (templateType === 'custom') {
        customSection.style.display = 'block';
    } else {
        customSection.style.display = 'none';
    }
}

// 提交模板任务拆解
function submitTemplateBreakdown(event) {
    event.preventDefault();
    
    const templateType = document.getElementById('template-type').value;
    const startDate = document.getElementById('template-start-date').value;
    
    if (!templateType) {
        showNotification('请选择模板类型', 'error');
        return;
    }
    
    if (!startDate) {
        showNotification('请选择开始日期', 'error');
        return;
    }
    
    let template;
    if (templateType === 'custom') {
        const templateName = document.getElementById('custom-template-name').value.trim();
        const templateTasks = document.getElementById('custom-template-tasks').value.trim().split('\n').filter(task => task.trim());
        
        if (!templateName) {
            showNotification('请输入模板名称', 'error');
            return;
        }
        
        if (templateTasks.length === 0) {
            showNotification('请输入至少一个任务', 'error');
            return;
        }
        
        template = {
            name: templateName,
            tasks: templateTasks.map((task, index) => ({
                title: task,
                description: `任务 ${index + 1}`,
                priority: 'medium'
            }))
        };
    } else {
        template = planTemplates[templateType];
    }
    
    if (template) {
        template.tasks.forEach((task, index) => {
            // 计算任务截止日期（基于开始日期）
            const dueDate = new Date(startDate);
            dueDate.setDate(dueDate.getDate() + (index + 1) * 7); // 每个任务间隔一周
            
            const taskObj = {
                id: tasks.length + 1,
                title: task.title,
                description: task.description,
                dueDate: formatDate(dueDate),
                priority: task.priority,
                completed: false,
                template: template.name
            };
            
            addTask(taskObj);
        });
        
        updateTasksList();
        updateTaskCompletionChart();
        showNotification(`${template.name} 模板添加成功`, 'success');
        
        // 重置表单
        document.getElementById('template-type').value = '';
        document.getElementById('custom-template-name').value = '';
        document.getElementById('custom-template-tasks').value = '';
        document.getElementById('template-start-date').value = '';
        document.getElementById('custom-template-section').style.display = 'none';
        
        // 切换回工具卡片
        switchToTaskBreakdownTools();
    }
}

// 生成个性化推荐
function generateRecommendations() {
    // 基于用户当前任务情况生成推荐
    const recommendations = [];
    
    // 检查是否有逾期任务
    const overdueTasks = tasks.filter(t => isTaskOverdue(t.dueDate) && !t.completed);
    if (overdueTasks.length > 0) {
        recommendations.push('完成逾期任务');
    }
    
    // 检查是否有高优先级任务
    const highPriorityTasks = tasks.filter(t => t.priority === 'high' && !t.completed);
    if (highPriorityTasks.length === 0) {
        recommendations.push('添加高优先级任务');
    }
    
    // 检查备考进度
    const examProgress = Object.values(examPlans).flat().reduce((sum, subject) => sum + subject.progress, 0) / Object.values(examPlans).flat().length;
    if (examProgress < 50) {
        recommendations.push('增加备考时间');
    }
    
    // 随机推荐
    const randomRecommendations = [
        '整理学习笔记',
        '制定下周学习计划',
        '回顾已完成的任务',
        '检查课程作业截止日期',
        '复习薄弱知识点',
        '与同学讨论学习问题',
        '寻找学习资源',
        '调整学习时间分配'
    ];
    
    // 随机选择1-2个推荐
    const randomCount = Math.floor(Math.random() * 2) + 1;
    for (let i = 0; i < randomCount; i++) {
        const randomIndex = Math.floor(Math.random() * randomRecommendations.length);
        const randomRec = randomRecommendations[randomIndex];
        if (!recommendations.includes(randomRec)) {
            recommendations.push(randomRec);
        }
    }
    
    // 显示推荐结果
    const recommendationsList = document.getElementById('recommendations-result');
    if (recommendations.length > 0) {
        recommendationsList.innerHTML = '';
        recommendations.forEach((rec, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<i class="fas fa-lightbulb"></i> ${rec}`;
            recommendationsList.appendChild(li);
        });
    } else {
        recommendationsList.innerHTML = '<li><i class="fas fa-check-circle"></i> 当前任务安排合理</li>';
    }
}

// 个性化推荐任务
function recommendTasks() {
    generateRecommendations();
    switchToTaskBreakdownForm('recommend');
}

// 显示个性化推荐
function showRecommendations() {
    recommendTasks();
}

// 初始化个性化任务拆解功能
function initTaskBreakdown() {
    // 添加模板选择按钮到任务管理页面
    const tasksSection = document.getElementById('tasks');
    if (tasksSection) {
        const sectionActions = tasksSection.querySelector('.section-actions');
        if (sectionActions) {
            const templateBtn = document.createElement('button');
            templateBtn.className = 'btn-primary';
            templateBtn.innerHTML = '<i class="fas fa-clipboard-list"></i> <span>计划模板</span>';
            templateBtn.onclick = showTemplateModal;
            sectionActions.appendChild(templateBtn);
            
            const recommendBtn = document.createElement('button');
            recommendBtn.className = 'btn-primary';
            recommendBtn.innerHTML = '<i class="fas fa-lightbulb"></i> <span>个性化推荐</span>';
            recommendBtn.onclick = showRecommendations;
            sectionActions.appendChild(recommendBtn);
        }
    }
}



// 加载模拟数据
function loadMockData() {
    // 模拟任务数据 - 更完整的数据
    tasks = [
        {
            id: 1,
            title: '高等数学作业',
            description: '完成课本第三章习题',
            dueDate: formatDate(new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)),
            priority: 'high',
            completed: false
        },
        {
            id: 2,
            title: '英语单词背诵',
            description: '背诵CET-6单词100个',
            dueDate: formatDate(new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)),
            priority: 'medium',
            completed: false
        },
        {
            id: 3,
            title: '考研政治复习',
            description: '复习马原第一章',
            dueDate: formatDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)),
            priority: 'medium',
            completed: true
        },
        {
            id: 4,
            title: '专业课第一轮复习',
            description: '梳理专业课知识点',
            dueDate: formatDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)),
            priority: 'high',
            completed: false
        },
        {
            id: 5,
            title: '英语阅读练习',
            description: '每天做2篇阅读',
            dueDate: formatDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)),
            priority: 'low',
            completed: false
        }
    ];
    
    // 模拟课程数据
    courses = [
        {
            id: 1,
            name: '高等数学',
            credits: 4,
            schedule: '周一、周三 14:00-16:00',
            assignmentCount: 3,
            score: 85
        },
        {
            id: 2,
            name: '大学英语',
            credits: 3,
            schedule: '周二、周四 09:00-11:00',
            assignmentCount: 2,
            score: 90
        },
        {
            id: 3,
            name: '数据结构',
            credits: 4,
            schedule: '周一、周三 10:00-12:00',
            assignmentCount: 4,
            score: 88
        }
    ];
    
    // 模拟备考计划数据
    examPlans = {
        postgraduate: [
            { id: 1, name: '政治', progress: 60 },
            { id: 2, name: '英语', progress: 45 },
            { id: 3, name: '专业课', progress: 30 }
        ],
        civilService: [
            { id: 1, name: '行测', progress: 40 },
            { id: 2, name: '申论', progress: 25 }
        ],
        institution: [
            { id: 1, name: '公共基础知识', progress: 35 },
            { id: 2, name: '专业知识', progress: 20 }
        ]
    };
    
    // 更新课程表格
    updateCoursesTable();
    
    // 更新仪表盘
    updateDashboard();
}

// 更新仪表盘数据
function updateDashboard() {
    // 更新待办事项
    const pendingTasks = tasks.filter(t => !t.completed);
    const countElement = document.querySelector('#dashboard .count');
    if (countElement) {
        countElement.textContent = pendingTasks.length;
    }
    
    // 更新任务列表
    const taskListElement = document.querySelector('#dashboard .task-list');
    if (taskListElement) {
        taskListElement.innerHTML = '';
        const today = formatDate(new Date());
        const tomorrow = formatDate(new Date(Date.now() + 1 * 24 * 60 * 60 * 1000));
        
        pendingTasks.slice(0, 5).forEach(task => {
            let dueLabel = task.dueDate;
            if (task.dueDate === today) {
                dueLabel = '今天';
            } else if (task.dueDate === tomorrow) {
                dueLabel = '明天';
            }
            
            const taskItem = document.createElement('li');
            taskItem.className = 'task-item';
            taskItem.innerHTML = `
                <input type="checkbox" onchange="toggleTaskCompletion(${task.id}); updateDashboard();">
                <span>${task.title}</span>
                <span class="due-date">${dueLabel}</span>
            `;
            taskListElement.appendChild(taskItem);
        });
    }
    
    // 更新学习进度
    const completionRate = calculatePlanCompletion();
    const progressElement = document.querySelector('#dashboard .progress');
    const progressInfoElement = document.querySelector('#dashboard .progress-info span:last-child');
    
    if (progressElement) {
        progressElement.style.width = completionRate + '%';
    }
    
    if (progressInfoElement) {
        progressInfoElement.textContent = completionRate + '%';
    }
    
    // 更新备考计划进度
    const examProgressElements = document.querySelectorAll('#dashboard .exam-item');
    if (examProgressElements.length >= 2) {
        // 考研进度
        const postgraduateAvg = Math.round(examPlans.postgraduate.reduce((sum, s) => sum + s.progress, 0) / examPlans.postgraduate.length);
        const postgraduateProgress = examProgressElements[0].querySelector('.progress');
        if (postgraduateProgress) {
            postgraduateProgress.style.width = postgraduateAvg + '%';
        }
        
        // 考公进度
        const civilServiceAvg = Math.round(examPlans.civilService.reduce((sum, s) => sum + s.progress, 0) / examPlans.civilService.length);
        const civilServiceProgress = examProgressElements[1].querySelector('.progress');
        if (civilServiceProgress) {
            civilServiceProgress.style.width = civilServiceAvg + '%';
        }
    }
}



// 课程管理功能

// 显示添加课程模态框
function showAddCourseModal() {
    const modal = document.getElementById('add-course-modal');
    modal.classList.add('active');
    
    // 清空表单
    document.getElementById('course-name').value = '';
    document.getElementById('course-credits').value = '';
    document.getElementById('course-schedule').value = '';
    document.getElementById('course-score').value = '';
}

// 关闭添加课程模态框
function closeAddCourseModal() {
    const modal = document.getElementById('add-course-modal');
    modal.classList.remove('active');
}

// 提交添加课程表单
function submitAddCourseForm() {
    const courseName = document.getElementById('course-name').value.trim();
    if (!courseName) {
        showNotification('请输入课程名称', 'error');
        return;
    }
    
    const credits = parseInt(document.getElementById('course-credits').value) || 0;
    const schedule = document.getElementById('course-schedule').value.trim();
    const score = parseInt(document.getElementById('course-score').value) || 0;
    
    const newCourse = {
        id: courses.length + 1,
        name: courseName,
        credits: credits,
        schedule: schedule,
        assignmentCount: 0,
        score: score
    };
    
    addCourse(newCourse);
    updateCoursesTable();
    showNotification('课程添加成功', 'success');
    closeAddCourseModal();
}

// 显示编辑课程模态框
function showEditCourseModal(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    const modal = document.getElementById('edit-course-modal');
    modal.classList.add('active');
    
    // 填充表单数据
    document.getElementById('edit-course-id').value = course.id;
    document.getElementById('edit-course-name').value = course.name;
    document.getElementById('edit-course-credits').value = course.credits;
    document.getElementById('edit-course-schedule').value = course.schedule;
    document.getElementById('edit-course-score').value = course.score;
}

// 关闭编辑课程模态框
function closeEditCourseModal() {
    const modal = document.getElementById('edit-course-modal');
    modal.classList.remove('active');
}

// 提交编辑课程表单
function submitEditCourseForm() {
    const courseId = parseInt(document.getElementById('edit-course-id').value);
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    const courseName = document.getElementById('edit-course-name').value.trim();
    if (!courseName) {
        showNotification('请输入课程名称', 'error');
        return;
    }
    
    const credits = parseInt(document.getElementById('edit-course-credits').value) || 0;
    const schedule = document.getElementById('edit-course-schedule').value.trim();
    const score = parseInt(document.getElementById('edit-course-score').value) || 0;
    
    course.name = courseName;
    course.credits = credits;
    course.schedule = schedule;
    course.score = score;
    
    updateCoursesTable();
    showNotification('课程更新成功', 'success');
    closeEditCourseModal();
}

// 添加课程
function addCourse(course) {
    const newCourse = {
        id: courses.length + 1,
        ...course
    };
    courses.push(newCourse);
}

// 删除课程
function deleteCourse(courseId) {
    if (confirm('确定要删除这门课程吗？')) {
        courses = courses.filter(c => c.id !== courseId);
        updateCoursesTable();
        showNotification('课程删除成功', 'success');
    }
}

// 更新课程表格
function updateCoursesTable() {
    const tableBody = document.querySelector('.courses-table tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    courses.forEach(course => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${course.name}</td>
            <td>${course.credits}</td>
            <td>${course.schedule}</td>
            <td>${course.assignmentCount}</td>
            <td>${course.score}</td>
            <td>
                <button class="btn-sm" onclick="showEditCourseModal(${course.id})">编辑</button>
                <button class="btn-sm btn-danger" onclick="deleteCourse(${course.id})">删除</button>
                <button class="btn-sm" onclick="showCourseAssignments(${course.id})">作业</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// 备考规划功能

// 显示添加科目模态框
function showAddSubjectModal(examType) {
    const subjectName = prompt('请输入科目名称:');
    if (subjectName) {
        const newSubject = {
            id: examPlans[examType].length + 1,
            name: subjectName,
            progress: 0
        };
        
        examPlans[examType].push(newSubject);
        updateSubjectsList(examType);
        updateExamProgressChart();
        updateDashboard();
        showNotification('科目添加成功', 'success');
    }
}

// 显示编辑科目模态框
function showEditSubjectModal(examType, subjectId) {
    const subject = examPlans[examType].find(s => s.id === subjectId);
    if (!subject) return;
    
    const subjectName = prompt('科目名称:', subject.name);
    if (subjectName) {
        subject.name = subjectName;
        updateSubjectsList(examType);
        showNotification('科目更新成功', 'success');
    }
}

// 显示进度编辑模态框
function showProgressEditModal(examType, subjectId) {
    const subject = examPlans[examType].find(s => s.id === subjectId);
    if (!subject) return;
    
    const progress = prompt('请输入复习进度 (0-100):', subject.progress);
    const progressValue = parseInt(progress);
    
    if (!isNaN(progressValue) && progressValue >= 0 && progressValue <= 100) {
        subject.progress = progressValue;
        updateSubjectsList(examType);
        updateExamProgressChart();
        updateDashboard();
        showNotification('进度更新成功', 'success');
    } else {
        showNotification('请输入有效的进度值 (0-100)', 'error');
    }
}

// 删除科目
function deleteSubject(examType, subjectId) {
    if (confirm('确定要删除这个科目吗？')) {
        examPlans[examType] = examPlans[examType].filter(s => s.id !== subjectId);
        updateSubjectsList(examType);
        updateExamProgressChart();
        updateDashboard();
        showNotification('科目删除成功', 'success');
    }
}

// 更新科目列表
function updateSubjectsList(examType) {
    const containerId = examType === 'postgraduate' ? 'postgraduate' : 
                       examType === 'civilService' ? 'civil-service' : 'institution';
    
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const subjectsList = container.querySelector('.subjects-list');
    if (!subjectsList) return;
    
    subjectsList.innerHTML = '';
    
    examPlans[examType].forEach(subject => {
        const subjectCard = document.createElement('div');
        subjectCard.className = 'subject-card';
        subjectCard.innerHTML = `
            <h3>${subject.name}</h3>
            <div class="progress-bar">
                <div class="progress" style="width: ${subject.progress}%"></div>
            </div>
            <div class="subject-actions">
                <button class="btn-sm" onclick="showEditSubjectModal('${examType}', ${subject.id})")">编辑</button>
                <button class="btn-sm" onclick="showProgressEditModal('${examType}', ${subject.id})")">复习计划</button>
                <button class="btn-sm btn-danger" onclick="deleteSubject('${examType}', ${subject.id})")">删除</button>
            </div>
        `;
        subjectsList.appendChild(subjectCard);
    });
}

// 初始化备考规划模块
function initExamPlans() {
    updateSubjectsList('postgraduate');
    updateSubjectsList('civilService');
    updateSubjectsList('institution');
}

// 更新备考进度
function updateExamProgress(examType, subjectId, progress) {
    const subject = examPlans[examType].find(s => s.id === subjectId);
    if (subject) {
        subject.progress = progress;
        updateSubjectsList(examType);
        updateExamProgressChart();
    }
}



// 生成随机颜色
function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// 格式化日期
function formatDate(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 计算剩余天数
function getDaysRemaining(dueDate) {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// 检查任务是否逾期
function isTaskOverdue(dueDate) {
    return getDaysRemaining(dueDate) < 0;
}

// 获取任务优先级样式
function getPriorityClass(priority) {
    switch (priority) {
        case 'high':
            return 'priority high';
        case 'medium':
            return 'priority medium';
        case 'low':
            return 'priority low';
        default:
            return 'priority medium';
    }
}

// 倒计时功能
function startCountdown() {
    if (!isCountdownRunning) {
        // 获取输入的时间
        const hours = parseInt(document.getElementById('countdown-hours').value) || 0;
        const minutes = parseInt(document.getElementById('countdown-minutes').value) || 0;
        const seconds = parseInt(document.getElementById('countdown-seconds').value) || 0;
        
        countdownSeconds = hours * 3600 + minutes * 60 + seconds;
        
        if (countdownSeconds <= 0) {
            showNotification('请设置有效的倒计时时间', 'error');
            return;
        }
        
        isCountdownRunning = true;
        document.getElementById('start-countdown').disabled = true;
        document.getElementById('pause-countdown').disabled = false;
        document.getElementById('stop-countdown').disabled = false;
        document.getElementById('countdown-hours').disabled = true;
        document.getElementById('countdown-minutes').disabled = true;
        document.getElementById('countdown-seconds').disabled = true;
        
        updateCountdownDisplay();
        
        countdownInterval = setInterval(function() {
            countdownSeconds--;
            updateCountdownDisplay();
            
            if (countdownSeconds <= 0) {
                stopCountdown();
                showNotification('倒计时结束！', 'success');
                sendBrowserNotification('倒计时提醒', '您设置的倒计时已经结束！');
            }
        }, 1000);
        
        showNotification('倒计时已开始', 'success');
    }
}

function pauseCountdown() {
    if (isCountdownRunning) {
        clearInterval(countdownInterval);
        isCountdownRunning = false;
        document.getElementById('start-countdown').disabled = false;
        document.getElementById('pause-countdown').disabled = true;
        showNotification('倒计时已暂停', 'info');
    }
}

function stopCountdown() {
    clearInterval(countdownInterval);
    isCountdownRunning = false;
    countdownSeconds = 0;
    updateCountdownDisplay();
    
    document.getElementById('start-countdown').disabled = false;
    document.getElementById('pause-countdown').disabled = true;
    document.getElementById('stop-countdown').disabled = true;
    document.getElementById('countdown-hours').disabled = false;
    document.getElementById('countdown-minutes').disabled = false;
    document.getElementById('countdown-seconds').disabled = false;
    
    // 重置输入框
    document.getElementById('countdown-hours').value = 0;
    document.getElementById('countdown-minutes').value = 30;
    document.getElementById('countdown-seconds').value = 0;
}

function updateCountdownDisplay() {
    const hours = Math.floor(countdownSeconds / 3600);
    const minutes = Math.floor((countdownSeconds % 3600) / 60);
    const seconds = countdownSeconds % 60;
    
    document.getElementById('countdown').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

