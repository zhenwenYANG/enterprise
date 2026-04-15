#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const REPORTS_DIR = 'reports';

function main() {
  console.log('📊 开始生成详细开发报告...\n');

  const startTime = Date.now();
  
  const version = getVersionFromIteration();
  const prNumber = getPRNumberFromIteration();
  const testResults = getTestResults();
  const coverageData = getCoverageData();
  const changedFiles = getChangedFiles();
  const commitInfo = getLatestCommitInfo();
  const buildInfo = getBuildInfo();
  const dependencyInfo = getDependencyInfo();
  const codeStats = getCodeStats();
  const commitHistory = getCommitHistory(5);
  const environmentInfo = getEnvironmentInfo();

  const report = generateReport({
    version,
    prNumber,
    testResults,
    coverageData,
    changedFiles,
    commitInfo,
    buildInfo,
    dependencyInfo,
    codeStats,
    commitHistory,
    environmentInfo,
  });

  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }

  const reportPath = path.join(REPORTS_DIR, `report_${version}.md`);
  fs.writeFileSync(reportPath, report, 'utf-8');

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`✅ 报告已生成: ${reportPath} (耗时 ${duration}s)\n`);
}

function getVersionFromIteration() {
  try {
    const iterationPath = '.cursor/ITERATION.md';
    if (!fs.existsSync(iterationPath)) {
      return 'unknown';
    }
    const content = fs.readFileSync(iterationPath, 'utf-8');
    const match = content.match(/\*\*版本号\*\*:\s*(P\.\d+\.\d+\.\d+)/);
    return match ? match[1] : 'unknown';
  } catch (error) {
    console.warn('⚠️  无法读取 ITERATION.md，使用默认版本号');
    return 'unknown';
  }
}

function getPRNumberFromIteration() {
  try {
    const iterationPath = '.cursor/ITERATION.md';
    if (!fs.existsSync(iterationPath)) {
      return 'unknown';
    }
    const content = fs.readFileSync(iterationPath, 'utf-8');
    const match = content.match(/\*\*PR 编号\*\*:\s*(\w+)/);
    return match ? match[1] : 'unknown';
  } catch (error) {
    return 'unknown';
  }
}

function getTestResults() {
  try {
    const result = execSync('npm run test 2>&1', { encoding: 'utf-8' });
    const lines = result.split('\n');
    
    const testFilesMatch = lines.find(l => l.includes('Test Files'));
    const testsMatch = lines.find(l => l.includes('Tests') && !l.includes('Test Files'));
    
    return {
      raw: result,
      testFiles: testFilesMatch || '',
      tests: testsMatch || '',
    };
  } catch (error) {
    return {
      raw: error.stdout || error.message,
      testFiles: '无法获取',
      tests: '无法获取',
    };
  }
}

function getCoverageData() {
  try {
    const summaryPath = 'coverage/coverage-summary.json';
    if (!fs.existsSync(summaryPath)) {
      return null;
    }
    const data = JSON.parse(fs.readFileSync(summaryPath, 'utf-8'));
    const total = data.total;
    return {
      lines: total.lines.pct,
      statements: total.statements.pct,
      functions: total.functions.pct,
      branches: total.branches.pct,
    };
  } catch (error) {
    console.warn('⚠️  无法读取覆盖率数据');
    return null;
  }
}

function getChangedFiles() {
  try {
    const result = execSync('git diff HEAD~1 --name-status', { encoding: 'utf-8' });
    const lines = result.split('\n').filter(Boolean);
    return lines.map(line => {
      const [status, file] = line.split(/\s+/);
      let type = '修改';
      if (status === 'A') type = '新建';
      if (status === 'D') type = '删除';
      if (status === 'M') type = '修改';
      return { status, file, type };
    });
  } catch (error) {
    return [];
  }
}

function getLatestCommitInfo() {
  try {
    const message = execSync('git log -1 --pretty=%s', { encoding: 'utf-8' }).trim();
    const author = execSync('git log -1 --pretty=%an', { encoding: 'utf-8' }).trim();
    const date = execSync('git log -1 --pretty=%ai', { encoding: 'utf-8' }).trim();
    const hash = execSync('git log -1 --pretty=%h', { encoding: 'utf-8' }).trim();
    const stats = execSync('git diff HEAD~1 --shortstat', { encoding: 'utf-8' }).trim();
    return { message, author, date, hash, stats };
  } catch (error) {
    return { message: '', author: '', date: '', hash: '', stats: '' };
  }
}

