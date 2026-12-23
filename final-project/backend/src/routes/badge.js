// routes/badge.js
// GET /badges 儿童勋章(根据已有数据计算,不单独存表)

const express = require('express');
const auth = require('../middleware/auth');
const Story = require('../models/Story');
const Image = require('../models/Image');

const router = express.Router();

// 勋章定义:type = story_count(看图说话次数)/story_score(看图说话最高分)/dream_count(梦想次数)
const BADGES = [
    { key: 'first_story', name: '第一次开口', icon: '🎤', desc: '完成第 1 次看图说话', type: 'story_count', goal: 1 },
    { key: 'story_3', name: '爱表达', icon: '💬', desc: '完成 3 次看图说话', type: 'story_count', goal: 3 },
    { key: 'story_5', name: '故事小能手', icon: '📚', desc: '完成 5 次看图说话', type: 'story_count', goal: 5 },
    { key: 'story_10', name: '故事大王', icon: '👑', desc: '完成 10 次看图说话', type: 'story_count', goal: 10 },
    { key: 'high_score', name: '满分小明星', icon: '⭐', desc: '看图说话拿到 90 分以上', type: 'story_score', goal: 90 },
    { key: 'first_dream', name: '小小梦想家', icon: '🚀', desc: '完成第 1 次我的梦想', type: 'dream_count', goal: 1 },
    { key: 'dream_3', name: '梦想达人', icon: '🌟', desc: '完成 3 次我的梦想', type: 'dream_count', goal: 3 },
    { key: 'dream_5', name: '梦想家', icon: '💫', desc: '完成 5 次我的梦想', type: 'dream_count', goal: 5 },
];

router.get('/badges', auth, auth.requireRole('child'), async (req, res) => {
    try {
        const userId = req.user.userId;
        const [storyCount, topStory, dreamCount] = await Promise.all([
            Story.countDocuments({ userId }),
            Story.findOne({ userId, 'score.total': { $exists: true } }).sort({ 'score.total': -1 }).select('score'),
            Image.countDocuments({ userId, type: 'dream' }),
        ]);

        const storyMax = (topStory && topStory.score && typeof topStory.score.total === 'number') ? topStory.score.total : 0;
        const stats = { storyCount, storyMax, dreamCount };

        const badges = BADGES.map((b) => {
            let current = 0;
            if (b.type === 'story_count') current = storyCount;
            else if (b.type === 'story_score') current = storyMax;
            else if (b.type === 'dream_count') current = dreamCount;
            const earned = current >= b.goal;
            return { key: b.key, name: b.name, icon: b.icon, desc: b.desc, type: b.type, goal: b.goal, current, earned };
        });

        res.json({ code: 1, data: { badges, stats } });
    } catch (error) {
        console.error('获取勋章失败:', error);
        res.status(500).json({ code: 0, error: '获取勋章失败', details: error.message });
    }
});

module.exports = router;
