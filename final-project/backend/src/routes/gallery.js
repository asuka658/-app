// routes/gallery.js
// 图库:老师每次发布的连环画 = 一个「作品」(按 groupId 分组)
// - GET /gallery            作品列表(按班级隔离)
// - GET /gallery/:groupId   某部作品详情(帧列表,供 swiper)
// - DELETE /gallery/:groupId 老师删除自己的作品
// - PUT /gallery/:groupId   老师重命名作品标题

const express = require('express');
const auth = require('../middleware/auth');
const Image = require('../models/Image');
const User = require('../models/User');
const ClassModel = require('../models/Class');
const { deleteImageFile } = require('../utils/storage');

const router = express.Router();

/**
 * 把一组同 groupId 的帧,整理成作品列表项
 */
function groupToPublication(gid, frames) {
    const sorted = [...frames].sort((a, b) => (a.frameIndex || 0) - (b.frameIndex || 0));
    const cover = sorted[0] || {};
    return {
        groupId: gid,
        title: frames.find((f) => f.title)?.title || '',
        coverUrl: cover.imageUrl || '',
        frameCount: sorted.length,
        createdAt: cover.createdAt,
    };
}

/**
 * 老师取自己作品的帧,或学生取本班老师作品的帧
 * 返回过滤条件(没有权限/没班级时返回 null)
 */
async function resolveOwnerFilter(userId, role) {
    const filter = { type: 'gallery' };
    if (role === 'teacher') {
        filter.userId = userId;
        return filter;
    }
    // 学生:只能看本班老师的作品
    const user = await User.findById(userId).select('classId');
    if (!user?.classId) return null;
    const cls = await ClassModel.findById(user.classId);
    if (!cls?.teacherId) return null;
    filter.userId = cls.teacherId;
    return filter;
}

// GET /gallery 作品列表
router.get('/gallery', auth, async (req, res) => {
    try {
        const { userId, role } = req.user;
        const filter = await resolveOwnerFilter(userId, role);
        if (!filter) {
            return res.json({ code: 1, data: { publications: [], needJoinClass: role === 'child' } });
        }

        const images = await Image.find(filter)
            .sort({ createdAt: -1 })
            .select('imageUrl title groupId frameIndex createdAt');

        // 按 groupId 分组,新组在前
        const groups = new Map();
        for (const img of images) {
            const gid = img.groupId || String(img._id);
            if (!groups.has(gid)) groups.set(gid, []);
            groups.get(gid).push(img);
        }
        const publications = [...groups.values()].map((frames) => groupToPublication(frames[0].groupId || String(frames[0]._id), frames));

        res.json({ code: 1, data: { publications } });
    } catch (error) {
        console.error('获取图库失败:', error);
        res.status(500).json({ code: 0, error: '获取图库失败', details: error.message });
    }
});

// GET /gallery/:groupId 作品详情(帧列表)
router.get('/gallery/:groupId', auth, async (req, res) => {
    try {
        const { userId, role } = req.user;
        const { groupId } = req.params;
        const filter = await resolveOwnerFilter(userId, role);
        if (!filter) {
            return res.status(403).json({ code: 0, error: '无权限', details: '先加入班级才能查看' });
        }
        filter.groupId = groupId;

        const frames = await Image.find(filter)
            .sort({ frameIndex: 1 })
            .select('imageUrl caption frameIndex title');
        if (!frames.length) {
            return res.status(404).json({ code: 0, error: '作品不存在', details: '找不到这部连环画' });
        }

        res.json({
            code: 1,
            data: {
                title: frames.find((f) => f.title)?.title || '',
                frames: frames.map((f) => ({ id: f._id, imageUrl: f.imageUrl, caption: f.caption, frameIndex: f.frameIndex })),
            },
        });
    } catch (error) {
        console.error('获取作品详情失败:', error);
        res.status(500).json({ code: 0, error: '获取作品详情失败', details: error.message });
    }
});

// DELETE /gallery/:groupId 老师删除自己的作品
router.delete('/gallery/:groupId', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { groupId } = req.params;
        const frames = await Image.find({ userId: req.user.userId, type: 'gallery', groupId });
        if (!frames.length) {
            return res.status(404).json({ code: 0, error: '作品不存在', details: '找不到这部连环画' });
        }

        // 删库 + 删磁盘文件
        await Image.deleteMany({ userId: req.user.userId, type: 'gallery', groupId });
        for (const f of frames) {
            deleteImageFile(f.imageUrl);
        }

        console.log('[Gallery] 删除作品:', groupId, '帧数:', frames.length);
        res.json({ code: 1, data: { deleted: frames.length } });
    } catch (error) {
        console.error('删除作品失败:', error);
        res.status(500).json({ code: 0, error: '删除作品失败', details: error.message });
    }
});

// PUT /gallery/:groupId 老师重命名作品标题
router.put('/gallery/:groupId', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { groupId } = req.params;
        const title = String(req.body?.title || '').trim();
        if (!title) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '请填写标题' });
        }

        const result = await Image.updateMany(
            { userId: req.user.userId, type: 'gallery', groupId },
            { $set: { title } }
        );
        if (!result.matchedCount) {
            return res.status(404).json({ code: 0, error: '作品不存在', details: '找不到这部连环画' });
        }

        res.json({ code: 1, data: { updated: result.modifiedCount } });
    } catch (error) {
        console.error('重命名作品失败:', error);
        res.status(500).json({ code: 0, error: '重命名失败', details: error.message });
    }
});

module.exports = router;
