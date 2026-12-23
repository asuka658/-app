// routes/history.js
// GET /history 我的历史记录(按角色返回不同内容)

const express = require('express');
const auth = require('../middleware/auth');
const Image = require('../models/Image');
const Story = require('../models/Story');
const Plan = require('../models/Plan');
const Generation = require('../models/Generation');

const router = express.Router();

router.get('/history', auth, async (req, res) => {
    try {
        const { userId, role } = req.user;

        if (role === 'teacher') {
            // 生成记录支持类型筛选 + 分页(page/pageSize),其余保持全量
            const { type, page = 1, pageSize = 20 } = req.query;
            const p = Math.max(1, parseInt(page, 10) || 1);
            const ps = Math.min(50, Math.max(1, parseInt(pageSize, 10) || 20));

            const genFilter = { userId };
            if (type && ['rhyme', 'story', 'poem', 'riddle', 'comment'].includes(type)) {
                genFilter.type = type;
            }

            const [rawImages, plans, genTotal, generations] = await Promise.all([
                Image.find({ userId, type: 'gallery' })
                    .sort({ createdAt: -1 })
                    .select('imageUrl prompt caption frameIndex groupId title createdAt'),
                Plan.find({ userId }).sort({ createdAt: -1 }).select('type title createdAt'),
                Generation.countDocuments(genFilter),
                Generation.find(genFilter).sort({ createdAt: -1 }).skip((p - 1) * ps).limit(ps).select('type topic content createdAt'),
            ]);

            // 按 groupId 分组(连环画/组图按帧排序),新组在前
            const groups = new Map();
            for (const img of rawImages) {
                const gid = img.groupId || String(img._id);
                if (!groups.has(gid)) groups.set(gid, { groupId: gid, frames: [] });
                groups.get(gid).frames.push(img);
            }
            const imageGroups = [...groups.values()].map((g) => ({
                groupId: g.groupId,
                title: g.frames.find((f) => f.title)?.title || '',
                frames: g.frames.sort((a, b) => (a.frameIndex || 0) - (b.frameIndex || 0)),
            }));

            return res.json({ code: 1, data: { imageGroups, plans, generations, generationHasMore: p * ps < genTotal } });
        }

        // child:看图说话评价 + 梦想图
        const [stories, dreams] = await Promise.all([
            Story.find({ userId }).sort({ createdAt: -1 }).populate('imageId', 'imageUrl'),
            Image.find({ userId, type: 'dream' }).sort({ createdAt: -1 }).select('imageUrl dreamText createdAt'),
        ]);
        return res.json({ code: 1, data: { stories, dreams } });
    } catch (error) {
        console.error('获取历史失败:', error);
        res.status(500).json({ code: 0, error: '获取历史失败', details: error.message });
    }
});

module.exports = router;
