// api/index.js
// 所有后端接口的调用都集中在这里,页面里只 import 这里的函数

import request, { upload } from './request.js';

// --- 认证 ---
export function register(username, password, role, nickname) {
    return request('/auth/register', { method: 'POST', data: { username, password, role, nickname } });
}

export function login(username, password) {
    return request('/auth/login', { method: 'POST', data: { username, password } });
}

// --- 教师端 ---
// 1. 根据主题生成连环画分镜脚本(title + character + frames)
export function generatePrompt(message) {
    return request('/generate-prompt', { method: 'POST', data: { message } });
}

// 2. 根据分镜脚本生成连环画(逐帧生成)
export function generateImage(title, character, frames) {
    return request('/generate-image', { method: 'POST', data: { title, character, frames } });
}

// 3. 生成教学/游戏活动方案
export function generatePlan(type, fields = {}) {
    return request('/plan', { method: 'POST', data: { type, ...fields } });
}

// 3a. 删除自己的活动方案
export function deletePlan(id) {
    return request(`/plan/${id}`, { method: 'DELETE' });
}

// 3b. 教师端内容生成器(儿歌/故事/古诗/谜语/评语/教学方案/游戏方案)
export function generateContent(type, topic, extra) {
    return request('/generator', { method: 'POST', data: { type, topic, extra } });
}

// 3c. 删除自己的生成记录
export function deleteGeneration(id) {
    return request(`/generator/${id}`, { method: 'DELETE' });
}

// 3d. AI 问答助手(多轮对话)
export function askAssistant(message, history) {
    return request('/assistant', { method: 'POST', data: { message, history } });
}

// --- 儿童端 ---
// 4. 看图说话评分
export function getScore(message, imageId, groupId) {
    return request('/score', { method: 'POST', data: { message, imageId, groupId } });
}

// 5. 我的梦想(上传照片 + 写梦想 → 图生图)
export function dream(photoPath, dreamText) {
    return upload('/dream', { filePath: photoPath, name: 'photo', formData: { dream: dreamText } });
}

// --- 通用 ---
// 6. 图库列表(教师发布的连环画作品)
export function getGallery() {
    return request('/gallery', { method: 'GET' });
}

// 6a. 某部作品详情(帧列表,供 swiper 滑动查看)
export function getComicDetail(groupId) {
    return request(`/gallery/${groupId}`, { method: 'GET' });
}

// 6b. 老师删除自己的作品
export function deleteComic(groupId) {
    return request(`/gallery/${groupId}`, { method: 'DELETE' });
}

// 6c. 老师重命名作品标题
export function renameComic(groupId, title) {
    return request(`/gallery/${groupId}`, { method: 'PUT', data: { title } });
}

// 7. 历史记录(按角色返回不同数据;教师端生成记录支持 type/page/pageSize)
export function getHistory(params = {}) {
    return request('/history', { method: 'GET', data: params });
}

// 7a. 修改昵称
export function updateNickname(nickname) {
    return request('/user/nickname', { method: 'PUT', data: { nickname } });
}

// 7b. 修改密码
export function updatePassword(oldPassword, newPassword) {
    return request('/user/password', { method: 'PUT', data: { oldPassword, newPassword } });
}

// --- 班级系统 ---
// 8. 老师创建班级(返回邀请码)
export function createClass(name) {
    return request('/class/create', { method: 'POST', data: { name } });
}

// 9. 我的班级(老师:班级+学生列表;学生:班级+老师)
export function getMyClass() {
    return request('/class/my', { method: 'GET' });
}

// 10. 学生用邀请码加入班级
export function joinClass(inviteCode) {
    return request('/class/join', { method: 'POST', data: { inviteCode } });
}

// 11. 老师查看本班某学生作品
export function getStudentWorks(studentId) {
    return request(`/class/student/${studentId}/works`, { method: 'GET' });
}

// 12. 儿童勋章(根据已有数据计算)
export function getBadges() {
    return request('/badges', { method: 'GET' });
}
