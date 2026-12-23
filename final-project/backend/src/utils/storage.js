// utils/storage.js
// 把即梦返回的 base64 图片保存到本地 uploads 目录,返回可访问的相对路径

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

function ensureUploadDir() {
    if (!fs.existsSync(UPLOAD_DIR)) {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
}

/**
 * 保存 base64 图片到 uploads 目录
 * @param {string} base64 - 图片 base64(不含 data: 前缀)
 * @returns {string} 相对路径,如 /uploads/xxxx.jpg
 */
function saveBase64Image(base64) {
    ensureUploadDir();
    const filename = `${randomUUID()}.jpg`;
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(base64, 'base64'));
    return `/uploads/${filename}`;
}

/**
 * 删除本地图片文件(删除作品时用)
 * @param {string} imageUrl - 相对路径,如 /uploads/xxxx.jpg
 */
function deleteImageFile(imageUrl) {
    if (!imageUrl || typeof imageUrl !== 'string') return;
    const rel = imageUrl.startsWith('/uploads/') ? imageUrl.slice('/uploads/'.length) : imageUrl;
    // 防止路径穿越:只取文件名
    const filename = path.basename(rel);
    if (!filename) return;
    const full = path.join(UPLOAD_DIR, filename);
    try {
        if (fs.existsSync(full)) {
            fs.unlinkSync(full);
        }
    } catch (err) {
        console.warn('删除图片文件失败:', filename, err.message);
    }
}

module.exports = { saveBase64Image, deleteImageFile, UPLOAD_DIR };