function getBuildInfo() {
  try {
    const distPath = 'dist';
    if (!fs.existsSync(distPath)) {
      return { exists: false };
    }

    const files = [];
    const jsFiles = [];
    const cssFiles = [];
    let totalSize = 0;

    function walkDir(dir) {
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const fullPath = path.join(dir, item);
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
          walkDir(fullPath);
        } else {
          const relativePath = fullPath.replace('dist/', '');
          const size = stats.size;
          totalSize += size;
          files.push({ path: relativePath, size });
          
          if (item.endsWith('.js')) jsFiles.push({ path: relativePath, size });
          if (item.endsWith('.css')) cssFiles.push({ path: relativePath, size });
        }
      });
    }

    walkDir(distPath);

    return {
      exists: true,
      totalSize,
      fileCount: files.length,
      jsFiles: jsFiles.sort((a, b) => b.size - a.size).slice(0, 5),
      cssFiles: cssFiles.sort((a, b) => b.size - a.size).slice(0, 3),
    };
  } catch (error) {
    return { exists: false, error: error.message };
  }
}

function getDependencyInfo() {
  try {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
    const deps = Object.keys(pkg.dependencies || {});
    const devDeps = Object.keys(pkg.devDependencies || {});
    
    const keyDeps = deps.filter(d => 
      d.includes('react') || d.includes('xyflow') || d.includes('supabase') || d.includes('monaco')
    ).map(d => ({ name: d, version: pkg.dependencies[d] }));

    return {
      totalDeps: deps.length,
      totalDevDeps: devDeps.length,
      keyDependencies: keyDeps,
    };
  } catch (error) {
    return { totalDeps: 0, totalDevDeps: 0, keyDependencies: [] };
  }
}

function getCodeStats() {
  try {
    const srcPath = 'src';
    let tsxCount = 0;
    let tsCount = 0;
    let totalLines = 0;

    function walkDir(dir) {
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const fullPath = path.join(dir, item);
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory() && !item.includes('node_modules')) {
          walkDir(fullPath);
        } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
          if (item.endsWith('.tsx')) tsxCount++;
          if (item.endsWith('.ts') && !item.endsWith('.tsx')) tsCount++;
          const content = fs.readFileSync(fullPath, 'utf-8');
          totalLines += content.split('\n').length;
        }
      });
    }

    walkDir(srcPath);

    return { tsxCount, tsCount, totalLines, totalFiles: tsxCount + tsCount };
  } catch (error) {
    return { tsxCount: 0, tsCount: 0, totalLines: 0, totalFiles: 0 };
  }
}

function getCommitHistory(count = 5) {
  try {
    const result = execSync(`git log -${count} --pretty=format:"%h|%s|%an|%ar"`, { encoding: 'utf-8' });
    return result.split('\n').map(line => {
      const [hash, message, author, time] = line.split('|');
      return { hash, message, author, time };
    });
  } catch (error) {
    return [];
  }
}

function getEnvironmentInfo() {
  try {
    const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
    const npmVersion = execSync('npm --version', { encoding: 'utf-8' }).trim();
    const gitBranch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim();
    
    return { nodeVersion, npmVersion, gitBranch, ci: process.env.CI ? 'GitLab CI' : '本地构建' };
  } catch (error) {
    return { nodeVersion: 'unknown', npmVersion: 'unknown', gitBranch: 'unknown', ci: 'unknown' };
  }
}

