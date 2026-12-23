// routes/prompt.js
// POST /generate-prompt 教师输入主题,AI 编成 4 幕连环画分镜脚本

const express = require('express');
const auth = require('../middleware/auth');
const deepseek = require('../services/deepseek');

const router = express.Router();

const STORY_SYSTEM_PROMPT = [
    '你是一位幼儿园教师助手，擅长给小朋友编连环画故事。',
    '',
    '请根据教师给出的主题，编一个「4 幕」的完整小故事（起承转合），用于生成连环画。',
    '',
    '要求：',
    '1. 先设定一个明确的「主角」（character）：用一句话描述主角的外观特征（如「一只戴红色蝴蝶结、穿蓝色背带裤的小白兔」），这个主角要贯穿 4 幕，保证画面连贯；',
    '2. 4 个画面（frames）情节连续，有起承转合（开头→发展→转折→结局），不能各画各的；',
    '3. 每帧的 prompt 描述「这一帧的画面内容」，用中文，20~50 字，画面元素清晰、温暖童趣；',
    '4. 每帧的 caption 是「这一帧的旁白」，一句话（10~20 字），小朋友能看懂；',
    '5. 主角名字统一，4 帧都围绕同一个主角。',
    '',
    '请【只输出】一个 JSON 对象，不要输出任何多余的文字，格式如下：',
    '{',
    '  "title": "故事标题",',
    '  "character": "主角外观描述",',
    '  "frames": [',
    '    { "prompt": "第1帧画面描述", "caption": "第1帧旁白" },',
    '    { "prompt": "第2帧画面描述", "caption": "第2帧旁白" },',
    '    { "prompt": "第3帧画面描述", "caption": "第3帧旁白" },',
    '    { "prompt": "第4帧画面描述", "caption": "第4帧旁白" }',
    '  ]',
    '}',
].join('\n');

router.post('/generate-prompt', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { message } = req.body;
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '请填写故事主题' });
        }
        console.log('[DeepSeek Generate Story] 收到请求:', { message });

        const parsed = await deepseek.chatJson(STORY_SYSTEM_PROMPT, message, 'deepseek-v4-flash', 30000);

        if (!parsed || !Array.isArray(parsed.frames) || !parsed.frames.length) {
            return res.status(500).json({ code: 0, error: '生成故事失败', details: 'AI 返回格式不正确，请重试' });
        }

        const story = {
            title: String(parsed.title || '').trim(),
            character: String(parsed.character || '').trim(),
            frames: parsed.frames
                .map((f) => ({
                    prompt: String(f?.prompt || '').trim(),
                    caption: String(f?.caption || '').trim(),
                }))
                .filter((f) => f.prompt),
        };

        if (!story.frames.length) {
            return res.status(500).json({ code: 0, error: '生成故事失败', details: '没有生成任何画面' });
        }

        console.log('[DeepSeek Generate Story] 生成成功:', story.title, '帧数:', story.frames.length);
        res.json({ code: 1, data: story });
    } catch (error) {
        console.error('生成故事失败:', error);
        res.status(500).json({ code: 0, error: '生成故事失败', details: error.message });
    }
});

module.exports = router;
