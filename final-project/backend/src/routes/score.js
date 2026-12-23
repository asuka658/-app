// routes/score.js
// POST /score 儿童看图说话评分,并保存到历史

const express = require('express');
const auth = require('../middleware/auth');
const deepseek = require('../services/deepseek');
const Story = require('../models/Story');

const router = express.Router();

/**
 * 评分系统提示词：设定角色、评分维度、输出格式
 */
const SCORE_SYSTEM_PROMPT = [
    '你是一位亲切的儿童教育专家和小学语文老师，专门评价儿童的「看图说话 / 看图写话」作品。',
    '',
    '请根据孩子写的短文，从下面 5 个维度打分（每个维度满分 20 分，加起来就是总分 100 分）：',
    '1. 内容完整性：是否围绕图片/主题展开，是否有开头和结尾；',
    '2. 语言表达：用词是否准确、句子是否通顺连贯；',
    '3. 想象力与创意：有没有自己的想象、独特的想法；',
    '4. 情感与细节：有没有写到人物的动作、表情、心情等细节；',
    '5. 主题相关度：是否紧扣图片内容，没有跑题。',
    '',
    '评分要求：',
    '- 语气要温暖、鼓励，先肯定孩子的优点，再提建议；',
    '- 建议要具体、可操作，让孩子看完知道下一步怎么做；',
    '- 评语用词适合儿童阅读，不要用批评、否定的语气。',
    '',
    '请【只输出】一个 JSON 对象，不要输出任何多余的文字或解释，格式如下：',
    '{',
    '  "total": 总分(0-100),',
    '  "dimensions": [',
    '    { "name": "内容完整性", "score": 18, "comment": "一句话点评" },',
    '    { "name": "语言表达", "score": 16, "comment": "一句话点评" },',
    '    { "name": "想象力与创意", "score": 19, "comment": "一句话点评" },',
    '    { "name": "情感与细节", "score": 15, "comment": "一句话点评" },',
    '    { "name": "主题相关度", "score": 17, "comment": "一句话点评" }',
    '  ],',
    '  "praise": "对优点的肯定评语",',
    '  "suggestion": "具体的改进建议"',
    '}',
].join('\n');

/**
 * 解析 AI 返回的 JSON（去掉可能包在外面的 markdown 代码块）
 */
function parseScoreJson(text) {
    const cleaned = String(text)
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```\s*$/, '');
    try {
        return JSON.parse(cleaned);
    } catch (e) {
        return null;
    }
}

router.post('/score', auth, auth.requireRole('child'), async (req, res) => {
    try {
        const { message, imageId, groupId } = req.body;
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '请填写短文内容' });
        }
        console.log('[DeepSeek Score] 收到请求:', { message, imageId, groupId });

        const scoreResponse = await deepseek.chat(
            SCORE_SYSTEM_PROMPT,
            message,
            'deepseek-chat',
            30000
        );

        const parsed = parseScoreJson(scoreResponse);
        let score = null;
        if (parsed && typeof parsed.total === 'number' && isFinite(parsed.total)) {
            // 归一化:总分 0-100,维度分数 0-20,防止 AI 返回字符串/越界值
            parsed.total = Math.max(0, Math.min(100, Math.round(parsed.total)));
            parsed.dimensions = Array.isArray(parsed.dimensions)
                ? parsed.dimensions.map((d) => ({
                    name: String(d?.name || ''),
                    score: Math.max(0, Math.min(20, Math.round(Number(d?.score) || 0))),
                    comment: String(d?.comment || ''),
                }))
                : [];
            score = parsed;
        }

        // 保存历史
        const story = await Story.create({
            userId: req.user.userId,
            imageId: imageId || null,
            groupId: (typeof groupId === 'string') ? groupId : '',
            text: message,
            score,
        });

        const result = { code: 1, data: { storyId: story._id } };
        if (score) {
            result.data.score = score;
        } else {
            // AI 没按 JSON 输出时的兜底
            result.data.score_response = scoreResponse;
        }

        console.log('[DeepSeek Score] 生成成功:', result);
        res.json(result);
    } catch (error) {
        console.error('作品评分失败:', error);
        res.status(500).json({ code: 0, error: '作品评分失败', details: error.message });
    }
});

module.exports = router;
