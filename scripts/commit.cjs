const { execSync } = require('child_process');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 配置文件路径
const configPath = path.join(__dirname, 'commit-config.json');

// 初始化配置
function initConfig() {
  if (!fs.existsSync(configPath)) {
    const defaultConfig = {
      projectPrefix: '1', // P 值，可以修改
      lastWeek: '',      // 上次使用的周数
      weeklyCounter: 0   // 当前周的计数器
    };
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
  }
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

// 保存配置
function saveConfig(config) {
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

// 获取年份后两位
function getYear() {
  return new Date().getFullYear().toString().slice(-2);
}

// 获取年内周数
function getWeekNumber() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start + (start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000;
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  const weekNumber = Math.ceil(diff / oneWeek);
  return weekNumber.toString().padStart(2, '0');
}

// 获取下一个序号（不修改config，仅用于预览）
function getNextSequence(config) {
  const year = getYear();
  const week = getWeekNumber();
  const currentWeek = `${year}-${week}`;
  
  // 如果周数变化了，从1开始；否则递增
  if (config.lastWeek !== currentWeek) {
    return '01';
  }
  
  const nextNum = (config.weeklyCounter || 0) + 1;
  return nextNum.toString().padStart(2, '0');
}

// 递增序号（提交确认后才调用）
function incrementSequence(config) {
  const year = getYear();
  const week = getWeekNumber();
  const currentWeek = `${year}-${week}`;
  
  // 如果周数变化了，重置为1
  if (config.lastWeek !== currentWeek) {
    config.lastWeek = currentWeek;
    config.weeklyCounter = 1;
  } else {
    config.weeklyCounter++;
  }
  
  return config.weeklyCounter.toString().padStart(2, '0');
}

// 生成版本号
function generateVersion(config, increment = false) {
  const P = config.projectPrefix;
  const YY = getYear();
  const WW = getWeekNumber();
  const NN = increment ? incrementSequence(config) : getNextSequence(config);
  
  return `${P}.${YY}.${WW}.${NN}`;
}

// 获取当前分支名
function getCurrentBranch() {
  try {
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
    return branch;
  } catch (error) {
    return 'unknown';
  }
}

// Commit 类型选项
const commitTypes = [
  { key: '1', value: 'feat', desc: '新功能' },
  { key: '2', value: 'fix', desc: '修复问题' },
  { key: '3', value: 'docs', desc: '文档变更' },
  { key: '4', value: 'style', desc: '代码格式' },
  { key: '5', value: 'refactor', desc: '代码重构' },
  { key: '6', value: 'test', desc: '测试相关' },
  { key: '7', value: 'chore', desc: '构建/工具变更' }
];

// 类型描述映射
const typeDescMap = {
  'feat': '新功能',
  'fix': '修复问题',
  'docs': '文档变更',
  'style': '代码格式',
  'refactor': '代码重构',
  'test': '测试相关',
  'chore': '构建/工具变更'
};

// 显示选项
function showCommitTypes() {
  console.log('\n请选择 commit 类型：');
  commitTypes.forEach(type => {
    console.log(`  ${type.key}. ${type.value}: ${type.desc}`);
  });
  console.log('');
}

// 询问用户选择类型
function askCommitType() {
  return new Promise((resolve) => {
    showCommitTypes();
    rl.question('请输入选项 (1-7): ', (answer) => {
      const selectedType = commitTypes.find(t => t.key === answer.trim());
      if (selectedType) {
        resolve(selectedType.value);
      } else {
        console.log('无效的选项，请重新选择');
        resolve(askCommitType());
      }
    });
  });
}

// 询问 commit 信息
function askCommitMessage() {
  return new Promise((resolve) => {
    rl.question('请输入 commit 注释: ', (answer) => {
      if (answer.trim()) {
        resolve(answer.trim());
      } else {
        console.log('注释不能为空，请重新输入');
        resolve(askCommitMessage());
      }
    });
  });
}

// 检查未暂存的文件
function checkUnstagedFiles() {
  try {
    // 获取已修改但未暂存的文件
    const modified = execSync('git diff --name-only', { encoding: 'utf8' }).trim();
    // 获取未跟踪的文件
    const untracked = execSync('git ls-files --others --exclude-standard', { encoding: 'utf8' }).trim();
    
    return {
      modified: modified ? modified.split('\n') : [],
      untracked: untracked ? untracked.split('\n') : []
    };
  } catch (error) {
    return { modified: [], untracked: [] };
  }
}

// 询问是否添加未暂存的文件
function askToAddFiles(files) {
  return new Promise((resolve) => {
    console.log('\n发现以下未暂存的文件：');
    console.log('【已修改】');
    if (files.modified.length > 0) {
      files.modified.forEach(file => console.log(`  - ${file}`));
    } else {
      console.log('  (无)');
    }
    console.log('【未跟踪】');
    if (files.untracked.length > 0) {
      files.untracked.forEach(file => console.log(`  - ${file}`));
    } else {
      console.log('  (无)');
    }
    console.log('');
    
    rl.question('是否将这些文件一起添加到暂存区？(Y/n): ', (answer) => {
      resolve(answer.toLowerCase() !== 'n');
    });
  });
}

// 添加文件到暂存区
function addFilesToStaging(files) {
  try {
    const allFiles = [...files.modified, ...files.untracked];
    if (allFiles.length > 0) {
      allFiles.forEach(file => {
        try {
          execSync(`git add "${file}"`, { encoding: 'utf8' });
          console.log(`  ✓ 已添加: ${file}`);
        } catch (error) {
          console.log(`  ✗ 添加失败: ${file}`);
        }
      });
      console.log('');
    }
  } catch (error) {
    console.error('添加文件时出错：', error.message);
  }
}

// 执行 git commit
function executeCommit(message) {
  try {
    execSync(`git commit -m "${message}"`, { stdio: 'inherit' });
    console.log('\n✅ Commit 成功！');
    return true;
  } catch (error) {
    console.error('\n❌ Commit 失败：', error.message);
    return false;
  }
}


// 主函数
async function main() {
  try {
    console.log('=== Git Commit 助手 ===\n');
    
    // 初始化配置
    const config = initConfig();
    
    // 检查未暂存的文件
    const unstagedFiles = checkUnstagedFiles();
    const hasUnstagedFiles = unstagedFiles.modified.length > 0 || unstagedFiles.untracked.length > 0;
    
    if (hasUnstagedFiles) {
      const shouldAdd = await askToAddFiles(unstagedFiles);
      if (shouldAdd) {
        addFilesToStaging(unstagedFiles);
      }
    }
    
    // 检查是否有 staged 文件
    const stagedFiles = execSync('git diff --cached --name-only', { encoding: 'utf8' }).trim();
    if (!stagedFiles) {
      console.log('\n⚠️  没有暂存的文件，无法继续提交。');
      rl.close();
      return;
    }
    
    console.log('当前暂存区的文件：');
    console.log(stagedFiles.split('\n').map(f => `  - ${f}`).join('\n'));
    console.log('');
    
    // 选择类型
    const type = await askCommitType();
    
    // 输入注释
    const message = await askCommitMessage();
    
    // 生成版本号
    const version = generateVersion(config);
    
    // 获取当前分支名
    const branch = getCurrentBranch();
    
    // 获取类型描述
    const typeDesc = typeDescMap[type];
    
    // 组合完整的 commit message
    // 格式：版本号 [分支名] 类型: 类型描述 - 注释
    const fullMessage = `${version} [${branch}] ${type}: ${typeDesc} - ${message}`;
    
    console.log('\n完整的 commit 信息：');
    console.log(`  ${fullMessage}\n`);
    
    // 确认提交
    rl.question('确认提交？(Y/n): ', (answer) => {
      if (answer.toLowerCase() === 'n') {
        console.log('取消提交');
        rl.close();
        return;
      }
      
      // 确认提交后才真正递增版本号
      incrementSequence(config);
      
      // 保存更新后的配置
      saveConfig(config);
      
      // 将配置文件添加到暂存区，与用户代码一起提交
      try {
        execSync(`git add "${configPath}"`, { encoding: 'utf8' });
        console.log('✓ 版本号配置已加入本次提交');
      } catch (error) {
        console.error('⚠️  添加配置文件失败：', error.message);
      }
      
      // 执行提交
      const success = executeCommit(fullMessage);
      
      if (success) {
        console.log(`版本号：${version}`);
      }
      
      rl.close();
    });
    
  } catch (error) {
    console.error('发生错误：', error);
    rl.close();
    process.exit(1);
  }
}

// 运行
main();