function generateReport({ 
  version, prNumber, testResults, coverageData, changedFiles, commitInfo,
  buildInfo, dependencyInfo, codeStats, commitHistory, environmentInfo 
}) {
  const today = new Date().toISOString().split('T')[0];
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };
  
  let report = `# 📊 开发报告 - ${version}

**版本号**: \`${version}\`  
**PR 编号**: \`${prNumber}\`  
**生成日期**: ${today}  
**构建环境**: ${environmentInfo.ci}  
**Git 分支**: \`${environmentInfo.gitBranch}\`

---

## 📝 提交信息

- **Commit Hash**: \`${commitInfo.hash}\`
- **提交信息**: ${commitInfo.message}
- **作者**: ${commitInfo.author}
- **时间**: ${commitInfo.date}
- **变更统计**: ${commitInfo.stats || '无法获取'}

---

## 🔄 代码变更详情

| 状态 | 文件 | 类型 |
|------|------|------|
`;

  changedFiles.forEach(({ status, file, type }) => {
    report += `| ${status} | \`${file}\` | ${type} |\n`;
  });

  report += `
**总计**: ${changedFiles.length} 个文件变更

---

## 📈 代码统计

| 指标 | 数量 |
|------|------|
| TypeScript 文件 (.ts) | ${codeStats.tsCount} |
| React 组件文件 (.tsx) | ${codeStats.tsxCount} |
| 总文件数 | ${codeStats.totalFiles} |
| 总代码行数 | ${codeStats.totalLines.toLocaleString()} |

---

## ✅ 测试结果

\`\`\`
${testResults.testFiles}
${testResults.tests}
\`\`\`
`;

  if (coverageData) {
    report += `
### 代码覆盖率

| 指标 | 百分比 | 状态 |
|------|--------|------|
| Lines | ${coverageData.lines}% | ${coverageData.lines >= 80 ? '✅' : coverageData.lines >= 60 ? '⚠️' : '❌'} |
| Statements | ${coverageData.statements}% | ${coverageData.statements >= 80 ? '✅' : coverageData.statements >= 60 ? '⚠️' : '❌'} |
| Functions | ${coverageData.functions}% | ${coverageData.functions >= 80 ? '✅' : coverageData.functions >= 60 ? '⚠️' : '❌'} |
| Branches | ${coverageData.branches}% | ${coverageData.branches >= 80 ? '✅' : coverageData.branches >= 60 ? '⚠️' : '❌'} |

**覆盖率标准**: ✅ ≥80% | ⚠️ 60-79% | ❌ <60%
`;
  }

  report += `
---

## 📦 构建产物分析
`;

  if (buildInfo.exists) {
    report += `
### 构建概览

- **总大小**: ${formatSize(buildInfo.totalSize)}
- **文件数量**: ${buildInfo.fileCount}
- **构建路径**: \`dist/\`

### 主要 JavaScript 文件

| 文件 | 大小 |
|------|------|
`;
    buildInfo.jsFiles.forEach(({ path: p, size }) => {
      report += `| \`${p}\` | ${formatSize(size)} |\n`;
    });

    if (buildInfo.cssFiles.length > 0) {
      report += `
### CSS 文件

| 文件 | 大小 |
|------|------|
`;
      buildInfo.cssFiles.forEach(({ path: p, size }) => {
        report += `| \`${p}\` | ${formatSize(size)} |\n`;
      });
    }
  } else {
    report += `
⚠️ **警告**: 构建产物目录 \`dist/\` 不存在或构建失败
`;
  }

  report += `
---

## 📚 依赖信息

- **生产依赖**: ${dependencyInfo.totalDeps} 个
- **开发依赖**: ${dependencyInfo.totalDevDeps} 个
- **总依赖**: ${dependencyInfo.totalDeps + dependencyInfo.totalDevDeps} 个

### 核心依赖

| 包名 | 版本 |
|------|------|
`;
  dependencyInfo.keyDependencies.forEach(({ name, version: ver }) => {
    report += `| \`${name}\` | ${ver} |\n`;
  });

  report += `
---

## 🕒 最近提交历史

| Hash | 提交信息 | 作者 | 时间 |
|------|----------|------|------|
`;
  commitHistory.forEach(({ hash, message, author, time }) => {
    report += `| \`${hash}\` | ${message} | ${author} | ${time} |\n`;
  });

  report += `
---

## 🛠️ 构建环境

| 项目 | 版本/信息 |
|------|-----------|
| Node.js | ${environmentInfo.nodeVersion} |
| npm | ${environmentInfo.npmVersion} |
| Git 分支 | \`${environmentInfo.gitBranch}\` |
| CI 环境 | ${environmentInfo.ci} |

---

## ✔️ 验收清单

- [ ] ✅ 所有测试通过
- [ ] ✅ 代码覆盖率 ≥ 80%
- [ ] ✅ 构建成功且产物完整
- [ ] 📥 下载 \`dist/\` 构建产物
- [ ] 🚀 部署到测试服务器
- [ ] 🧪 功能验证测试
- [ ] 📱 跨浏览器兼容性测试
- [ ] ⚡ 性能测试

---

## 📥 下载构建产物

**GitLab CI Artifacts**: 
\`\`\`bash
# 在 Pipeline 页面点击 Download artifacts 按钮
# 或使用 GitLab API 下载
curl -H "PRIVATE-TOKEN: <your_token>" \\
  "http://192.168.3.228:8881/api/v4/projects/<project_id>/jobs/artifacts/${environmentInfo.gitBranch}/download?job=build"
\`\`\`

---

*本报告由 GitLab CI 自动生成 | 生成时间: ${new Date().toLocaleString('zh-CN')}*
`;

  return report;
}

main();
