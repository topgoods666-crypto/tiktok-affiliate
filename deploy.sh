#!/bin/bash
# 一键部署 TikTok 达人数据分析在线系统到 GitHub Pages

OWNER="topgoods666-crypto"
REPO="tiktok-affiliate"
BRANCH="main"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"
REPO_URL="https://github.com/$OWNER/$REPO.git"
GITHUB_API="https://api.github.com/repos/$OWNER/$REPO/pages"

cd "$(dirname "$0")"

echo "-----------------------------"
echo "初始化 git 仓库（如未初始化）"
git init

echo "-----------------------------"
echo "添加所有文件并提交"
git add .
git commit -m "Deploy TikTok 达人数据分析在线系统"

echo "-----------------------------"
echo "设置远程仓库并推送"
git remote remove origin 2>/dev/null
git remote add origin $REPO_URL
git branch -M $BRANCH
git push -u origin $BRANCH

echo "-----------------------------"
echo "自动设置 GitHub Pages Source 为 main / root"
curl -s -X POST $GITHUB_API \
  -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -d "{\"source\":{\"branch\":\"$BRANCH\",\"path\":\"/\"}}" \
  -o /dev/null

echo "-----------------------------"
echo "部署完成 ✅"
echo "在线访问 URL：https://$OWNER.github.io/$REPO/"
