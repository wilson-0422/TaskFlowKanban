const bcrypt = require('bcryptjs');
const { initDatabase, getDb } = require('./config/database');

async function seed() {
  console.log('Initializing database...');
  const db = initDatabase();

  console.log('Clearing existing data...');
  db.exec(`
    DELETE FROM task_activities;
    DELETE FROM comments;
    DELETE FROM sprint_tasks;
    DELETE FROM sprints;
    DELETE FROM tasks;
    DELETE FROM columns;
    DELETE FROM board_members;
    DELETE FROM boards;
    DELETE FROM users;
  `);

  console.log('Creating users...');
  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('user123', 10);
  const mikeHash = await bcrypt.hash('mike123', 10);
  const sarahHash = await bcrypt.hash('sarah123', 10);

  const insertUser = db.prepare(
    'INSERT INTO users (username, password, display_name, role, email, avatar_url) VALUES (?, ?, ?, ?, ?, ?)'
  );

  insertUser.run('admin', adminHash, '管理员', 'admin', 'admin@taskflow.com', '');
  insertUser.run('user', userHash, '普通用户', 'member', 'user@taskflow.com', '');
  insertUser.run('mike', mikeHash, '张明', 'manager', 'mike@taskflow.com', '');
  insertUser.run('sarah', sarahHash, '李娜', 'member', 'sarah@taskflow.com', '');

  console.log('Creating boards...');
  const insertBoard = db.prepare(
    "INSERT INTO boards (name, description, owner_id, color) VALUES (?, ?, ?, ?)"
  );
  insertBoard.run('产品迭代看板', '产品团队日常迭代任务管理', 1, '#4A90D9');
  insertBoard.run('技术优化看板', '技术债务和架构优化任务', 1, '#50C878');
  insertBoard.run('市场运营看板', '市场活动和运营任务规划', 3, '#FF6B6B');

  console.log('Adding board members...');
  const insertBoardMember = db.prepare(
    'INSERT INTO board_members (board_id, user_id, role) VALUES (?, ?, ?)'
  );
  insertBoardMember.run(1, 1, 'admin');
  insertBoardMember.run(1, 2, 'member');
  insertBoardMember.run(1, 3, 'member');
  insertBoardMember.run(1, 4, 'member');
  insertBoardMember.run(2, 1, 'admin');
  insertBoardMember.run(2, 3, 'member');
  insertBoardMember.run(3, 3, 'admin');
  insertBoardMember.run(3, 4, 'member');

  console.log('Creating columns...');
  const insertColumn = db.prepare(
    'INSERT INTO columns (board_id, name, position, color, wip_limit) VALUES (?, ?, ?, ?, ?)'
  );
  const columns = [
    { board_id: 1, name: '待办', position: 0, color: '#E8E8E8', wip_limit: 0 },
    { board_id: 1, name: '进行中', position: 1, color: '#FFF3E0', wip_limit: 5 },
    { board_id: 1, name: '评审中', position: 2, color: '#E3F2FD', wip_limit: 3 },
    { board_id: 1, name: '已完成', position: 3, color: '#E8F5E9', wip_limit: 0 },
    { board_id: 2, name: '待办', position: 0, color: '#E8E8E8', wip_limit: 0 },
    { board_id: 2, name: '开发中', position: 1, color: '#FFF3E0', wip_limit: 4 },
    { board_id: 2, name: '测试中', position: 2, color: '#F3E5F5', wip_limit: 3 },
    { board_id: 2, name: '已完成', position: 3, color: '#E8F5E9', wip_limit: 0 },
    { board_id: 3, name: '计划中', position: 0, color: '#E8E8E8', wip_limit: 0 },
    { board_id: 3, name: '执行中', position: 1, color: '#FFF3E0', wip_limit: 5 },
    { board_id: 3, name: '已完成', position: 2, color: '#E8F5E9', wip_limit: 0 }
  ];
  for (const col of columns) {
    insertColumn.run(col.board_id, col.name, col.position, col.color, col.wip_limit);
  }

  console.log('Creating tasks...');
  const insertTask = db.prepare(`
    INSERT INTO tasks (title, description, board_id, column_id, assignee_id, priority, status, position, due_date, estimated_hours, labels)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tasks = [
    ['用户登录页面设计', '设计并实现用户登录页面，包含表单验证和错误提示', 1, 1, 3, 'high', 'open', 0, '2026-06-15', 8, '["UI","前端"]'],
    ['API接口文档编写', '编写完整的REST API接口文档，包括请求/响应示例', 1, 1, 4, 'medium', 'open', 1, '2026-06-20', 16, '["文档"]'],
    ['数据库性能优化', '对慢查询进行优化，添加必要的索引', 1, 2, 3, 'high', 'in_progress', 0, '2026-06-10', 12, '["后端","性能"]'],
    ['用户权限模块重构', '重构用户权限模块，使用RBAC模型', 1, 2, 2, 'urgent', 'in_progress', 1, '2026-06-08', 24, '["后端","重构"]'],
    ['移动端适配测试', '测试移动端页面的兼容性和响应式布局', 1, 3, 4, 'medium', 'review', 0, '2026-06-12', 6, '["测试","移动端"]'],
    ['首页数据看板', '实现首页数据统计看板，展示关键指标', 1, 3, 3, 'low', 'review', 1, '2026-06-18', 10, '["前端","数据"]'],
    ['版本发布准备', '准备v1.0版本发布，包含发布说明和回滚方案', 1, 4, 1, 'high', 'done', 0, '2026-06-01', 4, '["发布"]'],
    ['代码review规范制定', '制定团队代码review规范和checklist', 1, 4, 2, 'medium', 'done', 1, '2026-05-28', 3, '["规范"]'],
    ['缓存策略优化', '引入Redis缓存，优化热点数据访问', 2, 5, 3, 'high', 'open', 0, '2026-06-25', 20, '["后端","性能"]'],
    ['日志系统升级', '升级日志系统，支持结构化日志和链路追踪', 2, 5, 2, 'medium', 'open', 1, '2026-06-30', 16, '["后端","基础设施"]'],
    ['数据库连接池优化', '优化数据库连接池配置，提高并发处理能力', 2, 6, 3, 'high', 'in_progress', 0, '2026-06-09', 8, '["后端","性能"]'],
    ['前端构建工具升级', '将前端构建工具从Webpack迁移到Vite', 2, 6, 2, 'medium', 'in_progress', 1, '2026-06-14', 12, '["前端","工具"]'],
    ['单元测试覆盖率提升', '将核心模块单元测试覆盖率提升到80%', 2, 7, 4, 'medium', 'review', 0, '2026-06-11', 10, '["测试"]'],
    ['CI/CD流程优化', '优化CI/CD流程，减少构建时间', 2, 8, 1, 'low', 'done', 0, '2026-05-30', 6, '["DevOps"]'],
    ['618营销活动方案', '制定618大促活动方案，包含目标和预算', 3, 9, 3, 'high', 'open', 0, '2026-06-05', 12, '["营销","活动"]'],
    ['用户增长策略分析', '分析用户增长数据，制定Q3增长策略', 3, 9, 4, 'medium', 'open', 1, '2026-06-13', 8, '["运营","数据"]'],
    ['社交媒体推广', '在微博、小红书等平台进行产品推广', 3, 10, 4, 'high', 'in_progress', 0, '2026-06-08', 6, '["推广","社交媒体"]'],
    ['竞品分析报告', '完成主要竞品的功能分析和对比报告', 3, 10, 3, 'medium', 'in_progress', 1, '2026-06-07', 10, '["分析","竞品"]'],
    ['Q2运营数据汇总', '汇总Q2运营数据，制作报表', 3, 11, 4, 'low', 'done', 0, '2026-05-31', 4, '["数据","报表"]'],
  ];

  for (const task of tasks) {
    insertTask.run(...task);
  }

  console.log('Creating sprints...');
  const insertSprint = db.prepare(
    "INSERT INTO sprints (board_id, name, goal, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?)"
  );
  insertSprint.run(1, 'Sprint 1 - 基础功能', '完成用户系统和核心看板功能', '2026-06-01', '2026-06-14', 'active');
  insertSprint.run(1, 'Sprint 2 - 优化迭代', '性能优化和移动端适配', '2026-06-15', '2026-06-28', 'planning');
  insertSprint.run(2, 'Sprint 1 - 技术升级', '技术栈升级和基础设施优化', '2026-06-01', '2026-06-14', 'active');

  console.log('Linking sprint tasks...');
  const insertSprintTask = db.prepare(
    'INSERT INTO sprint_tasks (sprint_id, task_id) VALUES (?, ?)'
  );
  insertSprintTask.run(1, 1);
  insertSprintTask.run(1, 3);
  insertSprintTask.run(1, 4);
  insertSprintTask.run(1, 5);
  insertSprintTask.run(1, 7);
  insertSprintTask.run(2, 2);
  insertSprintTask.run(2, 6);
  insertSprintTask.run(3, 9);
  insertSprintTask.run(3, 11);
  insertSprintTask.run(3, 12);
  insertSprintTask.run(3, 13);

  console.log('Creating comments...');
  const insertComment = db.prepare(
    'INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)'
  );
  insertComment.run(3, 1, '请优先处理这个任务，用户反馈比较紧急');
  insertComment.run(3, 3, '收到，本周内完成优化');
  insertComment.run(4, 2, 'RBAC模型设计文档已完成，请review');
  insertComment.run(4, 1, '已review，总体方案可行，注意权限缓存更新');
  insertComment.run(7, 1, '发布说明文档已上传，请确认');
  insertComment.run(7, 3, '确认无误，可以发布');

  console.log('Creating activities...');
  const insertActivity = db.prepare(
    'INSERT INTO task_activities (task_id, user_id, action, details) VALUES (?, ?, ?, ?)'
  );
  insertActivity.run(3, 3, 'create', '创建了任务: 数据库性能优化');
  insertActivity.run(3, 3, 'update', '状态: open → in_progress');
  insertActivity.run(4, 2, 'create', '创建了任务: 用户权限模块重构');
  insertActivity.run(4, 2, 'update', '优先级: high → urgent');
  insertActivity.run(7, 1, 'create', '创建了任务: 版本发布准备');
  insertActivity.run(7, 1, 'update', '状态: in_progress → done');

  console.log('\nSeed data created successfully!');
  console.log('Default accounts:');
  console.log('  Admin: admin / admin123');
  console.log('  User:  user  / user123');
  console.log('  Mike:  mike  / mike123');
  console.log('  Sarah: sarah / sarah123');
  console.log('');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});